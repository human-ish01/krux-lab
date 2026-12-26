// Vector rig compiled from the project's pre-existing studio/draw/draw.py.
// These are path instructions, not image assets. The renderer selects an
// eyelid pose and mouth pose on every frame using the original voice envelope.
const BoyRig=(()=>{
  const cache=new Map();
  function svgPath(d){if(!cache.has(d))cache.set(d,new Path2D(d));return cache.get(d);}
  function transform(g,value) {
    for(const t of (value||'').matchAll(/(translate|rotate|scale)\(([^)]+)\)/g)){
      const v=t[2].trim().split(/[ ,]+/).map(Number);
      if(t[1]==='translate')g.translate(v[0],v[1]||0);
      else if(t[1]==='scale')g.scale(v[0],v[1]??v[0]);
      else if(t[1]==='rotate'){g.translate(v[1]||0,v[2]||0);g.rotate(v[0]*Math.PI/180);g.translate(-(v[1]||0),-(v[2]||0));}
    }
  }
  function draw(g,nodes,clips){
    for(const n of nodes){const [tag,a,children]=n;g.save();transform(g,a.transform);if(a.opacity)g.globalAlpha*=+a.opacity;
      if(a.clip){const cl=clips[a.clip];if(cl)g.clip(svgPath(cl));}
      if(tag==='g') draw(g,children,clips);
      else{let p;if(tag==='path')p=svgPath(a.d);else if(tag==='circle'){p=new Path2D();p.arc(+a.cx,+a.cy,+a.r,0,Math.PI*2);}
        else if(tag==='ellipse'){p=new Path2D();p.ellipse(+a.cx,+a.cy,+a.rx,+a.ry,0,0,Math.PI*2);}
        if(p){if(a.fill&&a.fill!=='none'){g.fillStyle=a.fill;g.fill(p);}if(a.stroke&&a.stroke!=='none'){g.strokeStyle=a.stroke;g.lineWidth=+(a['stroke-width']||1);g.lineCap='round';g.lineJoin='round';g.stroke(p);}}}
      g.restore();}
  }
  function paint(g,light,expr,voice,t,options={}){
    const lighting=light==='red'?'red':light==='night'||light==='fog'?'night':'warm';
    const mood=['cry','shock','fear','worried','smile','scream'].includes(expr)?'soft':'hard';
    const blink=options.reduced?0:Math.max(0,1-Math.abs(((t+.67)%4.4)-4.2)/.105);
    const lid=blink>.72?'closed':blink>.23?'half':'open';
    const mouth=expr==='scream'?'scream':voice>.19?'open':'shut';
    const rig=PACK.codeBoy[lighting+'-'+mood+'-'+lid+'-'+mouth];
    if(!rig)throw new Error('Missing boy vector pose');
    g.save();g.scale(.128,.128);g.translate(-500,-485);
    if(options.headOnly){g.beginPath();g.rect(-60,-190,1200,1008);g.clip();}
    draw(g,rig.nodes,rig.clips);
    if(options.reflect){for(const x of [381,626]){g.strokeStyle='#ff443e';g.lineWidth=4;g.beginPath();g.arc(x+10,488,8,0,Math.PI*2);g.stroke();}}
    if(options.tear){const dy=518+(options.reduced?14:((t*28)%125));g.strokeStyle='rgba(190,218,242,.8)';g.lineWidth=4;g.beginPath();g.moveTo(357,518);g.quadraticCurveTo(347,dy,350,dy+9);g.stroke();}
    g.restore();
  }
  return {paint};
})();
