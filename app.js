(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const {players,chapters}=window.TIDE;
  const tone=['#85f9ec','#fcd29a','#d9bffc','#ffad7f','#d1ef9e','#98cfff'];
  const linked=[3,5,4,0,2,1];
  const icon = name => '<svg aria-hidden="true"><use href="#'+name+'"/></svg>';
  const number = n => String(n+1).padStart(2,'0');
  const track = i => window.TideAudio?.chime(i);
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  // The five links always point to the reading sections, not the art carousel.
  function menu(open){
    document.body.classList.toggle('opened',open);
    $('#menu').setAttribute('aria-expanded',String(open));
    $('#menu svg').innerHTML=open?'<use href="#close"/>':'<path d="M2 7H22M2 16H22"/>';
  }
  $('#menu').onclick=()=>menu(!document.body.classList.contains('opened'));
  document.addEventListener('click',e=>{if(!e.target.closest('#menu')&&document.body.classList.contains('opened'))menu(false)});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});
  const links=$$('#nav a');
  const sections=links.map(a=>$(a.hash));
  function progress(){
    $('#header').classList.toggle('stuck',scrollY>45);
    const active=sections.findLastIndex(s=>s.getBoundingClientRect().top<=innerHeight*.38);
    links.forEach((link,i)=>{
      if(i===Math.max(0,active))link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    });
  }
  addEventListener('scroll',progress,{passive:true});progress();
  $('#sound').onclick=async()=>{
    const on=$('#sound').getAttribute('aria-pressed')==='true';
    try {
      const enabled=await window.TideAudio.setEnabled(!on);
      $('#sound').setAttribute('aria-pressed',String(enabled));
      $('#sound-label').textContent=enabled?'声音开':'声音关';
    } catch {$('#sound-label').textContent='声音不可用'}
  };
  const full=$('#fullscreen');
  if(!document.fullscreenEnabled){full.hidden=true;$('.sep').style.display='none'}
  full.onclick=async()=> {
    try {await (document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen())}
    catch{full.hidden=true;$('.sep').style.display='none'}
  };
  document.addEventListener('fullscreenchange',()=>{
    full.setAttribute('aria-label',document.fullscreenElement?'退出全屏':'进入全屏');
    full.querySelector('path').setAttribute('d',document.fullscreenElement?'M9 3V9H3M15 3V9H21M3 15H9V21M21 15H15V21':'M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15');
  });
  const scenes=[
    ['潮汐之门',$('#premise').innerHTML],
    ['记忆回廊','林汐抵押母亲的歌声，换来一张入场券。<br>同一刻，弟弟收到了一封无法退回的征召信。'],
    ['第二人生','六次试炼后，最后一场潮水如约而至。<br>那些没花掉的人生点，够换回哪一天？']
  ];
  let current=0;
  function scene(step){
    current=(current+step+scenes.length)%scenes.length;
    track(current); window.paintTide(current);
    $('#scene-name').textContent=scenes[current][0];
    $('#count').textContent=number(current);
    $('.meter i').style.width=(current+1)*100/3+'%';
    $('#premise').innerHTML=scenes[current][1];
    if(!reduced())$('.scenery').animate([{opacity:.32},{opacity:1}],{duration:650});
  }
  $('#prev').onclick=()=>scene(-1);
  $('#next').onclick=()=>scene(1);
  const dialog=$('#reader'),pages=$('.pages');
  const fields=[['收票以前','past'],['怎样谋生','work'],['为何入选','reason'],['愿意付出的代价','price'],['想要的第二人生','vision'],['跟随视角','choice'],['旧日关系','bond']];
  const art=i=>'<img src="assets/p'+(i+1)+'.svg" alt="'+players[i].name+'的侧面肖像" width="480" height="600">';
  $('#roster').innerHTML=players.map((p,i)=>
    '<button class="profile" data-player="'+i+'" style="--accent:'+tone[i]+'" aria-label="查看'+p.name+'的档案">'+
      '<div class="portrait">'+art(i)+'<span class="no">Nº '+number(i)+'</span></div>'+
      '<div class="identity"><h3>'+p.name+'<small>'+p.job+'</small></h3><p>'+p.route+'　/　'+p.origin+'</p>'+icon('arrow')+'</div></button>'
  ).join('');
  function openPage(html,label){
    pages.innerHTML=html;
    dialog.setAttribute('aria-label',label);
    if(!dialog.open)dialog.showModal();
    $('.dismiss').focus({preventScroll:true});pages.scrollTop=0;
  }
  function bio(i){
    const p=players[i],j=linked[i];
    track(i);
    openPage(`<div class="bio" style="--accent:${tone[i]}">
      <aside>${art(i)}<div><div class="index">形象设计　/　${number(i)}</div><p>${p.look}</p></div></aside>
      <article>
        <div class="byline">选手　${number(i)} <span>${p.route}</span></div>
        <h2>${p.name}<span>${p.job}</span></h2>
        <div class="meta">${p.age} 岁　/　${p.origin}　/　${p.faction}</div>
        <blockquote>“${p.quote}”</blockquote>
        ${fields.map(([label,key])=>`<div class="detail"><h4>${label}</h4><p>${p[key]}</p></div>`).join('')}
        <div class="actions"><button class="ghost" data-player="${j}">去看${players[j].name} ${icon('arrow')}</button><button class="ghost" data-pair="${i}">两人对照</button></div>
      </article></div>`,p.name+'的档案');
  }
  function compare(a,b){
    const picks=[a,b];
    const select=(id,n)=>`<select aria-label="${n?'右侧':'左侧'}选手">${players.map((p,i)=>`<option value="${i}" ${i===id?'selected':''}>${number(i)}　${p.name}</option>`).join('')}</select>`;
    openPage(`<div class="comparison"><h3>选手对照</h3><div class="pick">${select(a,0)}${select(b,1)}</div><div class="duo"></div></div>`,'选手对照');
    function update(){
      const row=fn=>picks.map(i=>`<div style="--accent:${tone[i]}">${fn(players[i],i)}</div>`).join('');
      $('.duo').innerHTML=row((p,i)=>art(i)+`<h4>${p.job} · ${p.age} 岁</h4><p>${p.route}　/　${p.faction}</p>`)+
        [...fields,['形象设计','look']].map(([label,key])=>row(p=>`<h4>${label}</h4><p>${p[key]}</p>`)).join('')+
        row((p,i)=>`<button class="ghost" data-player="${i}">${p.name}的档案</button>`);
    }
    const sels=$$('.pick select');
    sels.forEach((s,k)=>s.onchange=()=>{
      const n=Number(s.value);
      if(picks[1-k]===n){picks[1-k]=picks[k];sels[1-k].value=picks[k]}
      picks[k]=n;update();pages.scrollTop=0;track(n);
    });
    update();
  }
  $('#compare').onclick=()=>compare(0,3);
  $('.dismiss').onclick=()=>dialog.close();
  dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
  document.addEventListener('click',e=>{
    const target=e.target.closest('[data-player],[data-pair]');
    if(!target)return;
    if(target.hasAttribute('data-player'))bio(+target.dataset.player);
    else {const i=+target.dataset.pair;compare(i,linked[i])}
  });

  for(const pane of $$('.chapter-pane')){
    const group=pane.dataset.group.split(',').map(Number);
    pane.innerHTML='<div class="tabs">'+group.map(n=>'<button>'+chapters[n].title+'</button>').join('')+'</div><div class="essay"></div>';
    const buttons=[...pane.querySelectorAll('button')],essay=pane.querySelector('.essay');
    function write(n) {
      buttons.forEach((button,j)=>button.setAttribute('aria-pressed',String(n===group[j])));
      const heading=item=>item.url?`<a href="${item.url}" target="_blank" rel="noopener noreferrer">${item.title}</a>`:item.title;
      essay.innerHTML=(n===4?'':'<figure aria-hidden="true">'+plate(n)+'</figure>')+
        '<div class="'+(n===4?'options':'')+'">'+chapters[n].items.map(item=>`<article class="copy-item"><h4>${heading(item)}</h4><p>${item.body}</p></article>`).join('')+'</div>';
    }
    write(group[0]);
    buttons.forEach((b,j)=>b.onclick=()=>{write(group[j]);track(j)});
  }
  // The rehearsal is a single, reversible story beat. No microphones or personal data.
  const samples=[
    [2,'墙后传来两次错拍','你是林汐。弟弟在左墙还是右墙？身上的两个人生点，刚够在第二人生里换一张床和一场雨。'],
    [1,'名字亮了十秒','左边是阿岚，右边正在播放他的旧录音。你打开左门。弟弟毫发无损，你梦里的那张床却从窗边消失了。'],
    [2,'你把第三拍敲得更慢','右边原样重复。左边停了一会儿，传来一句「姐，你又抢拍了」。你打开左门。两点都还在，夏娃也学会了你们新的暗号。']
  ];
  function trial(n){
    const [balance,h,p]=samples[n],choices=n===0?[[1,'花 1 点显影'],[2,'再敲一次']]:[[0,'重新选择']];
    $('#trial-story').innerHTML=`<div class="step">第一潮　/　林汐视角　·　人生点 0${balance}</div><h3>${h}</h3><p>${p}</p><div class="actions">${choices.map(([i,label])=>`<button class="ghost" data-step="${i}">${label}</button>`).join('')}</div>`;
    const color=['#7df9ef','#ffc67d','#949afa'][n];
    $('#ripples').innerHTML=Array.from({length:38},(_,i)=>`<ellipse cx="0" cy="41" rx="${i*5.1}" ry="${i*1.41}" fill="none" stroke="${color}" opacity="${.65*(1-i/42)}" stroke-width=".85"/>`).join('')+
      Array.from({length:balance},(_,i)=>`<g class="glint" style="animation-delay:-${i}s" fill="${color}"><circle cx="${balance===1?0:i?32:-32}" cy="-32" r="10"/><circle cx="${balance===1?0:i?32:-32}" cy="-32" r="22" opacity=".12"/></g>`).join('');
    $$('[data-step]').forEach(b=>b.onclick=()=>{const step=+b.dataset.step;track(step);trial(step);$('[data-step]').focus({preventScroll:true})});
  }
  trial(0);
})();
