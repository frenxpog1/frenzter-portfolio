import {clamp,colors,names,smooth} from './forms.js';

// Use the knight as the recurring signature between each pair of abstractions.
export const openingOrder=[0,1,0,4,0,2,0,3,0,6,0,5];

// The opening may be midway through any morph when the visitor scrolls.
// Subsequent landings are stable, including when jumping straight to a link.
export const scenes=[
  {id:'home',form:0,tint:colors[0],size:1},
  {id:'likoliko',form:2,tint:[1,.46,.22],size:.94},
  {id:'mpl',form:4,tint:[.45,1,.64],size:1.03},
  {id:'piloters',form:6,tint:[.22,.6,1],size:.96},
  {id:'aquaruse',form:3,tint:[.18,.88,.8],size:.94},
  {id:'archive',form:1,tint:[.52,.47,1],size:.69},
  {id:'about',form:0,tint:[.34,.62,1],size:.36},
  {id:'contact',form:5,tint:[.24,.52,1],size:.91}
];

const mix=(a,b,t)=>a+(b-a)*t;
const ease=(x,a,b)=>smooth(clamp((x-a)/(b-a)));

// Each stop is measured in document space so changes in font metrics,
// wrapping, mobile browser chrome and the project text can't desync a turn.
export function stopsFor(boxes,viewport){
  let last=-1;
  return boxes.map(({cx,cy,top,width,height},i)=>{
    const {mobile,h,end}=viewport;
    const target=mobile?top-h*.028:cy-h*(i===1?.576:.515);
    const scroll=i===0?0:i===boxes.length-1?end:Math.max(last+1,Math.min(end-1,target));
    last=scroll;
    const swing=i===0||i===6||i===7?0:(i%2?-1:1)*Math.min(width*.071,32);
    // Allow for the bottom of the pedestal at the low point of its arc.
    const side=mobile ? (i===0?Math.min(width*1.16,height*1.22):Math.min(width*1.2,height*1.38))
      : Math.min(width*1.42,h*1.005);
    return {cx:cx+(mobile?swing:0),cy,scroll,side};
  });
}

export function flightPath(view,stops,scroll,time,opening,still=false){
  const {w,h,mobile}=view;
  let i=0;
  while(i<stops.length-2 && scroll>=stops[i+1].scroll)i++;
  const a=stops[i],b=stops[i+1];
  const raw=clamp((scroll-a.scroll)/Math.max(1,b.scroll-a.scroll));
  const s=scenes[i],next=scenes[i+1];
  // The next mobile illustration is already in view by the time the
  // visitor has scrolled half a screen. Hand it off earlier than on desktop.
  const start=i===0?.29:.18;
  const end=i===0?.64:.52;
  const wave=still?Number(raw>=(mobile?(start+end)/2:.5)):
    mobile?ease(raw,start,end):ease(raw,.12,.88);
  const blend=still?wave:mobile?ease(wave,.04,.96):ease(raw,.29,.71);
  const crossing=4*wave*(1-wave);
  const direction=mobile?(i%2?1:-1):Math.sign(b.cx-a.cx)||1;
  const hero=i===0?1-wave:0;
  const weights=new Float32Array(names.length);
  if(i===0)weights.set(opening);
  else weights[s.form]=1;
  for(let n=0;n<weights.length;n++)weights[n]*=1-blend;
  weights[next.form]+=blend;
  const from=i===0?[0,1,2].map(k=>opening.reduce((v,p,j)=>v+p*colors[j][k],0)):s.tint;
  const tint=from.map((v,k)=>mix(v,next.tint[k],blend));

  const phase=.77*time;
  // Two harmonics produce rounded, alternating turns, with a faster vertical
  // beat so the sculpture traces a shallow figure eight while the page rests.
  const drift=still?0:(Math.sin(phase)-.105*Math.sin(phase*3))*.91;
  const lift=still?0:Math.sin(2*phase+.45);
  const scale=mix(s.size,next.size,wave);
  const side=mix(a.side,b.side,wave)*scale*(1-crossing*(mobile?.34:.16));
  const board=mix(i===6?1:0,i+1===6?1:0,wave);
  const offset=(mobile?.042+.043*hero:.021+.025*hero)*w;
  let x=mix(a.cx,b.cx,wave)+drift*offset*(1-board);
  let y;
  if(mobile){
    // On narrow displays the art stays in its own band above the copy.
    // It curls around the edge of the text when changing sides.
    y=mix(a.cy,b.cy,wave)-scroll;
    x+=direction*w*.325*crossing;
    if(!crossing)x=Math.min(w-side*.305,Math.max(side*.305,x));
  }else{
    const arch=direction*h*(.108+.055*Math.cos(Math.PI*wave));
    y=mix(a.cy-a.scroll,b.cy-b.scroll,wave)+crossing*arch;
  }
  y+=lift*Math.min(side*.044,h*.036)*(1-board);
  const bank=still?0:drift*.075+direction*crossing*.4;
  const opacity=(1-board)*(1-(mobile?.86:.1)*crossing);
  return {x,y,side,bank,opacity,hero,weights,tint,crossing,board,index:i+(raw>.5?1:0)};
}
