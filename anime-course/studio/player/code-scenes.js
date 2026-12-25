// Live vector drawings for Hello, World. No bitmap textures, SVG images, or raster
// frame assets: each scene is composed from paths, linework, gradients and articulated
// figures on every draw. Coordinates match the approved 1024 × 576 film edit.
const CodeScenes = (() => {
  const W = 1024, H = 576, paths = new Map();
  let g, T, E, A, speaker, stamp;
  const sin = Math.sin, cos = Math.cos, PI = Math.PI, min = Math.min, max = Math.max;
  const pth = d => { if (!paths.has(d)) paths.set(d, new Path2D(d)); return paths.get(d); };
  const path = (d, color, stroke, w=1) => {
    // Animated paths are intentionally not cached; bound the cache to static geometry.
    const p = paths.size > 1200 && !paths.has(d) ? new Path2D(d) : pth(d);
    if(color){g.fillStyle=color;g.fill(p);} if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.lineJoin='round';g.lineCap='round';g.stroke(p);}
  };
  const box = (x,y,w,h,c) => {g.fillStyle=c;g.fillRect(x,y,w,h);};
  const ellipse = (x,y,rx,ry,c,st,l=1,ang=0) => {g.beginPath();g.ellipse(x,y,max(.01,rx),max(.01,ry),ang,0,2*PI);if(c){g.fillStyle=c;g.fill();}if(st){g.strokeStyle=st;g.lineWidth=l;g.stroke();}};
  const line = (d,c,w=1) => path(d,null,c,w);
  const group = (x,y,s,fn,r=0,flip=1) => {g.save();g.translate(x,y);g.rotate(r);g.scale(s*flip,s);fn();g.restore();};
  const fade = (a,fn) => {g.save();g.globalAlpha*=a;fn();g.restore();};
  const grad = (x1,y1,x2,y2,stops) => {const c=g.createLinearGradient(x1,y1,x2,y2);stops.forEach(([i,col])=>c.addColorStop(i,col));return c;};
  const glow = (x,y,r,inner,outer='rgba(0,0,0,0)') => {const c=g.createRadialGradient(x,y,0,x,y,r);c.addColorStop(0,inner);c.addColorStop(1,outer);return c;};
  const seed = (n) => {let q=n>>>0;return ()=>{q=(q*1664525+1013904223)>>>0;return q/4294967296;};};
  const clamp = (v,a=0,b=1)=>min(b,max(a,v));
  const poly = (pts,c,stroke,w=1)=>path('M'+pts.map(a=>a.join(' ')).join('L')+'Z',c,stroke,w);
  const palette = {
    boy: {skin:'#c58a55',hair:'#22202a',shirt:'#c9b59e',pants:'#41434a',scarf:'#a62b29'},
    sister:{skin:'#d5a167',hair:'#25212a',shirt:'#c89738',pants:'#5e675b'},
    mother:{skin:'#b88055',hair:'#332c30',shirt:'#445775',pants:'#5c7598'},
    father:{skin:'#ab7950',hair:'#2c282b',shirt:'#656559',pants:'#c3b291',shawl:'#987050'},
    host:{skin:'#bf966d',hair:'#37313a',shirt:'#78393c',pants:'#e5cfa4'},
    citymother:{skin:'#c3966d',hair:'#3a302c',shirt:'#506074',pants:'#dacaad'},
    cityson:{skin:'#d1a06d',hair:'#29252e',shirt:'#ede3d1',pants:'#405069'},
    oldman:{skin:'#b48157',hair:'#e2ddd1',shirt:'#45464a',pants:'#d4c7ad'},
    villain:{skin:'#aa765a',hair:'#2b2329',shirt:'#302e35',pants:'#26282e'}
  };
  const colors={warm:[1.06,.91,.72],day:[1.05,1.04,1.05],night:[.58,.72,1.02],fog:[.68,.78,.97],red:[1.12,.5,.55],stage:[.75,.81,1.02]};
  function hue(hex,light,k=1) {const m=colors[light]||colors.day; if(!hex||!hex.startsWith('#'))return hex;let h=hex.slice(1);if(h.length===3)h=h.split('').map(x=>x+x).join('');const rgb=[0,2,4].map((i,j)=>Math.round(min(255,parseInt(h.slice(i,i+2),16)*m[j]*k)));return 'rgb('+rgb.join(',')+')';}
  const hairBoy='M-45 0 Q-56 -9 -61 -22 L-49 -22 Q-60 -37 -65 -53 L-47 -43 Q-59 -66 -46 -76 Q-24 -92 -17 -84 L-25 -97 Q2 -100 13 -85 Q32 -91 43 -70 L55 -75 Q51 -61 64 -48 L75 -40 L58 -36 Q65 -17 58 -7 L69 2 L52 2 Q56 17 43 29 L39 14 L28 38 L24 13 L-27 28 L-32 14 L-44 27 L-44 8Z';
  const fringeBoy='M-47 -33 Q-45 -63 -18 -72 Q4 -85 39 -64 L54 -32 L42 -3 Q32 -19 24 -41 Q27 -17 18 0 L7 -20 L3 -4 Q-11 -19 -15 -42 Q-15 -16 -29 0 Q-26 -18 -39 -25 L-42 -8Z';
  const hairSon='M-39 -4 Q-48 -14 -46 -38 L-51 -43 L-38 -46 Q-43 -62 -22 -67 L-26 -76 Q0 -70 7 -75 L21 -61 L33 -64 L32 -52 Q48 -40 47 -22 L53 -13 L41 -14 L38 14 L28 11 L-27 12 L-41 20Z';
  function face(kind, light, opt={}) {
    if(kind==='boy'&&!opt.back){BoyRig.paint(g,light,opt.expr||'neutral',E.speaker==='boy'&&!opt.silent?A:0,T,{headOnly:true,reduced:E.reduced,reflect:opt.reflect,tear:opt.tear});return;}
    const c=palette[kind], skin=hue(c.skin,light), shadow=hue(c.skin,light,.68), dark=hue(c.skin,light,.47), hair=hue(c.hair,light), hairDark=hue(c.hair,light,.69), hi=hue(c.hair,light,1.35), ink=hue('#241c27',light,.78);
    const little=kind==='sister'||kind==='cityson', elder=kind==='oldman', woman=['mother','host','citymother'].includes(kind), hood=kind==='villain';
    const expr=opt.expr||'neutral', scared=['fear','shock','cry','scream','worried'].includes(expr);
    const look=opt.look||0, blink=E.reduced?0:(max(0,1-Math.abs(((T+stamp*.13)%4.7)-4.42)/.095));
    const speak=(E.speaker===kind && !opt.silent)? E.loudness:0;
    const open=clamp((opt.mouth==='scream'? .92 : opt.mouth==='open'?.35:0)+speak*.86);
    // Neck and ears, all shapes are directly drawn in the current lighting.
    path('M-17 36 Q-16 49 -23 62 L20 65 Q12 52 19 36Z',shadow,ink,.8);
    ellipse(-39,-1,9,14,skin,ink,.8); ellipse(39,-1,9,14,shadow,ink,.8);
    line('M-42 -5 Q-35 -9 -35 4 M42 -5 Q35 -9 35 4',dark,1.3);
    if (kind==='boy') path(hairBoy,hair);
    else if(kind==='cityson')path(hairSon,hair);
    else if(kind==='sister') {
      path('M-55 62 Q-57 15 -49 -35 Q-39 -72 0 -76 Q43 -76 52 -33 Q58 6 64 66 Q56 111 41 146 L30 85 L-36 138 Q-56 112 -55 62Z',hairDark);
      path('M-50 51 Q-39 87 -46 123 Q-28 94 -25 53 L-26 -38 Q-37 -44 -49 -29Z',hair);
    } else if(woman) {
      ellipse(37,24,18,20,hairDark,ink,.7);
      path('M-45 -9 Q-57 -51 -20 -64 Q12 -77 38 -50 Q50 -35 44 10 L28 42 L-31 35Z',hair);
      path('M-43 -18 Q-53 -49 -18 -61 Q-42 -42 -34 -17Z',hi);
    } else if(elder) {
      path('M-43 13 Q-56 -1 -48 -35 Q-48 -62 -14 -67 L14 -65 Q49 -59 47 -25 L41 24Z',hair);
      path('M-36 -2 Q-46 -32 -27 -54 L-17 -61 L-22 -32 L-35 -14Z',hue('#a8a3a0',light));
    } else if(!hood) path('M-42 4 Q-49 -8 -45 -35 Q-51 -50 -25 -62 L-10 -70 Q12 -70 27 -61 Q46 -52 44 -28 L39 11Z',hair);
    if(opt.back){
      path(kind==='sister'?'M-38 -37 Q-47 -71 0 -73 Q48 -70 47 -25 L54 100 Q20 144 -40 112 Q-54 69 -38 -37Z':kind==='boy'?hairBoy:'M-43 -2 Q-50 -64 0 -68 Q48 -66 45 -9 L28 35 L-27 35Z',hair);
      line(kind==='sister'?'M-18 -49 Q-35 20 -21 107 M10 -55 Q24 5 31 101':'M-36 -26 Q-14 -51 15 -51 M4 -63 Q34 -53 41 -22',hi,1.7);return;
    }
    // Individual face shapes distinguish the young, adults, and older man.
    const shape=little?'M-36 -33 Q0 -53 36 -35 L39 -4 Q38 32 19 46 Q0 57 -18 46 Q-39 32 -39 -4Z':woman?'M-37 -38 Q0 -55 36 -36 L38 -3 Q35 32 5 51 Q-9 49 -30 28 L-41 -1Z':elder?'M-36 -35 Q3 -58 36 -34 L40 9 Q37 38 14 51 Q-19 51 -35 23 L-40 -5Z':'M-38 -38 Q0 -53 37 -38 L39 4 Q35 24 25 36 L6 51 Q0 55 -8 51 L-28 34 Q-39 17 -39 -1Z';
    path(shape,skin,ink,.8);
    g.save();g.clip(pth(shape));
    path('M55 -53 L8 -55 Q20 -31 12 -12 L18 2 Q20 11 8 19 L24 38 L6 56 L55 65Z',shadow);
    path('M-42 -27 Q-16 -52 -4 -32 L-1 -22 L-23 -18Z',dark);
    if(light==='red'||opt.rim) path('M-41 -39 L-35 -34 L-37 9 L-29 30 L-14 43 L-22 47 L-41 20Z',hue('#ec4b38','day'));
    if(kind==='mother') {path('M-36 9 Q-24 22 -20 28 L-32 24Z',dark);line('M21 10 Q32 16 34 28',dark,.6);}
    g.restore();
    const wide=scared?1.30:expr==='tired'||expr==='determined'?.68:little?1.08:1;
    const focus=clamp(look,-1,1);
    const eye = (x,y,side) => {
      const w=little?13.8:12.5, h=(little?6.6:5.2)*wide*(1-blink*.96);
      const shape='M'+(x-w)+' '+y+' Q'+(x-4)+' '+(y-h*1.8)+' '+(x+w)+' '+(y-1.2)+' Q'+(x+6)+' '+(y+h*1.55)+' '+(x-w)+' '+y+'Z';
      path(shape,hue('#d8d0c3',light),ink,1.1);
      if(h>1.1){g.save();g.clip(new Path2D(shape));ellipse(x+focus*3,y+look*.4,6.4,7.5,hue('#4d3a35',light),ink,.8);ellipse(x+focus*3,y,3.5,5.8,ink);ellipse(x+focus*3-1.8,y-3,1.8,1.6,'#f4e8d6'); if(opt.reflect)ellipse(x+focus*3+2,y+1,2.8,3,null,'#ef3d36',.9);g.restore();}
      line('M'+(x-w)+' '+y+' Q'+(x-4)+' '+(y-h*1.8)+' '+(x+w)+' '+(y-1.2),ink,little?1.45:1.2);
      line('M'+(x-w+2)+' '+(y+h+6)+' Q'+x+' '+(y+h+9)+' '+(x+w-2)+' '+(y+h+4),dark,.7);
      if(woman||elder)line('M'+(x-w+2)+' '+(y+h+10)+' L'+(x-w+9)+' '+(y+h+13),dark,.7);
      const lift=scared?-6:expr==='smile'?-2:expr==='tired'?4:0;
      const y1=y-15+lift+(expr==='determined'?(side===-1?-2:4):scared?(side===-1?3:-4):0),y2=y-15+lift+(expr==='determined'?(side===-1?4:-2):scared?(side===-1?-4:3):0);
      line('M'+(x-w)+' '+y1+' Q'+x+' '+(min(y1,y2)-4)+' '+(x+w)+' '+y2,hairDark,kind==='father'||elder?2.1:1.65);
    };
    // A three-quarter face is kept on-model: far eye is slightly compressed.
    g.save();g.translate(look*2.2,scared?-1:0);eye(-17,-5,-1);eye(18,-5,1);g.restore();
    path('M0 -1 Q3 9 8 17 L2 21 L-2 18Z',dark);
    line('M-7 20 Q-1 23 5 21',ink,.85);
    if(kind==='father')path('M-20 23 Q-12 14 -2 20 Q5 16 19 22 L21 28 Q5 27 0 25 Q-9 28 -20 27Z',hairDark);
    if(elder){
      path('M-34 15 Q-27 35 -15 29 Q-5 22 3 27 Q18 24 27 19 L35 26 Q29 52 9 64 Q-9 68 -23 49 Q-34 39 -34 15Z',hue('#ddd8cb',light,.88));
      path('M-23 39 Q-5 44 1 60 Q15 48 22 36 L16 48 L5 64 L-8 59Z',hue('#f1eee2',light));line('M-27 17 Q-18 28 -8 27 M16 27 L27 18',dark,.6);
    }
    if(open>.12){
      const wh=expr==='scream'?17:9, ht=4+open*(expr==='scream'?15:9);path('M'+(-wh)+' 27 Q0 23 '+wh+' 27 Q'+(wh*.65)+' '+(31+ht)+' 0 '+(33+ht)+' Q'+(-wh*.8)+' '+(31+ht)+' '+(-wh)+' 27Z',hue('#38212a',light),ink,.9);
      if(open>.45)path('M-5 '+(32+ht*.6)+' Q0 '+(32+ht*.3)+' 5 '+(32+ht*.6)+' Q0 '+(35+ht*.6)+' -5 '+(32+ht*.6)+'Z',hue('#a95553',light));
    }else{
      const bend=expr==='smile'?4:scared?-2:expr==='determined'?-1:1;line('M-9 30 Q0 '+(32+bend)+' 10 '+(29-bend*.55),ink,.95);line('M-4 37 Q0 38 4 37',dark,.6);
    }
    if(little||expr==='cry')fade(.36,()=>{ellipse(-24,15,8,3,hue('#d66d5b',light));ellipse(24,15,8,3,hue('#d66d5b',light));});
    if(expr==='cry'||opt.tear){const drop=14+clamp(T*.85%2.7)*14;line('M-20 5 Q-22 '+(drop/2+5)+' -23 '+drop,hue('#b8d5ef',light,1.45),1.3);ellipse(-23,drop,1.8,3,hue('#d3e5f7',light,1.3));}
    if(kind==='boy'){path(fringeBoy,hair);path('M-40 -39 Q-27 -61 -9 -69 L-23 -48 L-29 -10 Q-30 -32 -40 -39Z',hi);line('M-28 -70 Q-12 -82 3 -80 M5 -77 Q30 -65 38 -42 M-50 -41 L-57 -29',hairDark,1.6);}
    else if(kind==='cityson'){path('M-40 -24 Q-37 -60 -9 -58 Q10 -70 35 -47 L42 -19 Q28 -22 21 -34 L19 -13 L9 -32 Q-1 -18 -4 -13 L-9 -32 L-26 -19 L-29 -29 L-39 -10Z',hair);line('M-24 -52 Q-9 -62 7 -59',hi,2);}
    else if(kind==='sister'){
      const wind=E.reduced?0:sin(T*1.7)*4;
      path('M0 -73 Q-29 -77 -45 -46 Q-51 -17 -40 30 Q-41 62 '+(-48+wind)+' 95 Q-32 74 -31 22 Q-37 -19 0 -59Z',hair);
      path('M0 -73 Q31 -72 44 -49 Q55 -23 44 31 Q43 67 '+(51+wind)+' 95 Q31 71 31 24 Q36 -18 0 -59Z',hair);
      line('M-2 -66 Q-33 -47 -39 -9 Q-40 26 -35 53 M4 -66 Q32 -51 40 -14 Q42 21 36 43',hi,1.8);
    }else if(woman){
      path('M-43 -10 Q-52 -42 -25 -60 Q-10 -67 6 -65 Q27 -63 42 -47 Q46 -25 37 -7 Q30 -27 8 -44 Q-8 -23 -29 -19 L-35 7 L-42 -9Z',hair);
      line('M5 -60 Q-25 -58 -38 -33 M10 -58 Q28 -52 38 -33',hi,1.8);
      if(kind==='host')path('M-31 -45 Q-40 -25 -36 -3 L-29 -12 Q-34 -30 -20 -52Z',hue('#b6b0a9',light));
      ellipse(-38,12,2,3,hue('#bd8954',light));
    } else if(kind==='father')path('M-43 -16 Q-48 -49 -20 -61 Q6 -79 38 -50 L40 -22 L27 -40 Q-7 -54 -28 -27 L-34 -6Z',hairDark);
    else if(elder)path('M-43 -7 Q-52 -43 -30 -58 Q-16 -70 16 -57 Q42 -55 45 -18 L35 -30 Q21 -42 8 -41 Q-11 -44 -23 -35 L-33 -11Z',hue('#c5c6c5',light));
    if(hood){
      path('M-74 52 Q-67 -36 -23 -81 Q0 -104 29 -81 Q64 -41 73 57 L35 62 L36 21 Q45 -30 0 -56 Q-39 -27 -35 22 L-31 62Z',hue('#28252d',light),ink,1.8);
      path('M-67 31 L-42 -40 L-11 -78 L-32 -34 L-43 17 L-27 53Z',hue('#4b3842',light));
      path('M-35 -41 Q0 -73 35 -40 L44 -13 Q0 -30 -43 -13Z',hue('#1a1923',light,.73));
      if(opt.reflect){ellipse(-16,-4,2.5,2.5,null,'#f04d39',1);ellipse(19,-4,2.5,2.5,null,'#f04d39',1);}
      line('M-15 38 L-12 44 M-3 41 L-1 47 M10 38 L10 44',dark,.6);
    }
  }
  // Tapered limbs and hands, separated at joints. Poses are code, not cut-out PNGs.
  function limb(ax,ay,bx,by,c,w1,w2,edge) {
    const d=Math.hypot(bx-ax,by-ay)||1, nx=-(by-ay)/d,ny=(bx-ax)/d;
    poly([[ax+nx*w1,ay+ny*w1],[bx+nx*w2,by+ny*w2],[bx-nx*w2,by-ny*w2],[ax-nx*w1,ay-ny*w1]],c,edge,.7);
    path('M'+(ax+nx*w1)+' '+(ay+ny*w1)+' L'+(bx+nx*w2)+' '+(by+ny*w2)+' L'+(bx+nx*w2*.35)+' '+(by+ny*w2*.35)+' L'+(ax+nx*w1*.42)+' '+(ay+ny*w1*.42)+' Z','rgba(0,0,0,.18)');
  }
  function hand(x,y,angle,scale,light,base='#c58a55',open=false) {
    group(x,y,scale,()=>{const c=hue(base,light),d=hue(base,light,.67);path('M-6 -9 Q-9 -1 -7 8 L-2 15 Q2 18 7 13 L11 3 Q11 -6 6 -7Z',c,d,.8);
      if(open){for(let i=0;i<4;i++){const fx=-6+i*4;path('M'+fx+' 6 Q'+(fx-2)+' '+(16+sin(i)*3)+' '+(fx+1)+' '+(19+sin(i)*3)+' Q'+(fx+3)+' 19 '+(fx+3)+' 6Z',c,d,.6);}path('M-6 -1 Q-15 6 -11 8 L-4 4Z',c,d,.6);}
      else{line('M-1 6 L-1 13 M3 5 L3 12 M7 4 L7 9',d,.6);}},angle);
  }
  function actor(kind,x,y,s,opt={}) {
    stamp+=1;const c=palette[kind], light=opt.light||'warm', pose=opt.pose||'stand', faceOpt={...opt};
    const skin=hue(c.skin,light), shade=hue(c.skin,light,.69), cloth=hue(c.shirt,light), clothD=hue(c.shirt,light,.65), pants=hue(c.pants,light), pantsD=hue(c.pants,light,.66), ink=hue('#211f2a',light,.7);
    const young=kind==='sister'||kind==='cityson', sari=kind==='mother'||kind==='host', grown=kind==='father'||kind==='oldman'||kind==='villain';
    const sit=pose==='sit'||pose==='kneel', run=pose==='run', stride=run?sin(T*12):pose==='walk'?sin(T*5):0;
    const sway=E.reduced?0:sin(T*1.65+stamp*.49)*.8, headtilt=(opt.tilt||0)+(E.reduced?0:sin(T*1.25+stamp)*.008);
    group(x,y+(run?Math.abs(stride)*-9:sway)*s,s,()=>{
      if(opt.flip)g.scale(-1,1);
      if(kind==='boy'&&opt.close&&!opt.back){
        if(opt.wind){const dr=E.reduced?0:sin(T*2.9)*6;path('M25 51 Q68 33 91 '+(42+dr)+' Q125 '+(54-dr)+' 156 '+(33+dr)+' L163 '+(51+dr)+' Q130 74 93 '+(64+dr)+' Q57 52 25 74Z',hue('#a62b29',light),hue('#5a1723',light),.65);}
        group(0,0,1,()=>BoyRig.paint(g,light,opt.expr||'neutral',E.speaker==='boy'&&!opt.silent?A:0,T,{reduced:E.reduced,reflect:opt.reflect,tear:opt.tear}),headtilt);
        return;
      }
      const shoulder=grown?41:young?30:36, hip=young?24:31;
      // Clothing remains continuous from shot to shot. The feet stay planted in quiet beats.
      if(sit){
        path('M-28 145 Q-56 160 -69 195 Q-92 208 -91 230 Q-54 245 -7 214 L4 198 Q45 240 81 230 Q88 211 67 198 Q53 164 30 145Z',pants,ink,.9);
        path('M-28 147 Q-53 174 -65 198 L-30 207 L0 189 L-8 212 Q-51 244 -91 230 Q-71 231 -56 219Z',pantsD);
        path('M-42 210 Q-18 203 -6 214 L-11 226 L-32 230Z',skin,shade,.7);path('M38 210 Q17 207 6 216 L17 230 L39 228Z',skin,shade,.7);
      }else{
        const dx=stride*37, fy=young?263:302, knee=young?212:230;
        const leg=(side)=>{const sx=side*15,bx=side*17+dx*side,by=fy-(run?max(0,-stride*side)*22:0);limb(sx,150,sx+dx*.56*side,knee,pants,15,12,ink);limb(sx+dx*.56*side,knee,bx,by-15,pants,12,8,ink);
          if(young){limb(bx,by-42,bx,by-8,skin,7,4,shade);path('M'+(bx-6)+' '+(by-8)+' Q'+(bx+8)+' '+(by-12)+' '+(bx+12)+' '+by+' L'+(bx-10)+' '+by+'Z',skin,shade,.6);}
          else path('M'+(bx-9)+' '+(by-13)+' Q'+(bx+6)+' '+(by-14)+' '+(bx+13)+' '+(by+1)+' Q'+(bx+3)+' '+(by+7)+' '+(bx-10)+' '+(by+4)+'Z',kind==='villain'?ink:skin,shade,.7);};
        leg(-1);leg(1);
        if(kind==='sister')path('M-27 132 L29 132 L43 202 L-44 202Z',pants,ink,.8);
        if(sari){path('M-33 126 L34 126 L42 290 Q-8 307 -42 288Z',pants,ink,.9);path('M-23 143 Q-10 225 -14 290 L6 294 L12 144Z',pantsD);line('M-34 276 Q4 296 38 278',hue('#c5b69e',light),2);}
        if(kind==='father'||kind==='oldman')path('M-30 143 Q0 152 31 143 L37 220 Q11 244 -4 234 L-11 219 L-22 234 L-37 217Z',pants,ink,.9);
        if(kind==='villain')path('M-33 108 L33 108 L55 271 L12 278 L0 239 L-8 275 L-50 270Z',clothD,ink,1);
      }
      // Torso, cel shadow, neck opening and fabric creases.
      path('M-18 42 Q-'+shoulder+' 44 -'+(shoulder+6)+' 68 L-'+(hip+4)+' 149 Q0 165 '+(hip+4)+' 151 L'+(shoulder+6)+' 68 Q'+shoulder+' 44 18 42Z',cloth,ink,.9);
      path('M19 43 Q'+(shoulder+3)+' 54 '+(shoulder+6)+' 68 L'+(hip+4)+' 151 L4 157 Q17 122 6 84Z',clothD);
      path('M-18 43 Q0 64 18 43 L15 55 Q0 74 -17 55Z',shade);
      line('M-17 74 Q-26 99 -18 137 M14 92 L22 142 M-18 146 Q0 152 16 146',clothD,1.6);
      if(sari){path('M-40 55 L-13 45 L35 126 L34 151 L8 156 L-40 71Z',pants,ink,.6);line('M-33 58 Q-11 99 29 149',hue('#e2d5bb',light),2.7);line('M-18 79 L9 132 M-9 83 L24 137',pantsD,1.3);}
      if(kind==='father'||kind==='oldman'){path('M-36 47 L-5 48 L7 135 L-31 158 L-39 126Z',hue(c.shawl||'#535253',light),ink,.8);path('M3 51 L31 47 L42 93 L19 142 L7 135Z',hue(c.shawl||'#535253',light,.76));line('M-24 61 L-18 129 M19 64 L24 109',clothD,1.5);}
      if(kind==='citymother') {path('M-21 45 L-10 80 L-9 151 L-35 148 L-41 65Z',clothD);path('M20 45 L10 81 L8 151 L32 148 L42 65Z',clothD);line('M0 73 L1 147',hue('#e0ccae',light),2);}
      if(kind==='cityson'){path('M-17 43 L0 61 L-17 67 L-26 48Z',hue('#f1eedb',light),ink,.7);path('M17 43 L0 61 L17 67 L26 48Z',hue('#d5d0c1',light),ink,.7);line('M0 61 L0 145',clothD,1);for(let i=0;i<4;i++)ellipse(0,83+i*15,1,1,ink);}
      // Arm targets chosen per scene; animate a joint rather than distort the whole body.
      const arm=(side)=>{
        const spec=(side===-1?opt.left:opt.right)|| (sit?[side*48,126,side*26,187]:run?[side*(45+22*stride*side),92,side*(60-22*stride*side),130]:[side*(shoulder+7),103,side*(shoulder+3),163]);
        let [ex,ey,hx,hy]=spec;const gesture=E.reduced?0:(run?stride*11:(speaker===kind&&!opt.silent?sin(T*3.2)*A*5:sway));if(run){ex+=side*gesture*.6;hx+=side*gesture;hy-=gesture*.65;}else if(!(side===-1?opt.left:opt.right)){hx+=gesture;hy-=gesture*.35;}const ax=side*shoulder,ay=62, midX=ex+(hx-ex)*.19,midY=ey+(hy-ey)*.19;
        limb(ax,ay,ex,ey,cloth,10,8,ink);limb(ex,ey,midX,midY,cloth,8,7,ink);
        const sleeves=kind==='sister'||kind==='father'||kind==='citymother';limb(midX,midY,hx,hy,sleeves?cloth:skin,7,4.5,ink);if(sleeves){limb(hx-(hx-ex)*.18,hy-(hy-ey)*.18,hx,hy,skin,4.5,4,shade);}
        hand(hx,hy,Math.atan2(hy-ey,hx-ex)-PI/2,.82,light,c.skin,run||opt.openHand);
      };
      arm(-1);arm(1);
      if(kind==='boy'&&!opt.noScarf){
        const red=hue(c.scarf,light), rd=hue(c.scarf,light,.54), hi=hue(c.scarf,light,1.24), flap=E.reduced?0:sin(T*2.8)*7;
        if(opt.wind||run||opt.back){path('M25 47 Q70 25 99 '+(40+flap)+' Q126 '+(56-flap*.5)+' 155 '+(28+flap)+' L161 '+(48+flap)+' Q132 80 91 '+(64+flap)+' Q63 50 30 69Z',red,rd,.7);line('M65 49 Q109 '+(71+flap)+' 153 '+(40+flap),rd,1.8);for(let i=0;i<4;i++)line('M155 '+(33+i*4+flap)+' l9 -3',hi,1);}
        path('M-26 45 Q-11 63 17 45 Q37 45 40 65 Q34 80 8 84 Q-18 76 -33 70Z',red,rd,1);
        path('M-31 64 Q-10 74 8 77 Q25 77 38 61 L37 76 Q8 96 -22 81Z',rd);line('M-18 57 Q0 72 23 55',hi,2);
        if(!opt.wind&&!opt.back)path('M19 70 Q26 99 22 138 L37 160 L33 69Z',red,rd,1);
      }
      if(kind==='sister'&&opt.back){} // the head's long hair covers the clothes below
      group(0,0,opt.close?1.05:grown?.91:1,()=>face(kind,light,faceOpt),headtilt);
      if(opt.bowl)plate(0,sit?205:141,45,light);
      if(opt.bread)bread(0,sit?155:119,14,light);
      if(opt.phone){group(opt.phone[0],opt.phone[1],.57,()=>phone(0,0,light,opt.ring),-.3);}
    }, opt.rotate||0);
  }
  function plate(x,y,r,light='warm',empty=true) {
    group(x,y,1,()=>{ellipse(7,8,r*1.12,r*.26,'rgba(0,0,0,.48)');ellipse(0,0,r,r*.29,hue('#696b66',light),hue('#171b22',light),1.1);ellipse(0,-2,r*.92,r*.22,grad(-r,0,r,2,[[0,hue('#e7c394',light)],[.16,hue('#6e7679',light)],[.51,hue('#343a40',light)],[.82,hue('#9c9e91',light)],[1,hue('#292d34',light)]]));ellipse(0,-2,r*.68,r*.14,hue('#42484a',light),hue('#a3a593',light),.7);line('M'+(-r*.95)+' 0 Q0 '+(r*.45)+' '+r*.95+' 0',hue('#cfbf9e',light),1.8);if(!empty)bread(0,-5,r*.38,light);});
  }
  function bread(x,y,r,light='warm'){
    group(x,y,1,()=>{ellipse(0,2,r,r*.44,hue('#9b6535',light));ellipse(0,0,r*.97,r*.40,hue('#e5b86b',light),hue('#7f5330',light),.5);const q=seed(43);for(let i=0;i<12;i++)ellipse((q()-.5)*r*1.6,(q()-.5)*r*.5,q()*2+.6,q()*.8+.3,hue('#97643a',light));});
  }
  function lamp(x,y,scale=1,on=true){
    group(x,y,scale,()=>{ellipse(0,8,28,6,'rgba(0,0,0,.65)');path('M-25 -2 Q0 7 25 -2 Q19 17 9 19 L-9 19 Q-19 16 -25 -2Z','#8c5429','#3b2522',1.2);ellipse(0,-2,24,7,'#4a291b','#c58c4b',1.1);if(on){const flick=E.reduced?0:sin(T*9)*2+sin(T*18)*.9;box(-165,-170,330,330,glow(0,-16,160,'rgba(255,165,57,.29)'));path('M0 -1 Q-11 -11 -3 -25 Q'+(2+flick)+' -40 '+(5+flick)+' -24 Q15 -9 0 -1Z','#ffb43e');path('M0 0 Q-4 -7 1 -20 Q8 -7 0 0Z','#ffedd0');} });
  }
  function windowFrame(x=140,y=44,w=142,h=125,day=false){
    box(x-9,y-9,w+18,h+18,day?'#d6b88b':'#7a5238');box(x,y,w,h,day?'#8eb9d1':'#1b3356');path('M'+x+' '+(y+h*.76)+' Q'+(x+w*.23)+' '+(y+h*.48)+' '+(x+w*.48)+' '+(y+h*.69)+' L'+(x+w*.58)+' '+(y+h*.44)+' L'+(x+w*.63)+' '+(y+h*.44)+' L'+(x+w*.65)+' '+(y+h*.7)+' Q'+(x+w*.77)+' '+(y+h*.54)+' '+(x+w)+' '+(y+h*.8)+' L'+(x+w)+' '+(y+h)+' L'+x+' '+(y+h)+'Z',day?'#577872':'#101c31');
    if(day){for(let i=1;i<4;i++)box(x+w*i/4-2,y,4,h,'#425164');for(let i=1;i<3;i++)box(x,y+h*i/3,w,3,'#425164');}
    box(x-11,y+h+2,w+22,7,day?'#b68d65':'#57392f');
  }
  function pot(x,y,s=1,light='warm'){group(x,y,s,()=>{ellipse(0,1,42,10,hue('#2d292f',light));path('M-12 -76 L12 -76 Q7 -63 21 -56 Q46 -40 38 -11 Q31 5 0 7 Q-31 5 -39 -11 Q-46 -40 -20 -56 Q-7 -65 -12 -76Z',hue('#846147',light),hue('#4d3832',light),1.4);path('M-12 -76 Q-4 -61 -23 -45 Q-35 -25 -22 -4 Q-40 -9 -39 -28 Q-37 -48 -19 -58Z',hue('#bd905b',light));ellipse(0,-76,15,5,hue('#42332b',light),hue('#b18a60',light),1.2);line('M-26 -41 Q0 -31 28 -40',hue('#634835',light),1.4);});}
  function home(mode='warm'){
    const on=mode==='warm';box(0,0,W,H,on?'#39343a':'#202b3d');box(0,0,120,H,on?'#33252b':'#101c2f');path('M0 0 L1024 0 L1024 85 L0 26Z',on?'#2a262e':'#121e31');box(0,440,W,136,on?'#65503b':'#263344');path('M0 440 L1024 440 L1024 576 L656 576Z',on?'#3e3536':'#172535');path('M0 441 L432 441 L1024 576 L0 576Z',on?'#75543a':'#2a3a4e');line('M0 440 L1024 440',on?'#292831':'#111d30',2);
    if(on)path('M95 440 L95 270 L437 440Z',grad(85,430,430,445,[[0,'#da8f3b'],[.48,'#a26c3b'],[1,'#6c4939']]));
    box(42,0,39,442,on?'#715034':'#23364b');box(70,0,8,441,on?'#33272d':'#131d30');for(let i=0;i<8;i++)line('M'+(44+sin(i)*9)+' '+(20+i*54)+' l19 5',on?'#4c3429':'#142537',1.3);
    windowFrame(145,22,142,132,false);
    if(on){box(0,0,W,H,glow(85,435,520,'rgba(255,162,60,.16)'));}
    pot(921,446,1.2,on?'warm':'night');
    if(on)lamp(102,438,1.05);
    const q=seed(8);for(let i=0;i<30;i++){const x=q()*W,y=462+q()*105;line('M'+x+' '+y+' l'+(5+q()*22)+' '+(q()*3-1),on?'rgba(43,29,29,.25)':'rgba(8,15,26,.25)',.8);}
  }
  function house(x,y,s,light='night',flip=1) {
    group(x,y,s,()=>{const wall=hue('#b4a08b',light),sh=hue('#726d68',light);poly([[-94,-84],[64,-84],[64,12],[-94,12]],wall);poly([[64,-84],[118,-55],[118,12],[64,12]],sh);poly([[-113,-83],[-25,-151],[84,-82]],hue('#63584e',light),hue('#312e36',light),1);poly([[-25,-151],[38,-153],[142,-55],[84,-82]],hue('#7c6953',light),hue('#302a2c',light),1);
      for(let i=0;i<7;i++){const k=i/7;line('M'+(-25+(84+25)*k)+' '+(-151+69*k)+' L'+(38+(142-38)*k)+' '+(-153+98*k),hue('#3d3c39',light),2);}box(-56,-57,31,69,hue('#34333a',light));box(20,-54,23,27,hue('#3b424c',light));line('M20 -40 L43 -40 M32 -54 L32 -27',hue('#797060',light),1.1);},0,flip);
  }
  function tree(x,y,s,light='night'){
    group(x,y,s,()=>{const dark=hue('#243933',light),leaf=hue('#386044',light),leaf2=hue('#52734b',light);path('M-35 18 Q-12 -56 -21 -128 L-62 -210 L-47 -219 L-5 -142 L18 -215 L38 -213 L13 -122 L11 18Z',hue('#4b4034',light));path('M-8 12 Q3 -80 1 -132 L-13 -185 L-19 -179 L-7 -100 L-23 19Z',dark);const q=seed(11);for(let i=0;i<25;i++){const a=q()*6.28,r=q()*110;const cx=cos(a)*r+sin(T*.7+i)*1.8,cy=-205+sin(a)*r*.57;path('M'+(cx-48)+' '+cy+' q2 -25 23 -23 q15 -22 34 -10 q29 -4 31 18 q15 15 -5 29 q-18 20 -42 4 q-25 12 -41 -18Z',i%4===0?leaf2:i%3?dark:leaf);} });
  }
  function rock(x,y,s,light='night'){group(x,y,s,()=>{poly([[-54,10],[-48,-8],[-17,-34],[28,-32],[52,-6],[65,12]],hue('#424d53',light));poly([[-48,-8],[-17,-34],[28,-32],[9,-12],[-19,8]],hue('#8a9293',light));poly([[9,-12],[28,-32],[52,-6],[65,12],[-19,12]],hue('#424850',light));line('M-17 -34 L9 -12 L-19 8',hue('#b0b8ab',light),1.1);});}
  function village(opts={}){
    const dawn=opts.dawn, fog=opts.fog, stars=opts.stars!==false, mode=fog?'fog':'night';
    box(0,0,W,H,grad(0,0,0,H,[[0,dawn?'#34455c':fog?'#1e3859':'#101f43'],[.60,dawn?'#7993a3':fog?'#55708c':'#315c89'],[1,'#202c42']]));
    const q=seed(74);
    if(stars&&!fog)for(let i=0;i<142;i++){const x=q()*W,y=q()*330;const radius=(q()**3)*1.8+.45;fade(.32+.55*q()+.12*sin(T*2+i),()=>ellipse(x,y,radius,radius,'#e5eaf6'));}
    if(stars&&!fog){const cluster=seed(37);fade(.22,()=>{for(let i=0;i<425;i++){const x=180+cluster()*690,y=345-(x-180)*.39+(cluster()-.5)*45;const r=.2+cluster()*.7;ellipse(x,y,r,r,'#cad8f9');}});}
    path('M0 306 Q93 258 202 289 Q278 245 367 282 Q427 246 501 260 Q580 187 666 211 Q745 239 803 207 Q924 214 1024 265 L1024 576 L0 576Z',fog?'#3e5873':'#24456b');
    path('M0 348 Q122 308 202 318 Q335 270 454 305 Q525 265 579 270 Q640 231 735 269 Q842 250 1024 310 L1024 576 L0 576Z',fog?'#31485e':'#1a3558');
    path('M0 373 Q150 318 260 340 Q350 331 435 341 Q582 299 649 303 Q767 315 861 298 Q984 319 1024 358 L1024 576 L0 576Z',fog?'#293e50':'#182d44');
    // Standing stone is planted in the geography, not a decorative UI symbol.
    path('M655 306 L658 243 Q667 222 674 246 L676 305Z',fog?'#34495c':'#101f36');path('M659 245 L662 240 L662 300 L657 305Z',fog?'#5d7485':'#486481');
    path('M0 407 Q116 376 242 409 Q354 381 482 406 Q627 361 755 395 Q877 367 1024 405 L1024 576 L0 576Z',fog?'#303e46':'#203d3e');
    path('M456 399 Q514 386 568 396 Q536 419 557 442 Q601 480 775 576 L160 576 Q338 461 451 431 Q488 406 456 399Z',fog?'#6b7780':'#53666a');
    path('M464 405 Q503 398 535 400 Q503 428 535 457 Q588 514 704 576 L223 576 Q372 473 462 440 Q491 423 464 405Z',fog?'#7b8585':'#637270');
    house(120,448,.83,mode);house(834,468,1.31,mode,-1);house(293,410,.41,mode);house(745,396,.45,mode,-1);
    tree(35,430,1.5,mode);tree(967,403,.8,mode);
    for(const [x,y,s] of [[55,535,1],[160,497,.75],[238,566,1.4],[889,532,.85],[1003,554,1.24],[770,490,.5]])rock(x,y,s,mode);
    for(let i=0;i<56;i++){const x=q()*W,y=438+q()*130;if(x>275&&x<735)continue;const h=8+q()*22;path('M'+x+' '+y+' q-3 -'+h/2+' -9 -'+h+' q10 3 13 '+h+' q6 -'+h+' 12 -'+h+' l-8 '+h+'Z',i%3?'#253e36':'#4b5c47');}
    if(fog){fade(.65,()=>{for(let i=0;i<5;i++){const y=325+i*33+sin(T*.35+i)*9;box(0,y,W,90,grad(0,y,0,y+90,[[0,'rgba(130,157,177,0)'],[.5,'rgba(130,157,177,.25)'],[1,'rgba(130,157,177,0)']]));}});}
  }
  function kitchen(night=false){
    box(0,0,W,H,night?'#27344b':'#89929a');box(0,0,W,440,night?'#273249':'#b6b8b5');box(0,440,W,136,night?'#203047':'#b8a593');
    if(!night)path('M0 0 L0 576 L580 576 L260 0Z','#f6d8b0');
    windowFrame(112,48,278,194,true);if(night)box(105,39,294,218,'rgba(3,10,28,.66)');
    for(let i=0;i<2;i++){box(612,110+i*83,338,12,night?'#182538':'#705d4c');for(let j=0;j<4;j++){const x=635+j*65;box(x,76+i*83,36,34,night?'#465568':'#d7d3be');box(x-3,73+i*83,42,5,night?'#67758a':'#96998e');}}
    box(530,285,494,145,night?'#1c293c':'#7a878c');box(520,277,504,14,night?'#4d5c6c':'#c8bea8');for(let i=0;i<5;i++)line('M'+(540+i*101)+' 303 L'+(540+i*101)+' 428',night?'#0f1c30':'#495964',1.8);
    box(700,250,117,24,night?'#36465a':'#6a6e6d');for(let i=0;i<2;i++)ellipse(728+i*56,256,17,7,night?'#111b2b':'#3d4143');pot(770,249,.42,night?'night':'day');
  }
  function table(x,y,s=1,night=false){group(x,y,s,()=>{const c=night?'#462f35':'#aa7149';path('M-160 0 L160 0 L182 39 L-184 39Z',c,night?'#252938':'#6c473a',1.5);box(-176,39,350,17,night?'#332a34':'#865637');box(-157,56,13,150,night?'#342a32':'#805538');box(143,56,13,150,night?'#2b242d':'#68452f');line('M-138 13 L147 13 M-121 26 L162 26',night?'#654047':'#bc8d5c',1.3);});}
  function chair(x,y,s=1,night=false){group(x,y,s,()=>{const c=night?'#432e36':'#865938';box(-32,-122,10,145,c);box(28,-122,10,145,c);box(-31,-118,66,9,c);for(let i=0;i<3;i++)box(-25,-98+i*22,55,6,c);path('M-41 5 L40 5 L50 28 L-50 28Z',c);box(-40,28,8,75,c);box(35,28,8,75,c);});}
  function phone(x,y,light='day',ring=false){group(x,y,1,()=>{path('M-23 -39 Q-22 -44 -17 -44 L17 -44 Q23 -43 23 -37 L23 38 Q23 43 16 43 L-17 43 Q-23 43 -23 36Z','#141923','#515460',1.4);box(-19,-35,38,68,ring?'#090d19':'#344a61');if(ring){ellipse(0,-2,13,13,null,'#ff4542',2.2);box(-38,-40,76,76,glow(0,-2,37,'rgba(255,39,36,.27)'));}else line('M-13 -20 L13 -20 M-13 -11 L5 -11',hue('#8da4af',light),1.8);ellipse(0,38,4,1.5,'#80828b');});}
  function machine(x,y,s,opt={}) {
    const light=opt.light||'night', white=hue('#e3e1d6',light), shade=hue('#b7bec1',light), dark=hue('#737f88',light), red='#ff3837';
    const stride=opt.walk&&!E.reduced?sin(T*4.5):0;
    group(x,y,s,()=>{
      if(opt.flip)g.scale(-1,1);
      const sit=opt.kneel;
      if(sit){
        path('M-26 158 Q-49 184 -75 218 L-98 236 Q-111 248 -83 250 L-26 244 Q-8 237 8 206 L44 180 L22 151Z',shade,dark,1.3);
        path('M4 155 Q37 169 47 196 L58 237 Q65 249 43 251 L-7 251 Q-20 244 -13 235 L18 226 L9 191Z',white,dark,1.2);
      }else{
        for(const side of [-1,1]){const dx=side*stride*15;limb(side*14,149,side*19+dx,222,white,13,9,dark);limb(side*19+dx,222,side*19+dx*1.5,306,shade,9,5,dark);path('M'+(side*19+dx*1.5-6)+' 303 Q'+(side*19+dx*1.5+8)+' 299 '+(side*19+dx*1.5+15)+' 316 L'+(side*19+dx*1.5-9)+' 318Z',white,dark,.6);}
      }
      path('M-13 28 Q-31 35 -34 60 Q-38 107 -24 153 Q0 168 25 153 Q37 113 33 63 Q30 36 13 28Z',white,dark,1.3);path('M15 31 Q34 43 33 77 L28 143 Q13 163 0 157 Q18 119 17 64Z',shade);
      const arm=(side,points)=>{const [ex,ey,hx,hy]=points||[side*45,112,side*39,187];limb(side*28,55,ex,ey,white,9,6,dark);limb(ex,ey,hx,hy,shade,6,4,dark);
        group(hx,hy,.8,()=>{path('M-5 -7 L5 -7 L8 11 Q0 20 -7 12Z',white,dark,.6);for(let j=0;j<4;j++)line('M'+(-5+j*3)+' 6 L'+(-4+j*3)+' 17',dark,.7);},Math.atan2(hy-ey,hx-ex)-PI/2);};
      arm(-1,opt.left);arm(1,opt.right);
      if(opt.sack){path('M37 199 Q30 210 27 246 Q23 269 57 279 Q89 278 86 253 Q79 220 66 199Z',hue('#baa17e',light),hue('#756453',light),1.4);line('M42 201 L67 199 M41 206 Q30 237 39 267',hue('#7e674e',light),1.5);}
      group(0,0,1,()=>{
        path('M-25 -32 Q-21 -48 0 -49 Q22 -48 27 -28 L25 15 Q20 36 0 39 Q-20 35 -24 15Z',white,dark,1.2);
        path('M10 -46 Q26 -38 28 -22 L25 17 Q19 33 3 39 L6 20 Q20 -6 10 -46Z',shade);
        if(!opt.back){ellipse(0,-6,19,26,'#090d15','#2c3441',1.4,opt.tilt||0);const glowPower=.18+(speaker==='machine'?A*.43:0);box(-40,-46,80,80,glow(0,-5,38,'rgba(255,47,44,'+glowPower+')'));ellipse(0,-5,12.8,12.8,null,red,2.2+(speaker==='machine'?A*1.3:0));ellipse(0,-5,13.8,13.8,null,'rgba(255,90,75,.24)',5);}
        else line('M-10 -38 Q0 -44 10 -37',shade,1);
      },opt.tilt||0);
    },opt.rotate||0);
  }
  function ring(x,y,r,lit=true){
    if(lit){const pulse=.75+.15*sin(T*2.5)+(speaker==='machine'?A*.1:0);
      fade(pulse,()=>{g.save();g.shadowColor='#ff2425';g.shadowBlur=20;ellipse(x,y,r,r,null,'#df161d',12);g.restore();ellipse(x,y,r,r,null,'#ff4c44',5);ellipse(x,y,r-.7,r-.7,null,'#ffc0a0',1.5);});
    }else ellipse(x,y,r,r,null,'#5f6571',8);
  }
  function stage(lit){
    box(0,0,W,H,grad(0,0,0,H,[[0,'#070e23'],[1,'#151d33']]));
    path('M0 430 Q512 604 1024 428 L1024 576 L0 576Z','#24344e');ellipse(512,455,304,78,'#31405a','#121b30',2);ellipse(512,441,274,57,lit?'#231823':'#79818b');
    ring(512,221,193,lit);
    if(lit){ellipse(512,449,230,15,'rgba(226,30,35,.67)');box(0,0,W,H,glow(512,235,430,'rgba(213,21,33,.07)'));}
    else {path('M470 0 L548 0 L676 445 L353 445Z',grad(0,0,0,450,[[0,'rgba(212,225,255,.5)'],[1,'rgba(207,220,245,.33)']]));ellipse(512,445,156,25,'rgba(223,234,244,.73)');}
    const q=seed(38);for(let i=0;i<36;i++){const x=i*30+q()*12,y=526+q()*25;ellipse(x,y,11+q()*7,15+q()*6,'#070b17');path('M'+(x-22)+' 576 Q'+(x-25)+' '+(y+13)+' '+x+' '+(y+12)+' Q'+(x+28)+' '+(y+13)+' '+(x+27)+' 576Z','#070b17');}
  }
  function crowdFood(close=false){
    box(0,0,W,H,grad(0,0,0,H,[[0,'#314964'],[1,'#1f2b3e']]));poly([[0,24],[1024,240],[1024,576],[0,576]],'#36445b');poly([[0,45],[1024,245],[1024,258],[0,65]],'#26354d');path('M0 450 L1024 503 L1024 576 L0 576Z','#404c56');path('M0 481 L1024 505 L1024 576 L0 576Z','#53616a');
    const wx=close?90:123,wy=close?140:185,ww=close?250:125,wh=close?263:155;
    box(wx-12,wy-12,ww+24,wh+25,'#171f31');box(wx,wy,ww,wh,grad(wx,wy,wx+ww,wy+wh,[[0,'#f8c15d'],[1,'#ad6a38']]));
    box(wx-15,wy+wh,ww+30,13,'#928275');path('M'+wx+' '+(wy+wh)+' L'+(wx+ww)+' '+(wy+wh)+' L'+(wx+ww+200)+' 576 L0 576Z',grad(wx,wy+wh,wx+ww+130,576,[[0,'rgba(250,165,55,.47)'],[1,'rgba(250,165,55,0)']]));
    ring(wx+ww/2,wy-54,close?23:16,true);
    if(!close){const q=seed(51);for(let i=11;i>=0;i--){const x=262+i*54,y=315+i*5,s=.59-i*.031;actor(['father','mother','oldman','citymother','host'][i%5],x,y,s,{light:i<2?'warm':'fog',expr:'tired',bowl:true,pose:'stand',look:-.7,flip:i%2, silent:true});}}
  }
  function car(x,y,s=1) {
    group(x,y,s,()=>{ellipse(0,26,100,14,'rgba(35,40,44,.31)');ellipse(-62,21,13,17,'#252a32');ellipse(62,21,13,17,'#252a32');path('M-94 -1 L-76 -20 L-48 -59 Q0 -71 43 -58 L69 -25 L94 -8 L96 20 Q0 34 -96 20Z','#d9dacf','#606b75',1.7);path('M-49 -53 Q0 -65 41 -53 L61 -23 L-65 -23Z','#4d6479','#afb6b7',1.1);line('M-2 -59 L-1 -23', '#6e8290',1.5);
      // Empty seats are visible through clear glass, not a silhouette of a driver.
      path('M-48 -25 L-46 -41 Q-32 -47 -22 -41 L-21 -25Z M21 -25 L22 -40 Q35 -44 41 -39 L43 -25Z','#7c8791','#4d606e',.8);ellipse(-34,-29,11,7,null,'#263b4c',1.8);
      path('M-86 -3 L-55 2 L-52 10 L-88 9Z M86 -3 L55 2 L52 10 L88 9Z','#f5f2cd','#a59b8a',1);path('M-22 14 L22 14 L25 22 L-25 22Z','#71797e');ellipse(0,-6,6,3,'#b0b2ac');});
  }
  function city(){
    box(0,0,W,H,grad(0,0,0,H,[[0,'#7db1d3'],[.64,'#b9d0cf'],[1,'#eccdb0']]));poly([[0,445],[490,268],[541,268],[1024,439],[1024,576],[0,576]],'#958d86');
    poly([[0,506],[497,273],[522,273],[1024,505],[1024,576],[0,576]],'#a7a6a2');
    const q=seed(16);
    for(const side of [-1,1]) for(let i=7;i>=0;i--){const k=(i/8), x=side<0?i*59:W-i*59;const y=52+k*195, width=175*(1-k)+22, bottom=493-k*206;const c=['#bc816d','#e5c49d','#c6bc9e','#c2a8a1','#d6ba90'][i%5];group(x,y,1,()=>{if(side>0)g.scale(-1,1);poly([[0,0],[width,26],[width,bottom-y-32],[0,bottom-y]],c,'#866f62',1);poly([[width,26],[width+41*(1-k),8],[width+41*(1-k),bottom-y-67],[width,bottom-y-32]],'#8e8c81');for(let row=0;row<3;row++)for(let col=0;col<2;col++){const wx=12+col*width*.42,wy=35+row*(bottom-y-66)/3;box(wx,wy,width*.26,max(6,(bottom-y)*.12),'#516476');box(wx-3,wy-3,width*.26+6,3,'#f1d9b8');line('M'+(wx+width*.13)+' '+wy+' l0 '+max(6,(bottom-y)*.12),'#a9b9bb',.8);}
      if(i<4){box(13,bottom-y-64,width*.6,59,'#604b47');path('M0 '+(bottom-y-65)+' L'+width*.75+' '+(bottom-y-65)+' L'+(width*.86)+' '+(bottom-y-43)+' L-10 '+(bottom-y-42)+'Z',i%2?'#657d77':'#b98059');} });
    }
    for(let i=0;i<5;i++){const x=i*240;line('M'+x+' 0 Q512 '+(110+i*7)+' '+(1024-x*.3)+' 43','rgba(54,72,82,.57)',1.2);}
    tree(50,264,1.2,'day');tree(1000,275,.97,'day');
    for(let i=0;i<7;i++){let x=[125,238,316,380,650,759,912][i],y=[386,341,302,385,299,357,388][i],s=[.48,.33,.29,.51,.23,.38,.49][i];x+=sin(T*.5+i)*7;actor(['host','citymother','cityson','father','mother','citymother','father'][i],x,y,s,{light:'day',pose:'walk',look:-.5,tilt:.19,phone:[-47,110],left:[-46,91,-38,110],right:[38,102,36,161],silent:true});}
    const z=.55+.28*clamp(T/14);car(516+(1-z)*24,385+T*4.1,z);
  }
  const scenes = {
    plates(){home();for(let i=0;i<4;i++)plate(254+i*157,515,66,'warm');actor('boy',724,238,1.15,{pose:'sit',expr:'tired',light:'warm',tilt:.22,left:[-62,130,-61,219],right:[43,126,27,217],silent:true});},
    'plate-close'(){home();box(0,400,W,176,'#725039');plate(510,472,304,'warm');box(0,0,W,H,glow(75,332,590,'rgba(255,153,48,.13)'));},
    supper(){home();actor('father',284,258,1.02,{pose:'sit',expr:'tired',light:'warm',silent:true});actor('mother',477,280,.94,{pose:'sit',expr:'tired',light:'warm',silent:true});actor('boy',823,280,.96,{pose:'sit',expr:'tired',light:'warm',tilt:.13,silent:true});for(let i=0;i<4;i++)plate([278,482,654,830][i],520,62,'warm');},
    street(){city();},
    breakfast(){kitchen();chair(233,399,.88);actor('cityson',251,251,.65,{light:'day',pose:'sit',look:.8,expr:'worried',left:[-37,101,-30,145],right:[36,101,52,146]});table(360,379,1.15);plate(275,382,33,'day');actor('citymother',630,150,1.24,{light:'day',look:.2,phone:[38,3],right:[51,47,41,7],left:[-39,103,-30,163]});},
    here(){kitchen();box(0,0,W,H,'#8d969e');path('M0 0 L0 576 L650 576 L120 0Z','#f9d8ae');chair(682,570,1.8);actor('cityson',665,225,3.45,{close:true,light:'day',look:-.8,expr:'worried'});},
    launch(){stage(false);actor('host',514,376,.27,{light:'day',right:[52,20,90,-8],left:[-42,98,-40,150],expr:'smile'});},
    wakes(){stage(true);actor('host',517,403,.30,{light:'red',back:true,silent:true});},
    everywhere(){kitchen(true);chair(241,399,.9,true);table(374,382,1.1,true);group(337,376,.8,()=>{g.scale(1,.43);phone(0,0,'night',true);});actor('cityson',539,210,.94,{light:'red',look:-.8,tilt:.22,expr:'worried',left:[-48,100,-62,159],right:[39,106,38,162],silent:true});box(200,250,340,250,glow(341,382,150,'rgba(255,27,33,.19)'));},
    turnoff(){box(0,0,W,H,'#080e23');ring(60,120,278,true);actor('host',671,225,3.42,{close:true,light:'stage',expr:'fear',look:-.6,rim:true});ellipse(763,152,3,10,'rgba(219,226,229,.64)',null,1,.17);},
    villain(){box(0,0,W,H,grad(0,0,1024,576,[[0,'#13141f'],[1,'#291a28']]));for(let i=0;i<8;i++){const x=530+i*70,y=450-(i%3)*32;ellipse(x,y-50,25,33,'#11131e','#343044',.5);path('M'+(x-53)+' 576 Q'+(x-49)+' '+(y-9)+' '+x+' '+y+' Q'+(x+54)+' '+(y-9)+' '+(x+54)+' 576Z','#12131f','#312c3a',.7);}actor('villain',381,255,3.60,{close:true,light:'red',look:.6,expr:'smile',reflect:true});box(0,0,W,H,glow(700,0,510,'rgba(224,34,34,.08)'));},
    hill(){village();rock(220,481,1.35);actor('boy',186,405,.40,{light:'night',back:true,pose:'sit',wind:true,silent:true});actor('sister',260,422,.36,{light:'night',back:true,pose:'sit',silent:true});},
    lookup(){village();box(0,310,W,266,grad(0,310,0,576,[[0,'rgba(8,22,40,0)'],[1,'rgba(7,16,28,.9)']]));actor('sister',362,306,2.75,{close:true,light:'night',expr:'smile',look:.5,tilt:-.08});actor('boy',675,244,3.05,{close:true,light:'night',expr:'smile',look:.4,tilt:-.10,wind:true});},
    queue(){crowdFood();machine(177,207,.37,{light:'warm'});},
    denied(){crowdFood(true);machine(213,189,.89,{light:'warm',right:[43,105,94,206]});actor('oldman',478,275,1.42,{light:'warm',expr:'tired',look:-.7,tilt:.20,left:[-44,104,-64,120],right:[39,110,-22,120]});plate(420,440,62,'warm');},
    ghost(){box(0,0,W,H,grad(0,0,W,H,[[0,'#27394f'],[1,'#151f30']]));actor('oldman',630,235,3.75,{close:true,light:'warm',expr:'cry',look:-.8,reflect:true,left:[-44,107,-21,103],right:[42,107,25,105]});plate(633,548,111,'warm');},
    onebread(){home();actor('father',266,288,.8,{pose:'sit',expr:'tired',light:'warm',silent:true});actor('mother',445,282,.8,{pose:'sit',light:'warm',left:[-47,120,-25,190],right:[50,90,94,173]});actor('sister',655,314,.72,{pose:'sit',light:'warm',look:-.8,left:[-44,111,-71,145],right:[40,108,9,153]});actor('boy',842,286,.83,{pose:'sit',light:'warm',expr:'tired',silent:true});for(let i=0;i<4;i++)plate([266,441,655,842][i],515,53,'warm');bread(553,481,38,'warm');},
    alreadyate(){home();actor('mother',653,205,2.88,{close:true,pose:'sit',light:'warm',expr:'smile',look:-.7,tilt:.12,left:[-46,100,-31,137],right:[43,108,21,139]});plate(656,536,128,'warm');},
    when(){home();actor('sister',411,213,3.40,{close:true,light:'warm',expr:'worried',look:.9,tilt:-.09,left:[-39,104,-15,112],right:[35,104,15,114],bread:true});},
    redstar(){village({stars:false});const q=seed(91);for(let i=0;i<20;i++)ellipse(q()*W,q()*210,.65,.65,'#cbd8ec');house(841,486,1.53,'night',-1);const r=3.9+sin(T*2)*.8;box(512,75,200,200,glow(607,135,49,'rgba(234,39,48,.31)'));ellipse(607,135,r,r,'#ff5751');actor('boy',868,285,.38,{light:'night',back:true,pose:'sit',silent:true});actor('sister',813,293,.32,{light:'night',back:true,pose:'sit',left:[-43,47,-95,-12],silent:true});},
    closer(){village({stars:false});box(0,0,W,H,glow(1024,0,750,'rgba(204,43,40,.16)'));actor('boy',682,218,3.10,{close:true,light:'night',look:.7,expr:'fear',rim:true,wind:true});actor('sister',378,292,2.65,{close:true,light:'night',expr:'fear',look:.85,rim:true,right:[43,78,77,86],left:[-36,100,-23,124]});},
    door(){home('night');box(59,-5,258,460,'#13243d','#101622');box(83,20,208,418,grad(80,0,300,438,[[0,'#516f96'],[1,'#253b56']]));path('M57 0 L83 19 L83 438 L57 456Z','#121c2a');path('M317 0 L291 19 L291 438 L317 457Z','#0d1725');path('M83 438 L292 438 L535 576 L0 576Z','#34486a');machine(226,77,1.20,{light:'stage',tilt:.25,rotate:.08,sack:true,right:[48,104,55,189]});actor('father',672,180,1.18,{light:'night',back:true,silent:true});box(0,0,W,H,glow(230,108,300,'rgba(235,29,41,.16)'));},
    kneels(){home('night');machine(376,206,1.42,{light:'stage',kneel:true,tilt:-.10,right:[47,111,65,151]});actor('boy',633,193,1.18,{light:'red',look:-.8,expr:'worried',tilt:.04});box(0,0,W,H,glow(374,171,260,'rgba(213,24,44,.12)'));},
    honest(){home('night');box(0,0,W,H,glow(124,410,570,'rgba(241,38,29,.23)'));actor('boy',692,235,3.85,{close:true,light:'red',look:-.7,expr:'shock',reflect:true,rim:true});},
    fog(){village({fog:true});box(337,180,340,340,glow(498,333,172,'rgba(255,33,47,.21)'));machine(500,258,.61,{light:'fog',back:true,walk:true,right:[45,96,77,155]});actor('sister',591,340,.53,{light:'fog',pose:'walk',look:-.8,expr:'worried',tilt:.10,left:[-42,89,-58,40],silent:false});line('M547 352 Q558 366 570 362','#b4b6c2',4);},
    runs(){village({fog:true});const b=E.reduced?0:sin(T*12);actor('boy',512,164,1.40+clamp(T/7)*.12,{light:'fog',pose:'run',expr:'scream',mouth:'scream',tear:true,wind:true,rim:true,rotate:-.08+b*.045,left:[-66,61,-107,43],right:[53,83,48,133],openHand:true});for(let i=0;i<9;i++){const y=310+i*34,x=(i%2?680:250)+(sin(i*9)*3);line('M'+x+' '+y+' l'+(i%2?50:-50)+' 28','rgba(159,181,197,.27)',1.6);}},
    alone(){village({fog:true,dawn:true});for(let i=0;i<9;i++){const k=i/9,y=424+k*k*140,x=520+(k*k)*30;ellipse(x-13+(i%2)*8,y,3+k*5,1.2+k*2,'#33444e');ellipse(x+18+(i%2)*8,y+3,2+k*2,1+k*1.2,'#33444e');}actor('boy',509,419,.42,{light:'fog',pose:'kneel',back:true,noScarf:true,tilt:.25,silent:true});path('M529 510 Q561 493 592 513 Q614 522 640 512 L635 525 Q601 544 577 526 Q551 513 529 530Z','#71333e','#391a28',1);},
    promise(){home();actor('boy',532,238,3.94,{close:true,light:'warm',expr:'determined',look:0});}
  };
  function render(ctx,name,time,opts){
    g=ctx;T=opts.reduced?0:time;E=opts;A=opts.loudness||0;speaker=opts.speaker;stamp=0;
    if(!scenes[name])throw new Error('No code scene for '+name);
    g.save();g.setTransform(ctx.canvas.width/W,0,0,ctx.canvas.height/H,0,0);box(0,0,W,H,'#101723');scenes[name]();
    box(0,0,W,H,glow(W*.5,H*.47,700,'rgba(4,7,15,0)','rgba(4,7,15,.47)'));
    if(opts.red>.01){fade(opts.red*.14,()=>box(0,0,W,H,'#8e1724'));}
    g.restore();
  }
  return {render,names:Object.keys(scenes)};
})();
