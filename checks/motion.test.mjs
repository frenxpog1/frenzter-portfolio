import test from 'node:test';
import assert from 'node:assert/strict';
import {Vector3} from 'three';
import {cloud,distribute,names,sculpture} from '../src/folio/forms.js';
import {createClock,ShapeShow,Replay,strongest} from '../src/folio/motion.js';
import {makeBoardModel,positions,boardCamera} from '../src/folio/chess.js';
import {RUY_LOPEZ_MOVES as line,computeBoardState} from '../src/shared/portfolioData.js';

const approx=(a,b)=>assert.ok(Math.abs(a-b)<1e-5,a+' differs from '+b);
function normalized(ws){
  approx(ws.reduce((s,x)=>s+x,0),1);
  assert.ok(ws.every(v=>v>=0&&v<=1));
}

test('the automatic loop starts with the knight, visits every target and returns to the knight',()=>{
  const show=new ShapeShow(names.length);
  const visited=[show.index];
  for(let i=0;i<(names.length*5.9+3)*60;i++){
    show.tick(1/60,true);
    normalized(show.weights);
    if(visited.at(-1)!==show.index)visited.push(show.index);
    if(i<330)assert.equal(show.index,0);
  }
  assert.deepEqual(visited,[...names.keys(),0]);
  assert.equal(strongest(show.weights),0);
});

test('retargeting mid-morph preserves each weight and a hold prevents advancing',()=>{
  const show=new ShapeShow(names.length);
  for(const target of [2,1,4,-1,3,6,5]){
    const last=show.weights.slice();
    show.select(target);
    assert.deepEqual(show.weights,last);
    show.tick(.44,true);
    normalized(show.weights);
  }
  show.tick(2,false);
  show.tick(45,false);
  assert.equal(show.index,5);
  assert.equal(show.weights[5],1);
  show.tick(8,true);
  assert.equal(show.index,6);
  show.select(-1,false);
  assert.equal(show.weights[names.length-1],1);
});

test('visibility and pause boundaries never include time spent away',()=>{
  const clock=createClock();
  clock.read(100,true);
  approx(clock.read(130,true).time,.03);
  approx(clock.read(150,false).dt,0);
  approx(clock.read(82000,true).time,.03);
  approx(clock.read(83000,true).dt,.12);
  clock.reset();
  approx(clock.read(190000,true).time,.15);
});
test('replay counts visible seconds, wraps and yields to manual navigation',()=>{
  for(const [count,period] of [[4,7.5],[9,2.75]]){
    const replay=new Replay(count,period);
    assert.equal(replay.tick(period*2,false),false);
    for(let i=1;i<=count;i++){
      assert.equal(replay.tick(period-.125),false);
      assert.equal(replay.tick(.125),true);
      assert.equal(replay.index,i%count);
    }
    replay.go(-1);
    assert.equal(replay.index,count-1);
    assert.equal(replay.tick(30),false);
    replay.auto=true;
    assert.ok(replay.tick(period));
    assert.equal(replay.index,0);
  }
});
test('spatial batching preserves each particle and the solid surfaces include shading data',()=>{
  const asTriples=a=>Array.from({length:a.length/3},(_,i)=>a.slice(i*3,i*3+3).join(',')).sort();
  for(const i of names.keys()){
    const mesh=sculpture(i);
    if(mesh){
      const {normal,aTone,position}=mesh.attributes;
      assert.equal(aTone.count,position.count);assert.equal(normal.count,position.count);
      assert.ok(aTone.array.every(v=>v>0));
    }
    const points=cloud(i,900,mesh);
    assert.deepEqual(asTriples(distribute(points)),asTriples(points));
  }
});
test('3D replay follows each chess piece through the entire opening, including the bishop retreat and undo',()=>{
  const model=makeBoardModel(),start=computeBoardState(0).board;
  const plies=Array.from({length:line.length+1},(_,i)=>i);
  for(const ply of [...plies,...plies.slice(0,-1).reverse()]){
    const expected=computeBoardState(ply);
    const squares=positions(ply);
    assert.equal(new Set(squares.filter(id=>id>=0)).size,32);
    model.change(ply,true);
    model.pose(.305,0,0);
    if(ply>0)assert.ok(model.pieces.some(({piece})=>piece.position.y>.1));
    model.pose(.31,0,0);
    for(const {i,piece} of model.pieces){
      const cell=squares[i];
      assert.equal(start[i],expected.board[cell]);
      approx(piece.position.x,cell%8-3.5);
      approx(piece.position.z,Math.floor(cell/8)-3.5);
      approx(piece.position.y,.055);
    }
  }
});
test('the tilting chessboard and pieces stay inside the actual camera frame',()=>{
  const model=makeBoardModel(),camera=boardCamera();
  camera.updateMatrixWorld();
  const point=new Vector3();
  for(const side of [-1,1]){
    model.pose(1,side*Math.PI/1.08,side*.5);
    model.scene.updateMatrixWorld(true);
    model.root.traverse(object=>{
      if(!object.isMesh||object.isInstancedMesh)return;
      const a=object.geometry.attributes.position;
      let max=0;
      for(let i=0;i<a.count;i++){
        point.fromBufferAttribute(a,i).applyMatrix4(object.matrixWorld).project(camera);
        max=Math.max(max,Math.abs(point.x),Math.abs(point.y));
      }
      assert.ok(max<1,'projected edge '+max);
    });
  }
});

import {makeStage} from '../src/folio/stage.js';

test('canvas mode projects all seven shapes and an interrupted morph without WebGL',t=>{
  const globals={
    innerWidth:375,innerHeight:800,devicePixelRatio:1,
    window:{addEventListener(){},requestIdleCallback(){}},
    ResizeObserver:class {observe(){}disconnect(){}}
  };
  for(const [key,value] of Object.entries(globals)){
    const descriptor=Object.getOwnPropertyDescriptor(globalThis,key);
    Object.defineProperty(globalThis,key,{configurable:true,value});
    t.after(()=>{if(descriptor)Object.defineProperty(globalThis,key,descriptor);else delete globalThis[key]});
  }
  let dots=0,extent=0;
  const ctx={
    fillRect(x,y,w,h){
      assert.ok(Number.isFinite(x+y+w+h));
      dots++;extent=Math.max(extent,Math.abs(x-200),Math.abs(y-200));
    },
    clearRect(){dots=0;extent=0},
    createRadialGradient(){return {addColorStop(){}}},
    beginPath(){},lineTo(){},closePath(){},stroke(){}
  };
  const canvas={getContext:()=>ctx,clientWidth:400,width:400,addEventListener(){}};
  const stage=makeStage(canvas,assert.fail,()=>{},true);
  const show=new ShapeShow(names.length);
  for(let i=0;i<names.length;i++){
    show.select(i,false);
    stage.render(show.weights,i,.035,false);
    assert.ok(dots>=6400);
    assert.ok(extent>80&&extent<200,'projected bounds for '+names[i]+' '+extent);
  }
  show.select(1);show.tick(.4,true);show.select(3);show.tick(.5,true);
  stage.mode(1);
  stage.render(show.weights,5.1,.1,false,false,{bank:.25,tint:[.21,.33,1]});
  assert.ok(dots>6400);
  stage.dispose();
});
