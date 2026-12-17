import * as T from 'three';
import {RUY_LOPEZ_MOVES as line,computeBoardState} from '../shared/portfolioData.js';
import {buildChessPieceGeometry} from '../shared/proceduralForms.js';
import {audioEngine as sound} from '../shared/audioEngine.js';
import {clamp,smooth} from './forms.js';
import {Replay} from './motion.js';

const xy=i=>[i%8-3.5,Math.floor(i/8)-3.5];
const sq=s=>(8-Number(s[1]))*8+s.charCodeAt(0)-97;
export const notation=i=>i===0?'Start':line[i-1][2];

// Stable piece identities let a move reverse in flight without teleporting.
// This particular eight-ply opening has no captures or castling.
export function positions(ply){
  const locations=computeBoardState(0).board.map((piece,i)=>piece===' '?-1:i);
  for(const [from,to] of line.slice(0,ply)){
    locations[locations.indexOf(sq(from))]=sq(to);
  }
  return locations;
}

export function makeBoardModel(){
  const scene=new T.Scene();
  const root=new T.Group();
  scene.add(root);
  const light=new T.DirectionalLight(0xf0fbff,2.85);
  light.position.set(-6,11,6);
  const rim=new T.DirectionalLight(0x86bdff,3.4);
  rim.position.set(2,2,-6);
  scene.add(light,rim,new T.HemisphereLight(0xc4dcff,0x1c375c,1.36));

  const material=(color,metalness=.2,roughness=.36)=>new T.MeshStandardMaterial({color,metalness,roughness});
  const edge=material(0x152841,.42),inlay=material(0x8bc9ff,.48);
  const white=material(0xe5ecf6,.26,.21),black=material(0x14273c,.49,.25);
  function box(parent,mat,w,h,d,x,y,z){
    const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),mat);
    mesh.position.set(x,y,z);parent.add(mesh);return mesh;
  }
  box(root,edge,8.48,.27,8.48,0,-.29,0);
  box(root,inlay,8.43,.048,8.43,0,-.14,0);
  box(root,edge,8.48,.11,8.48,0,-.06,0);
  const tiles=new T.InstancedMesh(new T.BoxGeometry(.991,.065,.991),material(0xffffff,.1),64);
  const squares=[new T.Color(0x8ca9cb),new T.Color(0x294768)];
  const current=new T.Color(0x5edbff);
  const offset=new T.Matrix4();
  for(let i=0;i<64;i++){
    const [x,z]=xy(i);
    tiles.setMatrixAt(i,offset.makeTranslation(x,.02,z));
  }
  root.add(tiles);
  const base=computeBoardState(0).board;
  const geometry=Object.fromEntries([...new Set('pnbrqk')].map(k=>[k,buildChessPieceGeometry(k)]));
  const shadows=new T.InstancedMesh(new T.CircleGeometry(.43,28).rotateX(-Math.PI/2),
    new T.MeshBasicMaterial({color:0x010a16,transparent:true,opacity:.31,depthWrite:false}),32);
  root.add(shadows);
  const pieces=[];
  base.forEach((ch,i)=>{
    if(ch===' ')return;
    const key=ch.toLowerCase(),isWhite=ch!==key;
    const finish=isWhite?white:black;
    const piece=new T.Mesh(geometry[key],finish);
    if(key==='n')piece.rotation.y=(isWhite?-1:1)*Math.PI*.4;
    if(key==='k'){
      box(piece,finish,.073,.28,.066,0,1.174,0);
      box(piece,finish,.236,.065,.066,0,1.2,0);
    }
    if(key==='r'){
      for(let j=0;j<6;j++){
        const a=j*Math.PI/3;
        box(piece,finish,.094,.11,.095,.19*Math.cos(a),.75,.19*Math.sin(a)).rotation.y=-a;
      }
    }
    const [x,z]=xy(i);
    piece.position.set(x,.055,z);
    root.add(piece);
    pieces.push({i,piece,origin:piece.position.clone(),target:piece.position.clone(),jump:0});
  });
  let progress=1;
  function change(ply,animate){
    const destinations=positions(ply),{from,to}=computeBoardState(ply);
    for(let i=0;i<64;i++)tiles.setColorAt(i,i===to||i===from?current:squares[(i+Math.floor(i/8))%2]);
    tiles.instanceColor.needsUpdate=true;
    for(const entry of pieces){
      const {piece,origin,target,i}=entry;
      const [x,z]=xy(destinations[i]);
      origin.copy(piece.position);target.set(x,.055,z);
      entry.jump=origin.distanceToSquared(target)>.01?(base[i].toLowerCase()==='n'?.91:.31):0;
    }
    progress=animate?0:1;
  }
  function pose(dt,time,aim){
    progress=clamp(progress+dt/.61);
    pieces.forEach(({piece,origin,target,jump},i)=>{
      piece.position.lerpVectors(origin,target,smooth(progress));
      piece.position.y+=jump*Math.sin(Math.PI*progress);
      const {x,z}=piece.position;
      shadows.setMatrixAt(i,offset.makeTranslation(x+.035,.056,z+.04));
    });
    shadows.instanceMatrix.needsUpdate=true;
    root.rotation.y=.155*Math.sin(time*.54)+aim*.19;
  }
  change(0,false);
  return {scene,root,pose,change,pieces};
}

export function boardCamera(){
  const camera=new T.OrthographicCamera(-5.9,5.9,5.12,-5.12,.1,50);
  camera.position.set(0,11,9.1);camera.lookAt(0,.32,0);
  return camera;
}

function threeBoard(canvas,onFailure){
  const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true});
  renderer.debug.onShaderError=()=>queueMicrotask(onFailure);
  canvas.addEventListener('webglcontextlost',onFailure,{once:true});
  const model=makeBoardModel();
  const camera=boardCamera();
  let aim=0,target=0;
  canvas.onpointermove=e=>{
    const r=canvas.getBoundingClientRect();
    target=(e.clientX-r.left)/r.width-.5;
  };
  canvas.onpointerleave=()=>target=0;
  return {
    change:model.change,
    draw(dt,time){
      const w=Math.min(1060,Math.round(canvas.clientWidth*Math.min(devicePixelRatio,2)));
      if(!w)return;
      if(canvas.width!==w)renderer.setSize(w,Math.round(w/1.15),false);
      aim+=(target-aim)*(1-Math.exp(-dt*4));
      model.pose(dt,time,aim);
      renderer.render(model.scene,camera);
    },
    dispose(){
      model.scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose();if(o.isInstancedMesh)o.dispose()});
      renderer.dispose();
    }
  };
}

export function chess(invalidate){
  const $=id=>document.getElementById(id);
  const board=$('board'),canvas=$('chess3d'),auto=$('chess-auto');
  const replay=new Replay(line.length+1,2.75);
  const glyphs={r:'♜',n:'♞',b:'♝',k:'♚',q:'♛',p:'♟'};
  let live=false,failed=false,model=null,time=0,paused=false,dirty=true;
  function display(animate){
    const ply=replay.index;
    if(model)model.change(ply,animate);
    else {
      const state=computeBoardState(ply);
      board.innerHTML=state.board.map((p,i)=>
        `<i class="${(Math.floor(i/8)+i)%2?'dark':''} ${i===state.from||i===state.to?'chosen':''} ${p===p.toUpperCase()?'white':''}">${p===' '?'':glyphs[p.toLowerCase()]+'︎'}</i>`
      ).join('');
    }
    const label='Ruy Lopez. '+(ply?line.slice(0,ply).map(m=>m[2]).join(', '):'Starting position');
    (model?canvas:board).setAttribute('aria-label',label);
    $('move').textContent=notation(ply);
    $('note').textContent=ply?line[ply-1][3]:'Watch the first four moves of the Ruy Lopez.';
    $('back').disabled=ply===0;$('forward').disabled=ply===line.length;
    auto.setAttribute('aria-pressed',String(replay.auto));
    auto.textContent=replay.auto?'Ⅱ Auto':'▷ Auto';
    dirty=true;
  }
  function fallback(){
    failed=true;model?.dispose();model=null;
    board.hidden=false;canvas.hidden=true;display(false);
  }
  function manual(delta){
    replay.go(replay.index+delta);
    display(!paused);
    sound.chessTap();invalidate();
  }
  $('back').onclick=()=>manual(-1);
  $('forward').onclick=()=>manual(1);
  auto.onclick=()=>{
    replay.auto=!replay.auto;
    replay.elapsed=0;
    display(!paused);invalidate();
  };
  display(false);
  new IntersectionObserver(([entry])=>{
    live=entry.isIntersecting;
    if(live&&!model&&!failed){
      try{
        model=threeBoard(canvas,fallback);
        board.hidden=true;canvas.hidden=false;
        display(false);
      }catch{fallback()}
    }
    dirty=true;invalidate();
  }).observe(document.querySelector('#about figure'));
  let elapsed=0;
  return (dt,still)=>{
    paused=still;
    if(auto.disabled!==still)auto.disabled=still;
    if(!live)return;
    time+=dt;
    if(replay.tick(dt,!still)){
      display(true);sound.chessTap();
    }
    elapsed+=dt;
    if(dirty||(!still && elapsed>=1/36)){
      model?.draw(elapsed,time);
      dirty=false;elapsed=0;
    }
  };
}
