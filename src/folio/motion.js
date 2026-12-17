import {clamp, smooth, wrap} from './forms.js';

// All elapsed times are in seconds of visible, playing time. Neither a dialog
// nor a sleeping tab advances the scene on the visitor's behalf.
export function createClock(){
  let last=null, time=0;
  return {
    reset(){last=null},
    read(now,playing){
      const dt=playing && last!==null ? Math.min(.12,Math.max(0,(now-last)/1000)) : 0;
      last=playing?now:null;
      time+=dt;
      return {dt,time};
    }
  };
}

export class ShapeShow {
  constructor(count,order=Array.from({length:count},(_,i)=>i)){
    this.count=count;
    this.order=order;
    this.step=0;
    this.index=0;
    this.hold=5.6;
    this.elapsed=0;
    this.blend=1;
    this.duration=1.55;
    this.weights=new Float32Array(count);
    this.weights[0]=1;
    this.origin=this.weights.slice();
  }
  select(index,animate=true,automatic=false){
    this.origin.set(this.weights);
    this.index=wrap(index,this.count);
    if(!automatic)this.step=this.order.indexOf(this.index);
    this.blend=animate && this.weights[this.index]!==1 ? 0 : 1;
    this.duration=automatic ? 1.65 : 1.05;
    this.elapsed=0;
    this.hold=(this.index===0 ? 5.6 : 4.2)+(automatic?0:1.2);
    this.update();
  }
  update(){
    const f=smooth(this.blend);
    for(let i=0;i<this.count;i++)this.weights[i]=this.origin[i]*(1-f)+(i===this.index?f:0);
  }
  tick(dt,canAdvance){
    if(this.blend<1){
      this.blend=clamp(this.blend+dt/this.duration);
      this.update();
    }else if(canAdvance){
      this.elapsed+=dt;
      if(this.elapsed>=this.hold){
        this.step=wrap(this.step+1,this.order.length);
        this.select(this.order[this.step],true,true);
      }
    }
  }
}

export function strongest(weights){
  let best=0;
  for(let i=1;i<weights.length;i++)if(weights[i]>weights[best])best=i;
  return best;
}

// A visitor can take over the chess replay at any point.
export class Replay {
  constructor(count,interval){
    this.count=count;this.interval=interval;
    this.index=0;this.elapsed=0;this.auto=true;
  }
  go(target,manual=true){
    this.index=wrap(target,this.count);
    this.elapsed=0;
    if(manual)this.auto=false;
  }
  tick(dt,active=true){
    if(!active||!this.auto)return false;
    this.elapsed+=dt;
    if(this.elapsed<this.interval)return false;
    this.go(this.index+1,false);
    return true;
  }
  get progress(){return clamp(this.elapsed/this.interval)}
}
