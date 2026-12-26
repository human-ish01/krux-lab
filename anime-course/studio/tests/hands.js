// Plays an episode with a simulated hand and saves a picture of every moment. Prints page errors.
// node hands.js <episode> <width> <height> <name> <seconds>   pictures go to OUT (default: here)
const {chromium}=require(process.env.PLAYWRIGHT||'/opt/node22/lib/node_modules/playwright'),path=require('path'),DIR=process.env.OUT||'.';(async()=>{const [ep,w,h,out,secs]=process.argv.slice(2);
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
const p=await b.newPage({viewport:{width:+w,height:+h}});p.on('console',m=>/Driver|GPU stall/.test(m.text())||console.log(m.text().slice(0,300)));p.on('pageerror',e=>console.log('ERR',e.stack.slice(0,500)));
await p.goto('file://'+path.resolve(__dirname,'../../episodes',ep,'build/index.html'));await p.click('#go');let last='',n=0;const t0=Date.now(),W=+w,H=+h,snap=async t=>{await p.screenshot({path:`${DIR}/${out}-${String(n++).padStart(2,0)}.jpg`,type:'jpeg',quality:80});console.log(n-1,t)};
while(Date.now()-t0<(+secs||100)*1000){const s=await p.evaluate(()=>window.__beat||'');if(s==='end')break;if(s!==last){last=s;const m=/"say":"(\w+)"/.exec(s),q=/"shot":"(\w+)"/.exec(s),g=/"play":"(\w+)".*"goal":(\d+)/.exec(s),o=/"play":"(\w+)"/.exec(s);
if(g){const t1=Date.now();let k=0;const live=()=>p.evaluate(()=>!!window.__t.PL.on?.live);await p.waitForTimeout(500);
 while(await live()&&Date.now()-t1<40000){k++;if(g[1]==='rub'||g[1]==='pieces'){await p.mouse.move(W*(k%2?.25:.75),H*(.3+.4*((k*7)%10)/10),{steps:4})}
  else if(g[1]==='breathe'){await p.mouse.move(W/2,H/2);await p.mouse.down();await p.waitForTimeout(1000);if(k===2)await snap('breathing');await p.mouse.up();await p.waitForTimeout(350)}
  else if(g[1]==='feed'){await p.mouse.click(W/2,H/2);await p.waitForTimeout(850);}
  else if(g[1]==='snuff'){await p.mouse.move(W/2,H/2);await p.mouse.down();await p.waitForTimeout(900);if(k===1)await snap('snuffing')}
  else if(['marks','match','stones','plate'].includes(g[1])){if(k===1)await snap(g[1]+' ask');await p.mouse.click(W/2,H/2);await p.waitForTimeout(280)}
  else if(g[1]==='bundle'){if(k===1)await snap('bundle ask');await p.mouse.move(W*(.5+.4*Math.sin(k*1.3)*Math.min(1,k/20)),H*(.5+.3*Math.cos(k*1.7)*Math.min(1,k/20)),{steps:5});await p.waitForTimeout(40);if(k===14)await snap('bundling')}
  else if(g[1]==='shadow'){if(k===1){await p.mouse.move(W*.25,H*.6);await p.mouse.down();await snap('shadow ask')}else if(k<7)await p.mouse.move(W*.3,H*(.6-.05*k),{steps:4});await p.waitForTimeout(500);if(k===9||k===14)await snap('walking')}
  else if(g[1]==='sneak'){const on=await p.evaluate(()=>window.__t.PL.on.on);if(on)await p.mouse.up();else{await p.mouse.move(W/2,H/2);await p.mouse.down()}await p.waitForTimeout(90);if(k===12||k===40)await snap('sneaking')}
  else if(g[1]==='unroll'||g[1]==='wave'){if(k===1){await snap(g[1]+' ask');await p.mouse.down()}await p.mouse.move(W*.15,H/2);await p.mouse.move(W*.8,H/2,{steps:8});await p.waitForTimeout(g[1]==='unroll'?900:60);if(k===3||k===5)await snap(g[1]+'ing')}
  else if(g[1]==='forge'){await p.mouse.move(W/2,H/2);await p.mouse.down();await p.waitForTimeout(900);if(k===4||k===7)await snap('forging');if(k>5){await p.mouse.up();await p.mouse.click(W/2,H/2)}}
  else if(g[1]==='squares'){if(k===1)await snap('squares ask');await p.mouse.move(W*(.5+.3*Math.sin(k*1.3)),H*(.55+.33*Math.cos(k*1.7)),{steps:6});if(k===9)await snap('tiles')}
  else if(g[1]==='pieces4'||g[1]==='voice'){if(k===1||k===3||k===5)await snap(g[1]+' '+k);await p.mouse.click(W/2,H/2);await p.waitForTimeout(900)}
  else if(g[1]==='rule'){const u=Math.min(W/680,H*.92/460),i=(k-1)%4;await p.mouse.click(W/2+([120,230,350,490][i]-340)*u,H*.47+(390-230)*u);await p.waitForTimeout(3000);await snap('rule '+k);await p.waitForTimeout(1100)}
  else if(g[1]==='guess'){const u=Math.min(W/680,H*.92/460);await p.mouse.click(W/2+(k===1?-190:0)*u,H*.47+120*u);await p.waitForTimeout(350);await snap('guess '+k);await p.waitForTimeout(900)}
  else if(g[1]==='spread'){if(k===1)await p.mouse.click(W/2,H/2);await p.waitForTimeout(1300);if(k<6)await snap('spread '+k)}
  else if(g[1]==='roll'){await p.waitForFunction(()=>{const s=window.__t.PL.on;if(!s?.live||s.end)return true;const q=Math.round(s.t);return q>=0&&s.t-q>.02&&s.t-q<.3&&!s.marks[q]?.me},null,{timeout:9000}).catch(()=>{});await p.mouse.click(W/2,H/2);if(k===3||k===5)await snap('rolling');if(k>5){await p.waitForTimeout(700);if(k%3===0)await snap('gaps')}}
  else if(g[1]==='closer'){if(k===1)await snap('closer ask');await p.mouse.move(W*.3,H/2);await p.mouse.down();await p.mouse.move(W*.62,H/2,{steps:7});await p.mouse.up();if([3,7,11,16].includes(k))await snap('closing in '+k)}
  else if(g[1]==='aim'){const x=await p.evaluate(()=>{const s=window.__t.PL.on;return[470,250,380,120][0],[[640,250],[30,470],[640,120],[30,380]][((s?.n||0)+(s?.miss||0))%4][1]});const u=Math.min(W/680,H*.92/480);if(k===1){await p.mouse.move(W/2+260*u,H/2);await p.waitForTimeout(4600);await snap('missed')}await p.mouse.move(W/2+(x-340)*u,H*.6,{steps:4});await p.waitForTimeout(700);if(k===3||k===5||k===8)await snap('aiming')}
  else if(g[1]==='feel'){const right=await p.evaluate(()=>{const s=window.__t.PL.on;return s?s.seq[s.n%s.seq.length]<0:true});if(k===1)await snap('feel ask');await p.mouse.click(W*((k===2?!right:right)?.75:.25),H*.55);await p.waitForTimeout(k===2?180:650);if(k===2)await snap('feel wrong')}
  else if(g[1]==='zoom'){if(k===1){await snap('zoom ask');await p.mouse.move(W/2,H/2);await p.mouse.down()}await p.waitForTimeout(700);if(k===3||k===6)await snap('zooming')}
  else if(g[1]==='climb'){if(k===1){await snap('climb ask');await p.mouse.move(W*.55,H*.5);await p.mouse.down()}const x=await p.evaluate(()=>{const s=window.__t.PL.on;return s?.x||0}),u=Math.min(W/680,H*.92/480);await p.mouse.move(W/2+((k<7?x+80:420)-340)*u,H*.5,{steps:3});await p.waitForTimeout(500);if(k===4||k===9||k===13)await snap('climbing')}
  else if(g[1]==='grow'){if(k===1||k===4)await snap('grow '+k);await p.mouse.click(W/2,H/2);await p.waitForTimeout(420);if(k===10||k===12)await snap('grown')}
  else if(g[1]==='thin'){if(k===1){await snap('thin ask');await p.mouse.move(W/2,H/2);await p.mouse.down()}await p.waitForTimeout(700);if(k===3||k===6||k===9)await snap('thinner')}
  else if(g[1]==='pair'){if(k===1)await snap('pair ask');await p.mouse.click(W/2,H/2);await p.waitForTimeout(700);if(k===1||k===2)await snap('falling '+k);await p.waitForTimeout(600)}
  else if(g[1]==='claps'){if(k===1)await snap('claps ask');await p.mouse.click(W/2,H/2);await p.waitForTimeout(800);if(k<6)await snap('clap '+k)}
  else if(g[1]==='letgo'){if(k===1){await p.waitForTimeout(600);await snap('letgo ask');await p.mouse.click(W/2,H/2);await p.waitForFunction(()=>window.__t.PL.on?.stop,null,{timeout:9000}).catch(()=>{});await snap('too early')}
   else{await p.waitForFunction(()=>{const s=window.__t.PL.on;return !s?.live||s.w||(!s.stop&&s.f<0&&s.t>-3.03)},null,{timeout:9000}).catch(()=>{});await p.mouse.click(W/2,H/2);await p.waitForTimeout(1300);await snap('dropping');await p.waitForFunction(()=>{const s=window.__t.PL.on;return !s?.live||s.w>.3||s.stop},null,{timeout:9000}).catch(()=>{});await snap('landing')}}
  else if(g[1]==='lift'){if(k===1)await snap('lift ask');await p.mouse.click(W/2,H/2);await p.waitForTimeout(90);if(k===9||k===24)await snap('lifting')}
  else {await snap('chain ask');await p.click('.node.next',{timeout:3000}).catch(e=>console.log('noclick',e.message.slice(0,200)));await p.waitForTimeout(700)}
  if((g[1]==="rub"||g[1]==="pieces")?k===6||k===24:k===3&&g[1]!=='snuff')await snap(g[1]+' '+k)}
 if(['snuff','shadow','sneak','unroll','wave','forge','zoom','climb','thin'].includes(g[1]))await p.mouse.up();await snap(g[1]+' done');
 console.log(g[1],'took',((Date.now()-t1)/1000).toFixed(1));}
else if(o){await p.waitForTimeout(1300);await snap('show '+o[1])}
else if(m||q){await p.waitForTimeout(m?1000:900);await snap(m?m[1]:q[1])}}await p.waitForTimeout(60)}
console.log(out,n,((Date.now()-t0)/1000).toFixed(0)+'s');await b.close()})()
