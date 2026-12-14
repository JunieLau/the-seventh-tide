// A luminous tide, plotted as filaments in a common 1600 × 900 space.
// The still layer includes diffraction, a tiny figure and its reflected light.
// Moving spray is kept on a second canvas so mobile devices need no WebGL.
(() => {
  const base=document.querySelector('#art'), motion=document.querySelector('#spray');
  const pen=base.getContext('2d',{alpha:false}), fx=motion.getContext('2d');
  const {sin,cos,PI,pow,sqrt,max,min,abs}=Math, tau=2*PI;
  const W=1600,H=900, level=678, px=1116, py=676;
  const quiet=matchMedia('(prefers-reduced-motion: reduce)');
  let seed=68, scene=0, live=true, frame=0, last=0, drops=[], focus={x:-1000,y:-1000};
  function rand() {seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
  function noise(){return (rand()+rand()+rand()-1.5)*2}
  function wash(x,y,w,h,rgb,alpha) {
    pen.save();pen.translate(x,y);pen.scale(w,h);
    const g=pen.createRadialGradient(0,0,0,0,0,1);
    for(const p of [0,.22,.5,.8,1])g.addColorStop(p,'rgba('+rgb+','+alpha*(1-p)**2+')');
    pen.fillStyle=g;pen.fillRect(-1,-1,2,2);pen.restore();
  }
  const colors=[['#037f99','#00a491','#1adbb5','#70ffde','#e7fffa','#ffc576'],['#2132b3','#4463d8','#6e8fff','#adddff','#faf5ff','#f7ad83'],['#6b3b55','#b96948','#fb915a','#ffd697','#fff2d2','#67f5ed']];
  const shades=['12,174,183','82,101,213','239,135,66'];
  let tint=colors[0];
  let pixels, stride, resolution, rgb;
  function collect(){
    resolution=base.width/W;stride=base.width*4;
    pixels=pen.createImageData(base.width,base.height);
    rgb=tint.map(hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)));
  }
  function flush(){
    const tmp=document.createElement('canvas');
    tmp.width=base.width;tmp.height=base.height;
    tmp.getContext('2d').putImageData(pixels,0,0);
    pen.drawImage(tmp,0,0,W,H);
    pen.save();pen.globalAlpha=.52;pen.filter='blur(6px)';pen.drawImage(tmp,0,0,W,H);pen.restore();
    pixels=null;
  }
  function point(x,y,size,light,idx) {
    if(x<0||x>=W||y<0||y>level)return;
    const c=rgb[idx],data=pixels.data;
    x*=resolution;y*=resolution;
    const startX=x|0,startY=y|0,d=size*resolution;
    const br=light*(idx===5?3.3:1.72);
    for(let j=startY;j<y+d;j++){
      const amount=br*(min(y+d,j+1)-max(y,j));
      for(let i=startX;i<x+d&&i<base.width;i++){
        const u=amount*(min(x+d,i+1)-max(x,i));
        const n=j*stride+i*4;
        data[n]+=c[0]*u;data[n+1]+=c[1]*u;data[n+2]+=c[2]*u;data[n+3]=255;
      }
    }
  }
  // Non-uniform sampling keeps sharp individual threads amid the mist.
  function bundle(strands,n,curve,power=1,spread=1) {
    for(let j=0;j<strands;j++){
      const b=rand(),a=b*7+1.5*sin(b*13),r=rand(),spark=r>.965;
      const scale=(.40+pow(rand(),3)*1.1)*(spark?1.4:1);
      const pigment=spark?(rand()<.38?5:4):r<.35?0:r<.66?1:r<.90?2:3;
      const intensity=power*(.09+pow(rand(),2)*.55)*(spark?1.6:1);
      const spreadY=(.38+pow(rand(),6)*20)*spread;
      for(let i=0;i<n;i++){
        const t=(i+rand())/n, [X,Y,amp=1]=curve(t,b,a);
        const x=X+noise()*spreadY,y=Y+noise()*spreadY;
        const size=scale*(.4+rand()*.95);
        point(x,y,size,intensity*(.08+rand())*amp,pigment);
        if(rand()<.0018&&y<level&&x>0&&x<W)drops.push({x,y,dx:rand()*2-1,p:rand()*tau,c:pigment,s:.6+rand()*1.5});
      }
    }
    pen.globalAlpha=1;
  }
  function breaker(){
    // A curling crest around a hollow chamber, then offshore foam.
    wash(1250,381,577,453,shades[0],.21);
    wash(1020,246,415,235,'30,107,155',.26);
    bundle(690,600,(t,b,a)=>{
      const angle=-.82+t*4.87+.23*b;
      const rad=160+252*b+27*sin(4*a+2*t)+40*sin(a+4*t)+175*(1-t)**6-136*t**4;
      let x=1102+rad*1.14*cos(angle)+260*(1-t)**6+46*sin(4*t+a*1.2);
      let y=457-rad*.94*sin(angle)+25*cos(6*t+a*2.1)+24*sin(2*t+a);
      x+=12*sin(a*4+t*21)+4*cos(a*11-6*t);
      y+=11*sin(20*t+a*3)+3*cos(t*41-a*4)-95*(1-t)**6;
      return [x,y,(.3+sin(PI*t)*.9)*(.76+.24*sin(t*10+a))*(1-.7*t**8)];
    },1.26,1.17);
    bundle(360,640,(t,b,a)=>{
      const x=1660-970*t+61*cos(a*1.5+t*4)+33*sin(t*9+4*a);
      const y=660-235*b-243*sin(t*PI-.24)-102*sin(t*PI*1.9)+105*b*cos(4*t+1)+52*cos(a*2+t*5)+19*sin(t*17+a*3.8)+6*sin(48*t+a);
      return [x,y,(1-t**2)*(.74+sin(6*t+a)*.25)];
    },.42,1.9);
    // Plumes leaving the lip.
    bundle(260,420,(t,b,a)=>{
      const x=1630-1150*t+80*sin(t*4+a),y=390+110*b-350*sin(t*3+.25)+130*t+88*cos(t*4+a*.9)+18*cos(17*t+a)+15*sin(t*40+4*a);
      return [x,y,(1-t)**1.15];
    },.70,2.2);
  }
  function pillars() {
    for(let i=0;i<25;i++){
      const a=i*2.39, x=1118+455*cos(a), w=26+rand()*50,y=100+rand()*280+70*sin(a);
      wash(x,468,3*w,490,shades[1],.12);
      bundle(34,310,(t,b)=>[x+(b-.5)*w*(.9+.55*sin(t*9+a))+45*cos(t*2+a),y+(level-y)*t+22*sin(b*5+a),.8+.3*cos(b*11)],.66,.8);
    }
  }
  function sphere(){
    wash(1116,373,534,488,shades[2],.32);
    bundle(840,610,(t,b,a)=>{
      const v=t*tau,u=b*PI,r=261+25*sin(a*4+v*3)+15*cos(a*5-v*7);
      return [1116+r*cos(v)*sin(u),367+r*(cos(u)*.79+sin(v)*sin(u)*.61),.74+.25*cos(v)];
    },.87,1.3);
    bundle(100,610,(t,b,a)=>[1116+498*cos(t*tau),357+86*b+138*sin(t*tau)-126*cos(t*tau)+7*sin(19*t+a)],.67,1.5);
  }
  function shores(){
    wash(px,level,457,167,shades[scene],.57);
    for(let s=0;s<3;s++)bundle(180,770,(t,b,a)=>{
      const x=t*1740-70, f=sin(6*t+2*s+b*2), h=(.26+.59*abs(t-.68)*2);
      const y=level-62+h*(92*f+51*sin(t*13+b*3+s)+17*cos(27*t+a)+12*sin(30*t+a*2)+(b-.5)*63)-95*max(0,(t-.69)*4)*b;
      return [x,y,(.43+.73*t)*(.74+.25*sin(21*t+a))];
    },.87,1);
    wash(px,level-57,205,178,shades[scene],.57);
    wash(px,level-23,100,82,'160,238,229',.87);
    wash(px,level-2,560,14,shades[scene],.62);
    wash(px,level-3,193,7,'221,255,251',.8);
  }
  function traveler(){
    pen.save();pen.translate(px,py);pen.scale(.87,.99);
    pen.fillStyle='#02090e';pen.strokeStyle='#588b91';pen.lineWidth=.65;
    pen.fill(new Path2D('M-14 0L-12 -3L-8 -6L-7 -30H9L10 -4L14 -1L14 0L5 0L3 -18L0 -23L-4 -14L-5 0Z'));
    const cut=new Path2D('M-6 -85 Q-8 -94 0 -96 Q9 -95 6 -85 L4 -80 L9 -76 L15 -72 Q19 -64 19 -48 L18 -37 L15 -35 L12 -48 Q13 -34 22 -17 Q3 -13 -3 -16 L-5 -28 L-6 -16 L-22 -19 Q-13 -41 -13 -52 L-16 -37 L-19 -40 L-17 -66 Q-17 -73 -11 -74 L-5 -78Z');
    pen.stroke(cut);pen.fill(cut);
    pen.fillStyle='#113537';pen.fill(new Path2D('M-11 -74L0 -71L9 -75L3 -69L-4 -68Z M-13 -65L-11 -42L-19 -21L-15 -36Z M12 -50L13 -29L19 -19Z'));
    pen.restore();
  }
  function water(scale) {
    const mirror=document.createElement('canvas'); mirror.width=base.width;mirror.height=base.height;
    mirror.getContext('2d').drawImage(base,0,0);
    pen.globalCompositeOperation='source-over';
    pen.fillStyle='#02080e';pen.fillRect(0,level,W,H-level);
    for(let j=0;j<(H-level)*scale;j++){
      const y=j/scale,f=y/(H-level),offset=noise()*(.6+f*15);
      pen.globalAlpha=(.34+rand()*.53)*(.87-.65*f);
      pen.drawImage(mirror,0,(level-1-y*1.22-offset*.32)*scale,mirror.width,1,offset,level+y,W,1.07/scale);
    }
    pen.globalCompositeOperation='lighter';
    for(let j=0;j<13500;j++){
      const x=rand()*W,y=rand()**1.7*225;
      pen.fillStyle=tint[rand()<.8?2:4];pen.globalAlpha=rand()*.36*(1-y/240)*(.13+.87*max(0,1-abs(x-px)/590));
      pen.fillRect(x,y+level,rand()*(3+y*.09),.3+rand()*.9);
    }
    for(let j=0;j<22;j++){
      const r=35+rand()**1.8*255;
      pen.lineWidth=.4+rand()*.9;pen.strokeStyle=tint[j%5];pen.globalAlpha=rand()*.62;
      pen.beginPath();pen.ellipse(px,level,r,r*.071,0,.1+rand()*.37,PI*(.68+rand()*.3));pen.stroke();
    }
    pen.globalAlpha=1;
  }
  function paint(index=0) {
    scene=index;seed=796+scene;drops=[]; tint=colors[scene];
    const scale=max(1,min(1.6,innerWidth*devicePixelRatio/W));
    base.width=W*scale;base.height=H*scale;
    motion.width=W;motion.height=H;
    pen.scale(scale,scale);pen.fillStyle='#02070c';pen.fillRect(0,0,W,H);
    pen.globalCompositeOperation='lighter';
    wash(980,470,980,560,shades[scene],.13);
    collect();
    for(let j=0;j<4300;j++){
      const x=rand()*W,y=rand()*level,z=rand();
      point(x,y,.35+z**6*2,rand()*.5*(.36+x/W),rand()<.19?5:3);
    }
    pen.globalAlpha=1;
    [breaker,pillars,sphere][scene](); shores();flush();
    for(let i=0;i<520;i++){
      const x=px+noise()*370,y=512+noise()*208;
      if(y<level-2){
        pen.fillStyle=i%3===1?'#ffbd6e':'#c0fefc';pen.globalAlpha=.15+rand()*.73;
        const size=.55+rand()**6*1.8;
        pen.beginPath();pen.arc(x,y,size*.66,0,tau);pen.fill();
        if(size>1.8)wash(x,y,11,11,'255,193,129',.25);
      }
    }
    pen.globalAlpha=1;
    pen.globalCompositeOperation='source-over';traveler();water(scale);
    pen.globalCompositeOperation='source-over';
    const shade=pen.createLinearGradient(0,0,W,0);
    shade.addColorStop(0,'rgba(0,4,8,.23)');shade.addColorStop(.29,'rgba(0,4,8,.44)');shade.addColorStop(.59,'rgba(0,4,8,0)');
    pen.fillStyle=shade;pen.fillRect(0,0,W,H);
    base.dataset.scene=String(index);
  }
  function flicker(ms) {
    if(!live||quiet.matches){frame=0;return}
    frame=requestAnimationFrame(flicker);if(ms-last<32)return;
    last=ms;const time=ms*.001;fx.clearRect(0,0,W,H);
    for(let i=0;i<drops.length;i++){
      const d=drops[i],t=time*.47+d.p;
      let x=d.x+17*cos(t+d.dx)+10*sin(d.y*.014+time*.31),y=d.y+11*sin(t*1.4)+27*d.dx*cos(t*.7);
      const dx=x-focus.x,dy=y-focus.y,k=max(0,1-sqrt(dx*dx+dy*dy)/147);
      x+=dx*k*.67;y+=dy*k*.67;
      fx.fillStyle=tint[d.c];fx.globalAlpha=min(.97,(.4+.4*sin(t*3.7+i))*(.28+.7*x/W)+k);
      fx.fillRect(x,y,d.s+k,d.s+k);
    }
    fx.globalAlpha=1;
  }
  function run(){if(live&&!frame&&!quiet.matches)frame=requestAnimationFrame(flicker)}
  new IntersectionObserver(([entry])=>{live=entry.isIntersecting;run()}).observe(base);
  base.parentElement.parentElement.addEventListener('pointermove',e=>{
    const b=base.getBoundingClientRect(),css=getComputedStyle(base);
    const [u,v]=css.objectPosition.split(' ').map(x=>parseFloat(x)/100);
    const scale=max(b.width/W,b.height/H);
    const w=css.objectFit==='cover'?scale*W:b.width,h=css.objectFit==='cover'?scale*H:b.height;
    focus.x=(e.clientX-b.left-(b.width-w)*u)*W/w;focus.y=(e.clientY-b.top-(b.height-h)*v)*H/h;
  });
  base.parentElement.parentElement.addEventListener('pointerleave',()=>focus.x=-1000);
  quiet.addEventListener('change',run);
  window.paintTide=paint;
  paint();run();
})();
