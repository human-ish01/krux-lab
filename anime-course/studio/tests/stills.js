// One picture of every shot, near its start and near its end, on one sheet: node stills.js <episode> [width height]
const {chromium}=require(process.env.PLAYWRIGHT||'/opt/node22/lib/node_modules/playwright'),path=require('path');(async()=>{const [ep,w=960,h=540]=process.argv.slice(2),out=process.env.OUT||'.';
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:+w,height:+h}});p.on('console',m=>/Driver|GPU stall/.test(m.text())||console.log(m.text().slice(0,400)));p.on('pageerror',e=>console.log('ERR',e.stack.slice(0,500)));
await p.addInitScript('window.__hold=1');await p.goto('file://'+path.resolve(__dirname,'../../episodes',ep,'build/index.html'));await p.evaluate(()=>{document.getElementById('start').hidden=true;return __t.openAll()});
const names=await p.evaluate(()=>[...new Set(Object.keys(__t.shots||{}))]);
for(const n of names)for(const [i,at] of [[0,.2],[1,.9]]){await p.evaluate(([n,at])=>{__t.X.red=__t.X.redT=0;__t.show(n,at*(__t.shots[n].seconds));for(let i=0;i<2;i++)__t.frame(.033)},[n,at]);await p.locator('#c').screenshot({path:`${out}/${n}-${i}.jpg`,type:'jpeg',quality:85})}
await b.close()})()
