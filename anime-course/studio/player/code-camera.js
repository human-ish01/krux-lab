// The code-only version retains the original sound, cut, and bubble engine.
// Only the painting renderer is replaced. Rendering surfaces never load images.
const cv = $('c'), screen = cv.getContext('2d', {alpha:false});
const codeCanvas = document.createElement('canvas');
codeCanvas.width=1024;codeCanvas.height=576;
const codeCtx = codeCanvas.getContext('2d',{alpha:false});
const available=new Set(CodeScenes.names);
async function openPicture(name) {if(!available.has(name))throw new Error('Missing code scene: '+name);}
const X = {red:0,redT:0,out:0,outT:0,bright:1,brightT:1,talk:0,lid:0,hand:0,next:1.5,b0:-9};
let shot=null,before=null,mixT=1,clock=0;
function fit(){
  const w=innerWidth,h=Math.min(innerHeight,w/.82),d=Math.min(devicePixelRatio||1,2,1920/w);
  dv.width=w*Math.min(devicePixelRatio||1,3);dv.height=innerHeight*Math.min(devicePixelRatio||1,3);
  cv.style.width=w+'px';cv.style.height=h+'px';cv.width=Math.max(1,w*d);cv.height=Math.max(1,h*d);
  const pixels=Math.min(1920,Math.max(1024,Math.ceil(cv.width/16)*16));codeCanvas.width=pixels;codeCanvas.height=Math.round(pixels*576/1024);
}
function currentSpeaker(){
  return talk && talk.live ? (PACK.lines[talk.k.slice(2)]?.who||'').replace('villagemother','mother').replace('hoodman','villain') : '';
}
function drawShot(s,alpha){
  s.t+=s.dt;
  const k=Math.min(1.25,s.t/s.seconds),e=calm?0:k<1?k*k*(3-2*k)*.35+k*.65:1+(k-1)*.3;
  const [x0,y0,z0,x1=x0,y1=y0,z1=z0]=s.cam, mv=(a,b)=>a+(b-a)*e;
  const tall=innerHeight>innerWidth&&s.tall!=null;
  const z=mv(z0,z1), pa=1024/576, asp=cv.width/cv.height;
  const hx=.5*Math.min(1,asp/pa)/z,hy=.5*Math.min(1,pa/asp)/z;
  const cx=Math.min(1-hx,Math.max(hx,tall?(Array.isArray(s.tall)?mv(...s.tall):s.tall):mv(x0,x1)));
  const cy=Math.min(1-hy,Math.max(hy,mv(y0,y1)));
  s.view={cx,cy,hx,hy};
  const who=currentSpeaker(), mapped=({son:'cityson',mother: ['breakfast','here','everywhere'].includes(s.picture)?'citymother':'mother'})[who]||who;
  CodeScenes.render(codeCtx,s.picture,s.t,{reduced:calm,loudness:X.talk,speaker:s===shot?mapped:'',red:X.red,out:X.out});
  const hand=calm?0:(s.hand||0), dx=hand*Math.sin(clock*.9),dy=hand*Math.sin(clock*1.17+2);
  const ax=Math.max(0,Math.min(1-hx*2,cx-hx+dx)),ay=Math.max(0,Math.min(1-hy*2,cy-hy+dy));
  screen.save();screen.globalAlpha=alpha;
  // The source is the live code canvas, never a loaded or pre-rendered image asset.
  screen.drawImage(codeCanvas,ax*codeCanvas.width,ay*codeCanvas.height,hx*2*codeCanvas.width,hy*2*codeCanvas.height,0,0,cv.width,cv.height);
  if(X.bright<.999){screen.fillStyle='rgba(0,0,0,'+(1-Math.max(0,X.bright))+')';screen.fillRect(0,0,cv.width,cv.height);}
  screen.restore();
}
function frame(dt){
  clock+=dt;
  const go=(a,b,s)=>a+(b-a)*(1-Math.exp(-dt*s));
  X.talk=go(X.talk,loudness(),16);X.red=go(X.red,X.redT,5);X.bright=go(X.bright,X.brightT,X.fast||2.2);X.out=go(X.out,X.outT,9);
  screen.fillStyle='#000';screen.fillRect(0,0,cv.width,cv.height);
  if(!shot)return;
  mixT=Math.min(1,mixT+dt/(shot.mix||.001));
  for(const s of [before,shot])if(s)s.dt=dt;
  if(before&&mixT<1)drawShot(before,1);
  drawShot(shot,before?mixT:(shot.mix?mixT*mixT:1));
}
