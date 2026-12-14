// Run with Node.js and Playwright. The browser reads the static site offline.
const {chromium}=require('playwright');
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH || (fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined)});
 try {
  const p=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('requestfailed',r=>errors.push(r.url()));
  const shot=async name=>{if(process.env.PREVIEW_DIR)await p.screenshot({path:path.join(process.env.PREVIEW_DIR,name+'.png')})};
  const click=sel=>p.locator(sel).click({timeout:5000});
  const get=sel=>p.locator(sel).innerText();
  await p.goto(process.env.BASE_URL || 'http://127.0.0.1:3000/');
  await p.waitForSelector('.profile',{timeout:5000});
  await p.evaluate(()=>Promise.all([...document.images].map(im=>im.decode())));
  assert.equal(await p.locator('.profile').count(),6);
  for (const n of ['02','03','01']){await click('#next');assert.equal(await get('#count'),n);await shot('scene'+n)}
  await click('#prev');assert.equal(await get('#count'),'03');
  await click('#sound');assert.equal(await get('#sound-label'),'声音开');await click('#sound');
  await click('.cta');await shot('roster');
  for(let i=0;i<6;i++){
    await click('.profile[data-player="'+i+'"]');
    assert.equal(await p.locator('dialog[open] .detail').count(),7);
    if(!i)await shot('bio');
    assert(await p.evaluate(()=>document.querySelector('.bio aside .index').getBoundingClientRect().bottom<=document.querySelector('.bio aside p').getBoundingClientRect().top));
    await p.keyboard.press('Escape');
  }
  await click('#compare');await p.locator('.pick select').nth(0).selectOption('3');
  assert.equal(await p.locator('.pick select').nth(1).inputValue(),'0');
  await shot('pair');
  await click('.dismiss');
  for(const id of ['world','game','research']){
   await click('nav a[href="#'+id+'"]');
   await shot(id);
   for(const button of await p.locator('#'+id+' .tabs button').all()){
     await button.click();
     assert.equal(await p.locator('#'+id+' .copy-item').count(),4);
   }
  }
  for(const [step,points] of [[1,1],[0,2],[2,2],[0,2]]){
    await click('[data-step="'+step+'"]');
    assert((await get('.step')).includes('0'+points));
  }
  await shot('trial');
  const file=p.waitForEvent('download',{timeout:10000});await click('a[download]');
  assert(fs.statSync(await (await file).path()).size>1e6);
  for(const [width,height] of [[320,740],[390,844],[768,1024],[900,630],[1024,768],[1920,1080]]){
    await p.setViewportSize({width,height});
    await p.evaluate(()=>window.scrollTo(0,0));
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width);
    if(width<850){
      await click('#menu');await click('nav a[href="#players"]');await click('.profile[data-player="2"]');
      assert(await p.locator('dialog[open]').isVisible());await shot('mobile'+width);
      assert(await p.evaluate(()=>document.querySelector('.bio aside .index').getBoundingClientRect().bottom<=document.querySelector('.bio aside p').getBoundingClientRect().top));
      await click('.dismiss');
    }
  }
  assert.deepEqual(errors,[]);
  console.log('Six profiles, three scenes, comparison, sound, all chapters, branches, PDF download, responsive layouts OK.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
