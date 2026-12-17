// Match the stacked composition in site.css, including short landscape phones.
export const stackedLayout='(max-width:559px),(max-width:780px) and (min-height:561px),(max-aspect-ratio:4/5)';

// Generate a continuous mountain silhouette at each distance, then mirror it in the water.
export function horizon(){
  const c=document.querySelector('#stars'),ctx=c.getContext('2d');
  const d=Math.min(1.6,devicePixelRatio);
  const w=c.width=Math.round(innerWidth*d),h=c.height=Math.round(innerHeight*d);
  const narrow=matchMedia(stackedLayout).matches;
  const cx=w*(narrow?.5:.723),water=Math.floor(h*(narrow?.671:.749));
  let seed=89;
  const rand=()=> (seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296;
  const sky=ctx.createLinearGradient(0,0,0,water);
  ['#020510','#06122b','#113873','#4178bf','#b2d9ff'].forEach((color,i)=>sky.addColorStop([0,.34,.68,.87,1][i],color));
  ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);
  function glow(x,y,r,color){
    const g=ctx.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color);g.addColorStop(1,'#78bcff00');
    ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r);
  }
  glow(cx,water*.88,h*.57,'#83baffaa');
  for(let i=0;i<w*h/730;i++){
    const x=rand()*w,y=rand()*water,r=(rand()**7*1.3+.25)*d;
    ctx.fillStyle='rgba(215,235,255,'+(.1+rand()*.64)+')';
    ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();
    if(i%440===0){
      glow(x,y,13*d,'#c4ecff99');
      ctx.fillStyle='#dbf3ff9a';ctx.fillRect(x-6*d,y,12*d,.8*d);ctx.fillRect(x,y-6*d,.8*d,12*d);
    }
  }
  for(let j=0;j<7;j++){
    const field=Array.from({length:14},(_,k)=>Float32Array.from({length:2**k+2},()=>rand()-.5));
    ctx.beginPath();ctx.moveTo(0,water);
    for(let x=0;x<=w;x++){
      let n=0;
      for(let k=1;k<14;k++){
        const a=field[k],p=x/w*2**k,i=Math.floor(p);
        n+=(a[i]+(a[i+1]-a[i])*(p-i))*Math.pow(.61,k);
      }
      const dist=Math.abs(x-cx)/w;
      const slope=(.085+.42*dist+.32*n)*Math.pow(1-j/8,1.1);
      const y=water-h*Math.max(0,slope)*Math.min(1,.18+dist*2.7);
      ctx.lineTo(x,y);
    }
    ctx.lineTo(w,water);ctx.closePath();
    ctx.fillStyle=['#517dba','#355c99','#22477c','#173365','#102854','#091b38','#061126'][j];ctx.fill();
    glow(cx,water,h*.38,'#78b6ff40');
  }
  ctx.fillStyle='#060e20';ctx.fillRect(0,water,w,h-water);
  const source=document.createElement('canvas');
  source.width=w;source.height=water;
  source.getContext('2d').drawImage(c,0,0);
  for(let y=water;y<h;y++){
    const t=(y-water)/(h-water),offset=rand()*t*45*d;
    ctx.globalAlpha=(1-t)**2*.7;
    ctx.drawImage(source,0,Math.max(0,Math.floor(water-1-(y-water)*.83-rand()*10*d)),w,1,-offset,y,w+offset*2,1);
  }
  ctx.globalAlpha=1;
  for(let i=0;i<w*3;i++){
    const t=rand()**2,x=rand()*w,y=water+t*(h-water);
    ctx.fillStyle='rgba(146,205,255,'+rand()*(1-t)*.46+')';
    ctx.fillRect(x,y,(.8+rand()*19)*(t+.24)*d,rand()*1.3*d);
  }
  const shade=ctx.createLinearGradient(0,0,0,h);
  shade.addColorStop(0,'#00041220');shade.addColorStop(.48,'#01041400');shade.addColorStop(.76,'#02071355');shade.addColorStop(1,'#02040efc');
  ctx.fillStyle=shade;ctx.fillRect(0,0,w,h);
  const edge=ctx.createRadialGradient(cx,water,0,cx,water,Math.max(w*.52,h*.58));
  edge.addColorStop(0,'#01061500');edge.addColorStop(.32,'#01061433');edge.addColorStop(1,'#01040fdf');
  ctx.fillStyle=edge;ctx.fillRect(0,0,w,h);
}

// The landscape is rendered only at resize. This smaller transparent layer
// moves distant stars and reflections without redrawing seven ridgelines.
export function atmosphere(canvas){
  const c=canvas.getContext('2d');
  let w=0,h=0,cx,water,scale,particles,reflection,bloom;
  const wake=[];
  function resize(){
    wake.length=0;
    horizon();
    scale=Math.min(1.25,devicePixelRatio,1800/innerWidth);
    w=canvas.width=Math.round(innerWidth*scale);
    h=canvas.height=Math.round(innerHeight*scale);
    const narrow=matchMedia(stackedLayout).matches;
    cx=w*(narrow?.5:.723);water=h*(narrow?.671:.749);
    let state=481;
    const random=()=> (state=(Math.imul(1664525,state)+1013904223)>>>0)/4294967296;
    particles=Array.from({length:Math.min(190,w*.18|0)},()=>({
      x:random()*w,y:random()*water,size:random()**3,phase:random()*120
    }));
    reflection=Array.from({length:Math.min(500,w*.54|0)},()=>({
      offset:random()-.5,t:random()**1.6,phase:random()*80,length:random()
    }));
    bloom=c.createRadialGradient(cx,water,0,cx,water,h*.39);
    bloom.addColorStop(0,'#bde3ff8a');bloom.addColorStop(.44,'#478dff44');bloom.addColorStop(1,'#437fff00');
  }
  // A small cached alpha mask adds changing color behind the sculpture.
  const halo=document.createElement('canvas');
  halo.width=halo.height=128;
  const hctx=halo.getContext('2d');
  const haloMask=hctx.createRadialGradient(64,64,1,64,64,64);
  haloMask.addColorStop(0,'#ffffffff');haloMask.addColorStop(.46,'#ffffff8c');haloMask.addColorStop(1,'#ffffff00');
  resize();
  return {resize,render(time,energy,tint,flight,paused=false){
    const px=flight?flight.x*scale:cx,py=flight?flight.y*scale:water*.69;
    const hero=flight?.hero??1;
    const visible=flight?.opacity??1;
    const side=flight?.side*scale||h;
    const top=water+(h-water)*(1-hero);
    c.clearRect(0,0,w,h);
    c.globalAlpha=hero*(.28+energy*.3+.08*Math.sin(time*1.2));
    c.fillStyle=bloom;c.fillRect(0,0,w,h);
    const hue=tint.map(v=>Math.round(v*216+39)).join(',');
    const color='rgb('+hue+')';
    hctx.globalCompositeOperation='source-over';
    hctx.fillStyle=color;hctx.fillRect(0,0,128,128);
    hctx.globalCompositeOperation='destination-in';
    hctx.fillStyle=haloMask;hctx.fillRect(0,0,128,128);
    const radius=Math.min(side*.78,w*.75,h*.57);
    c.globalAlpha=visible*(.18+energy*.09-.08*hero);
    c.drawImage(halo,px-radius,py-radius,radius*2,radius*2);
    c.globalAlpha=.065;
    c.drawImage(halo,w-px-radius,h-py-radius,radius*2,radius*2);
    ribbon(c,px,py,side,w,h,time,hue,visible,energy,scale);
    if(paused)wake.length=0;
    else if(flight){
      const last=wake.at(-1);
      const travelled=last?Math.hypot(last.x-px,last.y-py)/w:0;
      if(!last||time-last.time>.015||travelled>.006){
        wake.push({x:px,y:py,time,speed:Math.min(1,travelled*42),rgb:hue,opacity:visible});
      }
      while(wake.length>60 || wake[0].time<time-.92)wake.shift();
      comet(c,wake,time,scale,energy);
    }
    c.fillStyle=color;
    for(const p of particles){
      const x=p.x+12*Math.sin(time*.32+p.phase),y=p.y*top/water+8*Math.cos(time*.45+p.phase);
      c.globalAlpha=(.12+.52*Math.pow(.5+.5*Math.sin(time*(.95+p.size)+p.phase),3))*(1-y/top);
      const a=(.62+1.25*p.size)*scale;
      c.fillRect(x-a/2,y-a/2,a,a);
      if(p.size>.71){
        c.fillRect(x-a*2,y-.4,4*a,.8);c.fillRect(x-.4,y-a*2,.8,4*a);
      }
    }
    // Each meteor crosses a different part of the sky.
    const pass=Math.floor((time+4)/7.4),t=((time+4)%7.4)/1.36;
    if(t<1){
      const sign=pass%2===0?-1:1;
      const x=w*(sign>0?.07:.93)+sign*t*w*.26;
      const y=h*(.048+.042*(pass%3)+t*.17);
      const tailX=x-sign*w*.085,tailY=y-h*.058;
      const light=c.createLinearGradient(tailX,tailY,x,y);
      light.addColorStop(0,'#8fcaff00');light.addColorStop(1,'#edfaff');
      c.strokeStyle=light;c.lineWidth=scale;c.globalAlpha=.9*Math.sin(Math.PI*t);
      c.beginPath();c.moveTo(tailX,tailY);c.lineTo(x,y);c.stroke();
      c.fillRect(x-1,y-1,2,2);
    }
    if(hero>0)for(const r of reflection){
      const x=.66*cx+.34*px+r.offset*(.12+.34*r.t)*w+Math.sin(time*.7+r.phase)*w*.013;
      const y=water+(h-water)*r.t*.84+Math.sin(time*1.6+r.phase)*(1+r.t*4);
      c.globalAlpha=(.04+energy*.18+.33*Math.pow(.5+.5*Math.sin(time*2.3+r.phase),3))*
        hero*(1-r.t)*(1-1.88*Math.abs(r.offset));
      const len=(1+r.length*23)*scale*(.5+r.t);
      c.fillRect(x-len/2,y,len,.8*scale);
    }
    c.globalAlpha=1;
  }};
}

// A bundle of fine light trails bends toward the travelling sculpture. Draw
// the same path at three depths so its far edge turns into a luminous haze.
function ribbon(c,x,y,side,w,h,time,rgb,opacity,energy,d){
  if(opacity<.04||side<1)return;
  const sign=Math.tanh((x/w-.5)*9);
  const t=time*.49;
  const wide=w>h;
  const extent=wide?.935:.85;
  const radius=Math.min(side,w*1.08);
  const length=radius*extent;
  const color=a=>'rgba('+rgb+','+a+')';
  const light=c.createLinearGradient(x-length,0,x+length,0);
  light.addColorStop(0,color(0));light.addColorStop(.24,color(.6));
  light.addColorStop(.5,'#f0faff');light.addColorStop(.76,color(.63));light.addColorStop(1,color(0));
  c.save();
  c.globalCompositeOperation='lighter';
  c.strokeStyle=light;c.lineCap='round';
  function path(v){
    c.beginPath();
    for(let j=0;j<=88;j++){
      const u=j/44-1;
      const tilt=.27*sign+.08*Math.sin(t+v);
      const swell=.097*Math.sin(5*u+t*.68+.5*v)+.061*Math.sin(7*u-t*.86+.3*v);
      const f=.052+.043*Math.cos(5*u+t);
      const py=y+radius*(.105-tilt*u+swell+f*v);
      c.lineTo(x+u*length,py);
    }
  }
  path(0);
  for(const [size,alpha] of [[46,.018],[22,.035],[9,.065],[2.2,.21]]){
    c.lineWidth=size*d;c.globalAlpha=opacity*alpha;c.stroke();
  }
  for(let j=-12;j<=12;j++){
    const v=j/12;
    path(v);
    c.lineWidth=(j%6?.61:1.12)*d;
    c.globalAlpha=opacity*(1-Math.abs(v)*.77)*(.19+.32*energy+.12*Math.sin(j*1.22+t));
    c.stroke();
  }
  c.restore();
}

// Residual particles remember the actual path across the viewport, including
// rapid reversals on a trackpad. Discard jumps from navigation and resize.
function comet(c,wake,time,d,energy){
  if(wake.length<2)return;
  c.save();
  c.globalCompositeOperation='lighter';
  for(let i=1;i<wake.length;i++){
    const a=wake[i-1],b=wake[i],age=(time-b.time)/.92;
    const intensity=b.speed*(1-age)**2*b.opacity;
    if(intensity<.016||Math.hypot(a.x-b.x,a.y-b.y)>c.canvas.width*.36)continue;
    c.fillStyle='rgb('+b.rgb+')';
    const distance=d*(6+108*age+12*energy);
    for(let j=0;j<9;j++){
      const u=j/9,seed=b.time*97+j*9;
      const px=a.x+(b.x-a.x)*u+Math.cos(seed*3.6)*distance;
      const py=a.y+(b.y-a.y)*u+Math.sin(seed*1.7)*distance;
      const r=(1.1+.7*Math.sin(j))*d;
      c.globalAlpha=.85*intensity;
      c.fillRect(px-r/2,py-r/2,r,r);
    }
  }
  c.restore();
}
