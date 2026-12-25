// Plays the whole episode, writes down when each step starts, how loud it gets, and takes a picture every few seconds.
// node watch.js <episode> [width height every]
const {chromium}=require(process.env.PLAYWRIGHT||'/opt/node22/lib/node_modules/playwright'),path=require('path');(async()=>{const [ep,w=960,h=540,every=5]=process.argv.slice(2),out=process.env.OUT||'.';
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
const p=await b.newPage({viewport:{width:+w,height:+h}});p.on('console',m=>/Driver|stall/.test(m.text())||console.log(m.text().slice(0,300)));p.on('pageerror',e=>console.log('ERR',e.stack.slice(0,500)));
await p.goto('file://'+path.resolve(__dirname,'../../episodes',ep,'build/index.html'));await p.waitForTimeout(500);await p.screenshot({path:`${out}/w000.jpg`,type:'jpeg'});
console.log('overflow',await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth));await p.click('#go');const t0=Date.now();let seen='',next=2;
await p.evaluate(()=>{const f=()=>{if(__t.level)window.__pk=Math.max(window.__pk||0,__t.level());setTimeout(f,40)};f()});
for(;;){const t=(Date.now()-t0)/1000,x=await p.evaluate(()=>[window.__beat,window.__pk]);if(x[0]!==seen){seen=x[0];console.log(t.toFixed(1),'peak before',(x[1]||0).toFixed(2),seen);await p.evaluate(()=>window.__pk=0)}
if(t>next){await p.screenshot({path:`${out}/w${String(Math.round(t)).padStart(3,'0')}.jpg`,type:'jpeg',quality:80});next+=+every}if(seen==='end'||t>400)break;await p.waitForTimeout(60)}
await p.waitForTimeout(1200);await p.screenshot({path:`${out}/wend.jpg`,type:'jpeg'});await b.close()})()
