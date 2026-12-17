import * as T from 'three';
import {MeshSurfaceSampler} from 'three/examples/jsm/math/MeshSurfaceSampler.js';
import {buildThreeGeometry} from '../shared/proceduralForms.js';

export const names = ['Knight', 'Trefoil', 'Harmonic', 'Helix', 'Galaxy', 'FP', 'Wings'];
export const colors = [
  [.27,.54,1], [.49,.37,1], [.08,.82,.87],
  [.45,.68,1], [.78,.45,1], [.32,.64,1], [.2,.65,1],
];
export const clamp = x => Math.min(1, Math.max(0, x));
export const smooth = x => x*x*(3-2*x);
export const wrap = (i,n) => (i%n+n)%n;

// Trace the three paths in public/assets/fp.svg. The hole in the P stays open
// both on the beveled surface and in the particles sampled from it.
function monogram(){
  const polygon = pairs => new T.Shape(pairs.map(([x,y]) => new T.Vector2(x,y)));
  const f = polygon([[1,34],[9,2],[29,2],[27,9],[15,9],[13.5,15],[24,15],[22.2,22],[11.7,22],[8.7,34]]);
  const p = polygon([[19,34],[26.3,4.9],[30,2],[40.5,2]]);
  p.bezierCurveTo(47.5,2,52,6.8,50,14.3);
  p.bezierCurveTo(48.5,20.7,43.7,24,36,24);
  p.lineTo(29.7,24);p.lineTo(27.2,34);
  const hole = new T.Path();
  hole.moveTo(31.5,17);hole.lineTo(36.5,17);
  hole.bezierCurveTo(39.5,17,41.5,16,42.3,13);
  hole.bezierCurveTo(43.1,10,41.1,9,38.9,9);
  hole.lineTo(33.5,9);hole.closePath();
  p.holes.push(hole);
  const dot = polygon([[36,27],[43,27],[41.3,34],[34.3,34]]);
  // Leave space for the bevel, including at oblique viewing angles.
  for(const shape of [p,hole,dot])for(const curve of shape.curves){
    for(const key of ['v0','v1','v2','v3'])if(curve[key])curve[key].x+=2.95;
  }
  const geo = new T.ExtrudeGeometry([f,p,dot],{
    depth:4,bevelThickness:.72,bevelSize:.48,bevelSegments:4,steps:1
  });
  geo.center().rotateX(Math.PI).scale(.017,.017,.017);
  const a=geo.attributes.position;
  const tones=Float32Array.from({length:a.count},(_,i)=>a.getX(i)>.14 && a.getY(i)<-.14 ? 1.65 : 1);
  geo.setAttribute('aTone',new T.BufferAttribute(tones,1));
  return geo;
}

// The twelve mirrored facets of the PILOTERS mark, lifted from its SVG
// into separate beveled planes. An angled profile gives the wings depth.
function wings(){
  const facets=[
    [[0,-97],[33,-44],[0,32]], [[0,-97],[0,32],[13,-42]],
    [[13,24],[48,-55],[208,-116],[130,-37],[66,-14],[25,52]],
    [[13,24],[65,-28],[208,-116],[130,-37],[66,-14],[25,52]],
    [[48,-55],[65,-28],[13,24]], [[208,-116],[65,-28],[48,-55]],
    [[70,-4],[150,-32],[97,16],[44,35]], [[70,-4],[44,35],[86,7],[150,-32]],
    [[39,47],[94,28],[10,110]], [[39,47],[10,110],[29,65],[94,28]],
    [[0,53],[16,32],[0,96]], [[0,110],[18,112],[0,133]]
  ];
  const shapes=[];
  for(const side of [-1,1])for(const facet of facets){
    shapes.push(new T.Shape(facet.map(([x,y])=>new T.Vector2(x*side,-y))));
  }
  const geo=new T.ExtrudeGeometry(shapes,{depth:9,bevelSize:1.3,bevelThickness:1.7,bevelSegments:3});
  const p=geo.attributes.position,tone=new Float32Array(p.count);
  for(let i=0;i<geo.groups.length;i++){
    const {start,count}=geo.groups[i];
    const face=Math.floor(i/2)%12;
    for(let k=start;k<start+count;k++){
      const x=Math.abs(p.getX(k));
      p.setZ(k,p.getZ(k)+[2,15,0,11,20,15,1,14,0,10,4,3][face]-.0016*x*x);
      tone[k]=[1.5,.7,1.3,1,1.85,1.7,.85,1.42,1,1.45,1.45,1.93][face];
    }
  }
  geo.computeVertexNormals();
  geo.setAttribute('aTone',new T.BufferAttribute(tone,1));
  return geo.center().scale(.00223,.00223,.00223);
}

export function sculpture(index){
  if(index<3)return buildThreeGeometry(index,1);
  if(index===5)return monogram();
  if(index===6)return wings();
  return null;
}

export function cloud(index,count,geometry=sculpture(index)){
  const out=new Float32Array(count*3);
  let seed=37+index*19;
  const rand=()=> (seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296;
  if(geometry){
    const sampler=new MeshSurfaceSampler({geometry}).setRandomGenerator(rand).build();
    const point=new T.Vector3();
    for(let i=0;i<count;i++){sampler.sample(point);point.toArray(out,i*3)}
    return out;
  }
  for(let i=0;i<count;i++){
    const u=rand();
    if(index===3){
      const rung=i%4===0;
      const v=rung?Math.round(u*33)/33:u;
      const angle=v*10.2;
      const r=rung?(rand()-.5)*.31:(rand()>.5?1:-1)*.155;
      // The vertex shader turns the strands about this local Y axis.
      out.set([r*Math.cos(angle),(v-.5)*.87,r*Math.sin(angle)],i*3);
      for(let k=0;k<3;k++)out[i*3+k]+=(rand()+rand()-1)*(rung ? .009 : .023);
    }else{
      const r=.49*u;
      const a=u*5+i%3*2.0944+(rand()+rand()-1)*.55;
      out.set([r*Math.cos(a),(rand()+rand()-1)*(.08-.056*u),r*Math.sin(a)],i*3);
    }
  }
  return out;
}

// Bin points by azimuth and height. Nearby points travel together instead of
// collapsing through the origin when a shape dissolves.
export function distribute(points){
  const n=points.length/3, keys=new Uint16Array(n), bins=new Uint32Array(4096);
  for(let i=0;i<n;i++){
    const j=i*3;
    const angle=(Math.atan2(points[j+2],points[j])/Math.PI+1)*.5;
    const key=Math.min(63,Math.floor(clamp(points[j+1]+.5)*64))*64+Math.min(63,Math.floor(angle*64));
    keys[i]=key;
    bins[key]++;
  }
  let start=0;
  for(let i=0;i<bins.length;i++){
    const end=start+bins[i];bins[i]=start;start=end;
  }
  const result=new Float32Array(points.length);
  for(let i=0;i<n;i++){
    const j=3*bins[keys[i]]++;
    result[j]=points[i*3];result[j+1]=points[i*3+1];result[j+2]=points[i*3+2];
  }
  return result;
}
