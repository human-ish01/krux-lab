// End-to-end smoke test for the separate code-animated Episode 1.
// Build first: python studio/build_code_episode.py
// Set PLAYWRIGHT to the module path and CHROME to a Chromium executable as needed.
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const assert = require('node:assert/strict'), fs=require('node:fs'), path=require('node:path');
const folder=path.resolve(__dirname,'../../episodes/s01e01-code/build');
const baseline = JSON.parse(fs.readFileSync(path.resolve(__dirname,'../../episodes/s01e01-sharp/episode.json')));
const expected = Object.keys(baseline.shots);
const args=['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required'];
(async()=>{
 const browser=await chromium.launch({...(process.env.CHROME?{executablePath:process.env.CHROME}:{}),args});
 try{
  for(const viewport of [{width:1000,height:563},{width:360,height:740}]){
   const page=await browser.newPage({viewport}), problems=[],images=[];
   page.on('pageerror',e=>problems.push(e.message));
   page.on('request',r=>{if(r.resourceType()==='image')images.push(r.url());});
   await page.goto('file://'+path.join(folder,'index.html'));
   await page.waitForFunction(()=>window.__t);
   await page.evaluate(()=>{window.__hold=true;document.getElementById('start').hidden=true;});
   const rendered=await page.evaluate(shots=>{
     const canvas=document.getElementById('c'),t=window.__t;
     return shots.map(name=>{
       t.show(name,2);t.X.bright=t.X.brightT=1;t.frame(.05);
       const a=canvas.toDataURL(); const data=canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data;
       let lit=0;for(let i=0;i<data.length;i+=64)lit+=data[i]+data[i+1]+data[i+2]>60?1:0;
       t.show(name,4);t.frame(.05);return {name,lit,moving:a!==canvas.toDataURL()};
     });
   }, expected);
   assert.deepEqual(rendered.map(r=>r.name),expected);
   assert(rendered.every(r=>r.lit>50),'every shot must actually draw');
   assert(rendered.every(r=>r.moving),'every shot must change over time');
   assert.deepEqual(images,[],'code renderer requested visual bitmap assets');
   assert.deepEqual(problems,[], 'browser page errors');
   if(process.env.OUT){for(const name of ['promise','when','hill','door','runs','plates','turnoff']){
     await page.evaluate(name=>{window.__t.show(name,3);window.__t.X.bright=window.__t.X.brightT=1;window.__t.frame(.05);},name);
     await page.screenshot({path:path.join(process.env.OUT,viewport.width+'-'+name+'.png')});
   }}
   console.log(viewport.width+'x'+viewport.height+': '+rendered.length+' nonblank, changing shots; 0 visual asset requests; 0 errors.');
   await page.close();
  }
  // Speed the playback mechanics up without replacing voice buffers or mutating the source edit.
  const page=await browser.newPage({viewport:{width:1000,height:563}}), errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{
    window.__fast=.035;
    const start=AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start=function(...a){if(!this.loop)this.playbackRate.value*=16;return start.apply(this,a);};
  });
  await page.goto('file://'+path.join(folder,'index.html'));
  await page.click('#go');await page.waitForFunction(()=>window.__beat==='end',{},{timeout:120000});
  assert.deepEqual(errors,[]);assert.equal(await page.locator('#go').textContent(),'Watch again');
  console.log('Full accelerated run reached end, with real voice buffers and no page errors.');
  await page.close();
  const comparison=await browser.newPage({viewport:{width:1280,height:800}}),compErrors=[];
  comparison.on('pageerror',e=>compErrors.push(e.message));
  await comparison.addInitScript(()=>{window.__fast=.08;});
  await comparison.goto('file://'+path.join(folder,'compare.html'));
  await comparison.locator('#sync').click();
  await comparison.waitForFunction(()=>document.getElementById('sync').textContent==='Playing both',{},{timeout:35000});
  assert.equal(comparison.frames().length,3);assert.deepEqual(compErrors,[]);
  console.log('Comparison: both frames loaded and started through shared barrier.');
  if(process.env.OUT){await comparison.waitForTimeout(1400);await comparison.screenshot({path:path.join(process.env.OUT,'comparison.png')});}
  await comparison.close();
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});
