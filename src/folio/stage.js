import * as T from 'three';
import {cloud,colors,distribute,names,sculpture} from './forms.js';
import {strongest} from './motion.js';
import {particleRenderer} from './software.js';
import * as shader from './shaders.js';

const TAU=2*Math.PI;
const interpolate=(a,b,t)=>a+(b-a)*t;
const poses=[
  [.13,.37,.35], [.33,.19,.72], [.37,.18,1.12],
  [.07,0,.17], [.08,0,.13], [.08,.03,.29], [.16,.02,.44]
];

function addOrbits(scene,uniforms){
  const parts=[];
  for(const [radius,pitch,roll,speed] of [[.595,1.21,-.47,.79],[.62,.98,.64,-.52]]){
    const path=new T.Group();
    path.rotation.order='ZXY';
    const at=a=>new T.Vector3(radius*Math.cos(a),radius*Math.sin(a),0);
    const loop=new T.LineLoop(
      new T.BufferGeometry().setFromPoints(Array.from({length:256},(_,i)=>at(i*TAU/256))),
      new T.LineBasicMaterial({transparent:true,opacity:.34,depthWrite:false})
    );
    const tail=new T.Points(
      new T.BufferGeometry().setFromPoints(Array.from({length:96},(_,i)=>at(-Math.sign(speed)*i*.0048))),
      new T.ShaderMaterial({vertexShader:shader.trailVertex,fragmentShader:shader.trailFragment,
        uniforms,transparent:true,depthWrite:false})
    );
    loop.renderOrder=2;tail.renderOrder=3;
    path.add(loop,tail);scene.add(path);
    parts.push({path,tail,loop,pitch,roll,speed});
  }
  return (time,energy,tint)=>{
    for(const {path,tail,loop,pitch,roll,speed} of parts){
      path.rotation.x=pitch+.12*Math.sin(time*.42+roll);
      path.rotation.z=roll+.18*Math.sin(time*.26+pitch)+energy*speed*.43;
      tail.rotation.z=roll*3+time*speed;
      loop.material.color.setRGB(tint.x,tint.y,tint.z);
      loop.material.opacity=.32+.23*energy;
    }
  };
}

export function makeStage(canvas,fallback,interact,software=false){
  const renderer=software ? particleRenderer(canvas) : new T.WebGLRenderer({canvas,alpha:true,antialias:false,powerPreference:'low-power'});
  let disposed=false;
  renderer.debug.onShaderError=(gl,program,v,f)=>{
    console.warn(gl.getShaderInfoLog(v),gl.getShaderInfoLog(f));
    queueMicrotask(fallback);
  };
  const camera=new T.PerspectiveCamera(30,1,.1,10);
  const scene=new T.Scene(),rig=new T.Group();
  scene.add(rig);
  const count=software ? (innerWidth<760?6400:12500) : (innerWidth<760?18000:36000);
  const geometries=new Map();
  const geo=new T.BufferGeometry();
  const attributes=['position','aTrefoil','aHarmonic','aHelix','aGalaxy','aLogo','aWings'];
  const uniforms={
    uClock:{value:0},uEnergy:{value:0},uSolid:{value:1},uDensity:{value:1},
    uPixel:{value:1},uGlass:{value:0},uLogo:{value:0},uPulse:{value:0},
    uTint:{value:new T.Vector3()},uWeights:{value:new Float32Array(names.length)}
  };
  const material=new T.ShaderMaterial({
    uniforms,side:T.DoubleSide,transparent:true,forceSinglePass:true,
    vertexShader:shader.surfaceVertex,fragmentShader:shader.surfaceFragment
  });
  const dust=new T.Points(geo,new T.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,
    vertexShader:shader.dustVertex,fragmentShader:shader.dustFragment
  }));
  // Prepare the first pose synchronously. Build each additional surface while
  // idle, or immediately if a visitor selects it before the idle callback.
  function prepare(i){
    if(geometries.has(i))return;
    const geometry=sculpture(i);
    geometries.set(i,geometry);
    const sampled=distribute(cloud(i,count,geometry));
    geo.setAttribute(attributes[i],new T.BufferAttribute(sampled,3));
  }
  prepare(0);
  for(let i=1;i<names.length;i++)geo.setAttribute(attributes[i],geo.attributes.position);
  const mesh=new T.Mesh(geometries.get(0),material);
  dust.frustumCulled=false;dust.renderOrder=1;
  rig.add(mesh,dust);
  const orbits=addOrbits(scene,uniforms);
  let warm=1;
  function prime(){
    if(disposed||warm>=names.length)return;
    if(!document.hidden)prepare(warm++);
    if(warm<names.length&&!document.hidden)schedule();
  }
  function schedule(){
    if(window.requestIdleCallback)window.requestIdleCallback(prime,{timeout:600});
    else setTimeout(prime,280);
  }
  schedule();

  let mx=0,my=0,turn=0,tilt=0,drag=null,kick=0;
  let mode=0,particles=0;
  let dirty=true,slow=0,quality=1;
  const listeners=new AbortController();
  const listen=(target,type,fn)=>target.addEventListener(type,fn,{signal:listeners.signal});
  listen(window,'pointermove',e=>{
    if(e.pointerType==='mouse'){
      mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5;
    }
  });
  listen(canvas,'pointerdown',e=>{
    if(e.button!==0||!e.isPrimary)return;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,turn,tilt};
    canvas.setPointerCapture(e.pointerId);
    interact('hold');
  });
  listen(canvas,'pointermove',e=>{
    if(!drag||e.pointerId!==drag.id)return;
    turn=drag.turn+(e.clientX-drag.x)*.012;
    tilt=T.MathUtils.clamp(drag.tilt+(e.clientY-drag.y)*.007,-.68,.68);
    interact('move');
  });
  listen(canvas,'pointerup',e=>{
    if(drag && Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6){
      kick=1;interact('pulse');
    }
  });
  listen(canvas,'lostpointercapture',()=>{drag=null;interact('release')});
  listen(canvas,'keydown',e=>{
    if(e.key==='Home'){turn=tilt=0}
    else if(e.key==='ArrowRight'||e.key==='ArrowLeft')turn+=e.key==='ArrowRight'?.25:-.25;
    else if(e.key==='ArrowUp'||e.key==='ArrowDown')tilt=T.MathUtils.clamp(tilt+(e.key==='ArrowUp'?-.14:.14),-.68,.68);
    else return;
    e.preventDefault();interact('move');
  });
  listen(canvas,software?'contextlost':'webglcontextlost',fallback);
  listen(window,'resize',()=>{dirty=true});
  const observer=new ResizeObserver(()=>{dirty=true;interact('layout')});
  observer.observe(canvas);
  function resize(){
    const side=Math.round(Math.min(1550,canvas.clientWidth*Math.min(1.8,devicePixelRatio))*quality);
    if(side>0 && canvas.width!==side)renderer.setSize(side,side,false);
    uniforms.uPixel.value=Math.max(.83,side/870);
    dirty=false;
  }
  function render(w,time,dt,paused,dim=false,flight=null){
    if(disposed)return;
    if(dirty)resize();
    // Drop the render resolution on persistently slow displays, never the
    // number of animation seconds shown before a change of pose.
    if(!paused && !dim && dt>.045 && quality===1){
      if(++slow>46){quality=.75;dirty=true}
    }else slow=Math.max(0,slow-1);
    const f=strongest(w);
    const energy=Math.sin(Math.PI*Math.min(.5,1-w[f]));
    const tint=uniforms.uTint.value.set(0,0,0);
    let pitch=0,yaw=0,arc=0;
    for(let i=0;i<w.length;i++){
      if(w[i]<=0)continue;
      prepare(i);
      const color=colors[i];
      tint.x+=w[i]*color[0];tint.y+=w[i]*color[1];tint.z+=w[i]*color[2];
      pitch+=w[i]*poses[i][0];yaw+=w[i]*poses[i][1];arc+=w[i]*poses[i][2];
    }
    if(flight)tint.fromArray(flight.tint);
    const follow=paused||!dt?1:1-Math.exp(-dt*8);
    const ease=paused||!dt?1:1-Math.exp(-dt*4);
    const target=geometries.get(f);
    if(target)mesh.geometry=target;
    if(!paused)kick=Math.max(0,kick-dt*.87);
    else kick=0;
    const pulse=Math.sin(kick*Math.PI);
    uniforms.uGlass.value=interpolate(uniforms.uGlass.value,mode===1?1:0,ease);
    particles=interpolate(particles,mode===2?1:0,ease);
    uniforms.uPulse.value=pulse;
    uniforms.uClock.value=time;
    uniforms.uEnergy.value=energy;
    uniforms.uWeights.value.set(w);
    uniforms.uLogo.value=w[5]+.57*w[6];
    const solid=target ? (1-T.MathUtils.smoothstep(energy,.02,.82))*(1-particles)*(1-pulse*.86) : 0;
    mesh.visible=solid>.005;
    uniforms.uSolid.value=solid;
    uniforms.uDensity.value=1.52-1.22*solid;
    const sway=drag?0:Math.sin(time*.84)*arc;
    if(!drag && !paused && energy>.16){
      // Settle any user spin back toward a recognizable pose during a morph.
      turn-=Math.round(turn/TAU)*TAU;
      turn*=Math.exp(-dt*4*energy);tilt*=Math.exp(-dt*4*energy);
    }
    const aimX=pitch+tilt+.085*Math.sin(time*.71)+(paused?0:my*.18);
    const aimY=yaw+turn+sway+(paused?0:mx*.34)+energy*.7;
    rig.rotation.x=interpolate(rig.rotation.x,aimX,follow);
    const shortest=Math.atan2(Math.sin(aimY-rig.rotation.y),Math.cos(aimY-rig.rotation.y));
    rig.rotation.y+=shortest*follow;
    rig.rotation.z=flight?.bank??0;
    rig.position.y=Math.sin(time*1.35)*.019;
    const fit=1-.09*(w[1]+w[2]+w[4]+w[5]);
    rig.scale.setScalar(fit*(1-.1*energy));
    camera.position.set(.095*Math.sin(time*.68),.053*Math.sin(time*.44),2.85+.068*Math.cos(time*1.09)+.11*energy);
    camera.lookAt(0,0,0);
    orbits(time,energy,tint);
    renderer.render(scene,camera);
  }
  return {
    render,
    mode(i){mode=i},
    dispose(){
      if(disposed)return;
      disposed=true;observer.disconnect();listeners.abort();
      for(const geometry of geometries.values())geometry?.dispose();
      scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});
      renderer.dispose();
    }
  };
}
