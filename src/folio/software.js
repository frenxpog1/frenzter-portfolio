// A low-power canvas path for machines without WebGL 2. Keep the same camera,
// orbit transforms and seven buffers. Only the drawing technique changes.
import {Matrix4,Vector3} from 'three';

const TAU=2*Math.PI;
const unit=v=>Math.max(0,Math.min(1,v));
export function particleRenderer(canvas){
  const c=canvas.getContext('2d',{alpha:true});
  if(!c)throw new Error('Canvas 2D unavailable');
  const projection=new Matrix4(),matrix=new Matrix4();
  const point=new Vector3();
  let side=0,half=0,px=0;
  const size=(w)=>{
    side=canvas.width=canvas.height=Math.min(w,920);
    half=side*.5;px=side/740;
  };
  size(canvas.width);
  function render(scene,camera){
    scene.updateMatrixWorld();
    camera.updateMatrixWorld();
    projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
    c.clearRect(0,0,side,side);
    const [rig,...paths]=scene.children;
    const field=rig.children[1];
    const {uWeights,uClock,uTint,uEnergy,uPulse,uGlass,uSolid}=field.material.uniforms;
    const tint=uTint.value,time=uClock.value,w=uWeights.value,energy=uEnergy.value;
    const rgb=[tint.x,tint.y,tint.z].map(v=>Math.round(v*200+55));
    const blue='rgb('+rgb.join(',')+')';
    for(const path of paths){
      const line=path.children[0],tail=path.children[1];
      c.beginPath();c.globalAlpha=.48;c.strokeStyle=blue;c.lineWidth=Math.max(.7,px);
      matrix.multiplyMatrices(projection,line.matrixWorld);
      const points=line.geometry.attributes.position;
      for(let i=0;i<points.count;i+=2){
        point.fromBufferAttribute(points,i).applyMatrix4(matrix);
        c.lineTo(half*(1+point.x),half*(1-point.y));
      }
      c.closePath();c.stroke();
      matrix.multiplyMatrices(projection,tail.matrixWorld);
      c.fillStyle='#eefcff';
      for(let i=0;i<96;i+=3){
        point.fromBufferAttribute(tail.geometry.attributes.position,i).applyMatrix4(matrix);
        const x=half*(1+point.x),y=half*(1-point.y);
        c.globalAlpha=(1-i/96)**2;
        if(!i){
          const glow=c.createRadialGradient(x,y,0,x,y,16*px);
          glow.addColorStop(0,'#fcffff');glow.addColorStop(.2,blue);glow.addColorStop(1,'#609bff00');
          c.fillStyle=glow;c.fillRect(x-16*px,y-16*px,px*32,px*32);c.fillStyle='white';
          c.fillRect(x-9*px,y-.5,18*px,1);c.fillRect(x-.5,y-9*px,1,18*px);
        }
        c.fillRect(x-px,y-px,px*2,px*2);
      }
    }
    matrix.multiplyMatrices(projection,field.matrixWorld);
    const m=matrix.elements;
    const attrs=Object.values(field.geometry.attributes);
    const active=[];
    for(let j=0;j<w.length;j++)if(w[j]>0)active.push(j);
    const clock=time*1.05,sh=Math.sin(clock),ch=Math.cos(clock);
    const angle=-.53-.1*Math.sin(time*.59),sg=Math.sin(angle),cg=Math.cos(angle);
    const glass=uGlass.value,solid=uSolid.value;
    c.globalAlpha=.8;
    const shades=Array.from({length:16},(_,i)=>{
      const level=i/15;
      const colors=rgb.map((channel,j)=>{
        const tone=channel*.78+level*210-84;
        return Math.round(Math.min(255,Math.max(0,tone+glass*88*Math.sin(level*6+time+2*j))));
      });
      return 'rgba('+colors.join(',')+','+(.2+level*.78)+')';
    });
    for(let i=0;i<attrs[0].count;i++){
      const k=3*i;
      let x=0,y=0,z=0;
      for(const j of active){
        const a=attrs[j].array;
        let u=a[k],v=a[k+1],q=a[k+2];
        if(j===3){
          const turned=u*ch-q*sh;
          q=u*sh+q*ch;
          u=turned*.86782+v*.49688;
          v=-turned*.49688+v*.86782;
        }else if(j===4){
          const turn=time*(.21+.05/(.18+Math.sqrt(u*u+q*q)));
          const sn=Math.sin(turn),cs=Math.cos(turn);
          const xx=u*cs-q*sn,zz=u*sn+q*cs;
          const yy=v*cg-zz*sg;
          q=v*sg+zz*cg;
          u=xx*.93233-yy*.36162;v=xx*.36162+yy*.93233;
        }
        x+=u*w[j];y+=v*w[j];z+=q*w[j];
      }
      const seed=i*.618034%1;
      if(energy>.001){
        const a=energy*(1.7+y*4+.45*Math.sin(y*9+time*1.6));
        const s=Math.sin(a),t=Math.cos(a);
        const xx=x*t-z*s;
        z=x*s+z*t;
        const scatter=energy*(.025+.13*(i*.4123%1));
        x=xx+Math.sin(i*2.398)*scatter;
        y+=Math.cos(i*1.08)*scatter;
        z+=Math.cos(i*2.398)*scatter;
      }
      if(uPulse.value){
        const spread=1+uPulse.value*(.17+seed*.64);
        x*=spread;y*=spread;z*=spread;
      }
      const f=half/(m[3]*x+m[7]*y+m[11]*z+m[15]);
      const sx=half+(m[0]*x+m[4]*y+m[8]*z+m[12])*f;
      const sy=half-(m[1]*x+m[5]*y+m[9]*z+m[13])*f;
      const depth=(.5-(m[2]*x+m[6]*y+m[10]*z+m[14])*f/side)*29-.66;
      const line=Math.sin(124*y+Math.sin(x*9+time)*2-time);
      const light=unit(.21+seed*.38+depth*1.2+solid*.28*line+.1*Math.cos(i+time*1.7));
      c.fillStyle=shades[Math.round(light*15)];
      const r=Math.max(.93,px*(.97+seed*1.43+solid*.44));
      c.fillRect(sx-r/2,sy-r/2,r,r);
    }
    c.globalAlpha=1;
  }
  return {debug:{},setSize:size,render,dispose(){}};
}
