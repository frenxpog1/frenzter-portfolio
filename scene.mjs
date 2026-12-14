import { buildForm, projectionScale } from './forms.mjs';

const objects = [
  ['Knight', 'knight', .43, .086],
  ['Trefoil knot', 'knot', .08, .34],
  ['Spherical harmonic', 'harmonic', .24, .37]
];
const canvas = document.querySelector('#sculpture');
const studio = document.querySelector('.studio');
const poster = document.querySelector('#poster');
const controls = document.querySelector('.scene-controls');
const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
const toggle = document.querySelector('#motion');
const caption = document.querySelector('#form-title');
const count = document.querySelector('#number');
const hints = document.querySelector('#rotate-hint');
const PI = Math.PI;
let renderer, visible=false, index=0, time=0, last=0, frame=0, hold, hand=0, tilt=0;
let paused=motion.matches;
let mouseX=0, mouseY=0, aimX=0, aimY=0;

const vertex = `
  attribute vec3 pos, normal;
  attribute float tone;
  uniform vec2 angle;
  uniform float size;
  varying vec3 p, n;
  varying float factor;
  mat3 turn(vec2 a){
    vec2 s=sin(a), c=cos(a);
    return mat3(c.x,s.y*s.x,-c.y*s.x, 0.,c.y,s.y, s.x,-s.y*c.x,c.y*c.x);
  }
  void main() {
    p=pos;
    mat3 r=turn(angle);
    n=r*normal;
    vec3 q=r*(pos-vec3(0.,.5,0.));
    gl_Position=vec4(q.xy*${projectionScale},-q.z,1.);
    factor=tone;
    gl_PointSize=size;
  }
`;
const fragment = `
  precision highp float;
  varying vec3 p, n;
  varying float factor;
  uniform float time, size, form;
  float noise(vec2 p) {
    vec3 p3=fract(p.xyx*.1031);
    p3+=dot(p3,p3.yzx+33.33);
    return fract((p3.x+p3.y)*p3.z);
  }
  float positive(float a) { return max(0.,a); }
  void main() {
    vec3 v=normalize(n);
    if(v.z<0.) v=-v;
    float l=positive(dot(v,vec3(-.68,.72,.12)));
    float rim=pow(1.-abs(v.z),3.);
    float shine=pow(positive(dot(v,vec3(-.55,.77,.32))),13.);
    float bounce=pow(positive(dot(v,vec3(.89,.375,.25))),8.);
    float r=sin(p.x*6.+p.y*3.+p.z*2.);
    float st=p.y*min(129.,size*46.)+7.*r*smoothstep(.228,.25,p.y+form);
    float d=abs(fract(st+.5)-.5);
    float line=exp(-d*d*90.);
    float weave=abs(fract((p.x*.9+p.z*.38)*min(133.,size*54.)+.5)-.5);
    float spec=line*exp(-weave*weave*88.);
    float phase=sin(time*.68-3.8*p.y+2.*p.x);
    float ray=pow(positive(phase),26.);
    float grain=noise(gl_FragCoord.xy);
    float value=.1+.20*l+.61*shine+.34*bounce+.88*rim+.036*v.y;
    float blue=(.055+.37*value+.36*rim+.39*bounce+line*.17+ray*.08)*(grain*.59+.75);
    float ice=value*(.245+line*.52+grain*.21)+.075*shine+rim*.47+spec*(.24+.43*ray)+ray*.04;
    vec3 color=ice*vec3(.84,.93,1.)+blue*vec3(.095,.32,1.);
    gl_FragColor=vec4(color*factor,1.);
  }
`;
const specks = `
  precision highp float;
  varying vec3 p, n;
  varying float factor;
  uniform float time;
  void main() {
    vec2 xy=gl_PointCoord-.5;
    float alpha=1.-smoothstep(.03,.5,length(xy));
    float glint=.5+.5*sin(time*1.35+p.y*19.+n.x*94.);
    gl_FragColor=vec4(vec3(.36,.62,1.)*(.25+glint)*factor,alpha);
  }
`;

function webgl() {
  const gl=canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:true,powerPreference:'low-power'});
  if(!gl) return;
  function program(frag) {
    const result=gl.createProgram();
    for(const [kind,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,frag]]) {
      const shader=gl.createShader(kind);
      gl.shaderSource(shader,src);
      gl.compileShader(shader);
      if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
      gl.attachShader(result,shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(result);
    if(!gl.getProgramParameter(result,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(result));
    const loc={};
    for(const key of ['angle','time','size','form']) loc[key]=gl.getUniformLocation(result,key);
    for(const key of ['pos','normal','tone']) loc[key]=gl.getAttribLocation(result,key);
    return {result,loc};
  }
  const solid=program(fragment),dust=program(specks);
  const vertexBuffer=gl.createBuffer(),faceBuffer=gl.createBuffer(),particles=gl.createBuffer();
  let numFaces=0;
  const clouds=3000;
  gl.enable(gl.DEPTH_TEST);
  function select(k) {
    const {points,faces}=buildForm(k);
    gl.bindBuffer(gl.ARRAY_BUFFER,vertexBuffer);
    gl.bufferData(gl.ARRAY_BUFFER,points,gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,faceBuffer);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,faces,gl.STATIC_DRAW);
    numFaces=faces.length;
    const cloud=new Float32Array(clouds*7);
    let seed=618;
    function random() {
      seed=(Math.imul(1664525,seed)+1013904223)>>>0;
      return seed/4294967296;
    }
    for(let i=0;i<clouds;i++){
      const base=7*Math.floor(random()*points.length/7);
      const spread=.008+.225*random()**3;
      for(let j=0;j<3;j++){
        cloud[7*i+j]=points[base+j]+(random()-.5)*spread*2;
        cloud[7*i+3+j]=random();
      }
      cloud[i*7+6]=(.12+.88*random()**2)*(1-spread*2);
    }
    gl.bindBuffer(gl.ARRAY_BUFFER,particles);
    gl.bufferData(gl.ARRAY_BUFFER,cloud,gl.STATIC_DRAW);
  }
  function draw(yaw,pitch,seconds) {
    if(gl.isContextLost()) return;
    const dimension=canvas.width;
    gl.viewport(0,0,dimension,dimension);
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    function bind({result,loc},buffer,rot) {
      gl.useProgram(result);
      gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
      for(const [key,length,offset] of [['pos',3,0],['normal',3,12],['tone',1,24]]) {
        if(loc[key]===-1) continue;
        gl.enableVertexAttribArray(loc[key]);
        gl.vertexAttribPointer(loc[key],length,gl.FLOAT,false,28,offset);
      }
      gl.uniform2f(loc.angle,yaw+rot,pitch);
      gl.uniform1f(loc.time,seconds);
      gl.uniform1f(loc.size,Math.max(1.6,dimension*.0039));
      gl.uniform1f(loc.form,index);
    }
    bind(solid,vertexBuffer,0);
    gl.drawElements(gl.TRIANGLES,numFaces,gl.UNSIGNED_SHORT,0);
    gl.enable(gl.BLEND);
    gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
    gl.depthMask(false);
    bind(dust,particles,.025*Math.sin(seconds*.41));
    gl.drawArrays(gl.POINTS,0,clouds);
    gl.depthMask(true);
    gl.disable(gl.BLEND);
    studio.classList.add('rendered');
  }
  return {select,draw};
}

function paint() {
  if(!renderer) return;
  const [, ,yaw,pitch]=objects[index];
  const drift=index===0 ? .14*Math.sin(time*.43) : time*.18;
  renderer.draw(yaw+hand+drift+mouseX,pitch+tilt+.034*Math.sin(time*.6)+mouseY,time);
}
function tick(now) {
  frame=0;
  if(!visible || paused || document.hidden || !renderer) return;
  if(now-last>31) {
    const dt=Math.min((now-last)/1000,.05);
    if(!hold) time+=dt;
    mouseX+=(aimX-mouseX)*.09;
    mouseY+=(aimY-mouseY)*.09;
    paint();
    last=now;
  }
  start();
}
function start() {
  if(!frame && visible && !paused && !document.hidden && renderer) frame=requestAnimationFrame(tick);
}
function updateMotion() {
  studio.classList.toggle('paused',paused);
  document.documentElement.classList.toggle('still',paused);
  toggle.setAttribute('aria-label',paused ? 'Play animation' : 'Pause animation');
  toggle.title=toggle.getAttribute('aria-label');
  start();
}
function change(step) {
  index=(index+step+objects.length)%objects.length;
  const [name,asset]=objects[index];
  poster.src='./assets/'+asset+'.webp';
  poster.alt='A luminous blue '+name.toLowerCase()+' drawn in fine contour lines';
  caption.textContent=name;
  count.textContent='0'+(index+1);
  canvas.setAttribute('aria-label',name+' in 3D. Drag or use the arrow keys to rotate.');
  hand=tilt=time=0;
  renderer?.select(index);
  paint();
  if(!paused) studio.querySelector('.piece').animate([
    {transform:'scale(.92)', opacity:.35,filter:'blur(8px)'},
    {transform:'scale(1)',opacity:1,filter:'blur(0)'}
  ],{duration:500,easing:'cubic-bezier(.22,.8,.18,1)'});
}
function resize(){
  const dim=Math.min(1320,Math.round(canvas.clientWidth*Math.min(2,window.devicePixelRatio||1)));
  if(dim && dim!==canvas.width){canvas.width=canvas.height=dim; paint()}
}
function fallback(){
  renderer=null;
  studio.classList.remove('rendered');
  canvas.removeAttribute('tabindex');
  hints.hidden=true;
  toggle.hidden=true;
  paused=true;
  updateMotion();
}
function mount() {
  try {
    renderer=webgl();
    if(!renderer) return fallback();
    renderer.select(index);
    hints.hidden=toggle.hidden=false;
    canvas.tabIndex=0;
    resize();
    paint();
    start();
  } catch { fallback() }
}
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback()});
canvas.addEventListener('webglcontextrestored',mount);
canvas.addEventListener('pointerdown',e=>{
  if(!renderer||!e.isPrimary||e.button!==0)return;
  hold={x:e.clientX,y:e.clientY,yaw:hand,tilt, id:e.pointerId};
  canvas.setPointerCapture(e.pointerId);
  canvas.classList.add('held');
});
const clamp=t=>Math.max(-.83,Math.min(.83,t));
canvas.addEventListener('pointermove',e=>{
  if(!hold||hold.id!==e.pointerId)return;
  hand=hold.yaw+(e.clientX-hold.x)*PI*1.6/canvas.clientWidth;
  if(e.pointerType!=='touch')tilt=clamp(hold.tilt+(e.clientY-hold.y)*.005);
  paint();
});
canvas.addEventListener('lostpointercapture',()=>{hold=null;canvas.classList.remove('held')});
window.addEventListener('pointermove',e=>{
  if(hold||e.pointerType==='touch'||paused||!visible)return;
  aimX=(e.clientX/window.innerWidth-.5)*.30;
  aimY=(e.clientY/window.innerHeight-.5)*.12;
},{passive:true});
canvas.addEventListener('keydown',e=>{
  if(e.key==='ArrowLeft')hand-=.22;
  else if(e.key==='ArrowRight')hand+=.22;
  else if(e.key==='ArrowUp')tilt=clamp(tilt-.12);
  else if(e.key==='ArrowDown')tilt=clamp(tilt+.12);
  else if(e.key==='Home')hand=tilt=0;
  else return;
  e.preventDefault();
  paint();
});
document.querySelector('#prev-form').onclick=()=>change(-1);
document.querySelector('#next-form').onclick=()=>change(1);
toggle.onclick=()=>{paused=!paused;updateMotion()};
motion.addEventListener('change',()=>{paused=motion.matches||!renderer;updateMotion()});
document.addEventListener('visibilitychange',start);
new ResizeObserver(resize).observe(canvas);
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;start()}).observe(studio);
controls.hidden=false;
mount();
updateMotion();
