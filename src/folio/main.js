import {startManilaClock} from '../shared/portfolioData.js';
import {audioEngine as sound} from '../shared/audioEngine.js';
import {names,clamp} from './forms.js';
import {makeStage} from './stage.js';
import {buildWork,caseStudies} from './work.js';
import {chess} from './chess.js';
import {atmosphere,stackedLayout} from './horizon.js';
import {createClock,ShapeShow,strongest} from './motion.js';
import {flightPath,openingOrder,scenes,stopsFor} from './flight.js';

const $=s=>document.querySelector(s);
startManilaClock($('time'));
const drawWork=buildWork();
const dialog=$('dialog');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const narrow=matchMedia(stackedLayout);
const clock=createClock();
const art=$('.stage'),poster=$('#poster'),sky=atmosphere($('#air'));
const stars=$('#stars'),root=document.body;
const posters=['/assets/knight.webp','/assets/knot.webp','/assets/harmonic.webp'];
let canvas=$('#piece'),software=false,stage=null;
const show=new ShapeShow(names.length,openingOrder);
const sections=scenes.map(({id})=>$('#'+id));
const slots=sections.map(el=>el.querySelector('.dock'));
const nav=[...document.querySelectorAll('nav a,.talk')];
const meter=$('.meter');
let paused=reduced.matches,raf=0,needsPaint=true;
let dragging=false,rest=0,y=0,viewport,stops;
let lastAir=-1,lastStage=-1,lastScene=-1,flightTime=0;
let measureNext=false;

function request(){
  if(!raf && !document.hidden && !dialog.open)raf=requestAnimationFrame(draw);
}
function invalidate(){
  needsPaint=true;request();
}
const drawChess=chess(invalidate);
caseStudies(()=>{clock.reset();invalidate()});
$('#sound').onclick=e=>{
  const on=sound.toggle();
  e.currentTarget.setAttribute('aria-pressed',String(on));
  e.currentTarget.title=on?'Mute sound':'Enable sound';
};
document.addEventListener('pointerover',e=>{if(e.target.closest('a,button'))sound.tick()});
$('#copy').onclick=async()=>{
  const link=$('.email a');
  try{
    await navigator.clipboard.writeText(link.textContent);
    $('#copy').textContent='Copied';
  }catch{
    const range=document.createRange();range.selectNodeContents(link);
    window.getSelection().removeAllRanges();window.getSelection().addRange(range);
    $('#copy').textContent=document.execCommand('copy')?'Copied':'Selected';
  }
  setTimeout(()=>$('#copy').textContent='Copy',1800);
};

const reveal=new IntersectionObserver(entries=>{
  for(const e of entries)if(e.isIntersecting){e.target.classList.add('seen');reveal.unobserve(e.target)}
},{threshold:.09});
for(const el of document.querySelectorAll('.copy,#skills,.work-head')){
  el.classList.add('reveal');reveal.observe(el);
}

function interact(event){
  if(event==='hold')dragging=true;
  if(event==='release')dragging=false;
  if(event==='pulse'&&!paused)sound.chime(642,.32);
  if(event!=='layout')rest=1.2;
  invalidate();
}
function motion(){
  root.classList.toggle('paused',paused);
  if(paused)root.classList.add('entered');
  const label=paused?'Play motion':'Pause motion';
  $('#motion').title=label;
  $('#motion').setAttribute('aria-label',label);
  clock.reset();
  invalidate();
}
$('#motion').onclick=()=>{paused=!paused;motion()};
reduced.onchange=e=>{paused=e.matches;motion()};

function fallback(){
  if(root.classList.contains('no-webgl'))return;
  stage?.dispose();stage=null;
  if(!software){
    software=true;
    const replacement=canvas.cloneNode(false);
    canvas.replaceWith(replacement);canvas=replacement;
    try{
      stage=makeStage(canvas,fallback,interact,true);
      invalidate();return;
    }catch(error){console.warn('Canvas rendering unavailable',error)}
  }
  root.classList.add('no-webgl');
  canvas.hidden=true;poster.hidden=false;
  invalidate();
}

function measure(){
  const w=innerWidth,h=innerHeight;
  viewport={w,h,mobile:narrow.matches,end:Math.max(1,document.documentElement.scrollHeight-h)};
  const boxes=slots.map((slot,i)=>{
    const r=slot.getBoundingClientRect();
    return {cx:r.left+r.width/2,cy:r.top+r.height/2+scrollY,width:r.width,height:r.height,
      top:sections[i].getBoundingClientRect().top+scrollY};
  });
  stops=stopsFor(boxes,viewport);
  viewport.artWidth=art.offsetWidth||1;
  measureNext=false;
}
function signal(index){
  if(index===lastScene)return;
  lastScene=index;
  const active=index===7?'contact':index===6?'about':index===0?'home':'work';
  for(const link of nav){
    if(link.hash==='#'+active)link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  }
  sections.forEach((el,i)=>el.classList.toggle('current',i===index));
  canvas.tabIndex=index===0?0:-1;
}

function draw(now){
  raf=0;
  if(document.hidden||dialog.open)return;
  if(measureNext)measure();
  const {time,dt}=clock.read(now,!paused);
  if(needsPaint){
    y=Math.max(0,Math.min(viewport.end,scrollY));
    root.classList.toggle('scrolled',y>36);
    meter.style.transform='scaleX('+clamp(y/viewport.end)+')';
  }
  rest=Math.max(0,rest-dt);
  if(!dragging)flightTime+=dt*(1-.86*rest/1.2);
  if(y<stops[1].scroll*.12)show.tick(dt,!dragging&&rest===0);
  const f=flightPath(viewport,stops,y,flightTime,show.weights,reduced.matches&&paused);
  signal(f.index);
  const dominant=strongest(f.weights);
  const scale=f.side/viewport.artWidth;
  art.style.transform='translate3d('+f.x.toFixed(2)+'px,'+f.y.toFixed(2)+'px,0) translate(-50%,-50%) scale('+scale.toFixed(5)+')';
  if(needsPaint){
    art.style.opacity=String(f.opacity);
    // Leave scrolling and text selection alone while crossing a section.
    art.inert=f.crossing>.12||f.opacity<.94;
    stars.style.opacity=String(f.hero);
  }
  if(stage){
    if(f.opacity>.008 && (needsPaint||time-lastStage>=(software?1/28:0))){
      try{
        const sweep=f.hero>.87 && show.index===0 && show.elapsed>2.3 && show.elapsed<3.65;
        stage.mode(sweep?1:0);
        stage.render(f.weights,time,lastStage<0?0:Math.min(.1,time-lastStage),paused,false,f);
        if(!poster.hidden)poster.hidden=true;
      }catch(error){
        console.warn('Retrying with a simpler renderer',error);fallback();
      }
      lastStage=time;
    }
  }else{
    const src=posters[dominant]||posters[0];
    if(poster.getAttribute('src')!==src)poster.src=src;
  }
  if(needsPaint||time-lastAir>=1/30){
    sky.render(time,Math.min(1,(1-f.weights[dominant])*2),f.tint,f,paused);
    lastAir=time;
  }
  if(f.index===1)drawWork(dt);
  drawChess(dt,paused);
  needsPaint=false;
  if(!paused)request();
}

function reflow(){measureNext=true;invalidate()}
const observer=new ResizeObserver(reflow);
observer.observe(root);
for(const slot of slots)observer.observe(slot);
let resizeId=0;
addEventListener('resize',()=>{
  reflow();
  clearTimeout(resizeId);
  resizeId=setTimeout(()=>{sky.resize();invalidate()},120);
});
addEventListener('scroll',invalidate,{passive:true});
document.addEventListener('visibilitychange',()=>{
  cancelAnimationFrame(raf);raf=0;clock.reset();invalidate();
});
addEventListener('pageshow',()=>{clock.reset();reflow()});
document.fonts.ready.then(reflow);
try{
  stage=makeStage(canvas,fallback,interact);
}catch(error){
  console.warn('WebGL unavailable, trying canvas',error);fallback();
}
measure();motion();cancelAnimationFrame(raf);
draw(performance.now());
