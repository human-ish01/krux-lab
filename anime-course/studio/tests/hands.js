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
  else {await snap('chain ask');await p.click('.node.next',{timeout:3000}).catch(e=>console.log('noclick',e.message.slice(0,200)));await p.waitForTimeout(700)}
  if((g[1]==="rub"||g[1]==="pieces")?k===6||k===24:k===3)await snap(g[1]+' '+k)}
 console.log(g[1],'took',((Date.now()-t1)/1000).toFixed(1));}
else if(o){await p.waitForTimeout(1300);await snap('show '+o[1])}
else if(m||q){await p.waitForTimeout(m?1000:900);await snap(m?m[1]:q[1])}}await p.waitForTimeout(60)}
console.log(out,n,((Date.now()-t0)/1000).toFixed(0)+'s');await b.close()})()
