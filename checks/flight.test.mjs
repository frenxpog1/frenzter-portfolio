import test from 'node:test';
import assert from 'node:assert/strict';
import {names} from '../src/folio/forms.js';
import {ShapeShow} from '../src/folio/motion.js';
import {scenes,openingOrder,flightPath,stopsFor} from '../src/folio/flight.js';
import {SELECTED_WORK} from '../src/shared/portfolioData.js';

function layout(mobile=false){
  const [w,h]=mobile?[390,844]:[1280,800];
  const view={w,h,mobile,end:(scenes.length-1)*h};
  const boxes=scenes.map((s,i)=>({
    top:i*h, cx:mobile?w*.5:i%2?w*.27:w*.73,
    cy:i*h+(mobile?(i?240:435):h*.5),
    width:w*(mobile?.88:.43),height:mobile?(i?310:350):h*.7
  }));
  const stops=stopsFor(boxes,view);
  const show=new ShapeShow(names.length,openingOrder);
  const frame=(y,t=0,paused=false)=>flightPath(view,stops,y,t,show.weights,paused);
  return {view,boxes,stops,show,frame};
}

test('the opening returns to the knight between every other sculpture',()=>{
  const {show}=layout();
  const visited=[show.index];
  for(let i=0;i<60*90 && visited.length<=openingOrder.length;i++){
    show.tick(1/60,true);
    if(visited.at(-1)!==show.index)visited.push(show.index);
  }
  assert.deepEqual(visited,[...openingOrder,0]);
  assert.deepEqual(new Set(visited),new Set(names.keys()));
  assert.ok(visited.every((v,i)=>i%2?v!==0:v===0));
});

for(const mobile of [false,true]){
  const group=mobile?'phone':'desktop';
  test(group+' project links land on the intended shape and alternate sides',()=>{
    const {view,stops,frame}=layout(mobile);
    assert.deepEqual(scenes.slice(1,5).map(s=>s.id),SELECTED_WORK.map(p=>p.key));
    assert.equal(stops[0].scroll,0);
    assert.equal(stops.at(-1).scroll,view.end);
    stops.forEach(({scroll},i)=>{
      if(i)assert.ok(scroll>stops[i-1].scroll);
      const f=frame(scroll);
      assert.equal(f.index,i);
      assert.equal(f.weights[scenes[i].form],1);
      assert.deepEqual(f.tint,scenes[i].tint);
      assert.equal(f.opacity,i===6?0:1);
      if(i>0&&i<5)assert.equal(f.x<view.w/2,i%2===1);
    });
  });

  test(group+' idle motion changes direction, respects the text area and can stop',()=>{
    const {view,boxes,frame}=layout(mobile);
    const arc=Array.from({length:100},(_,i)=>frame(0,i/10));
    const x=arc.map(f=>f.x);
    assert.ok(Math.max(...x)-Math.min(...x)>.07*view.w);
    assert.ok(x[18]>x[0]&&x[61]<x[0]&&x[99]>x[0]);
    if(mobile)for(const f of arc){
      assert.ok(f.side<=boxes[0].height*1.22);
      assert.ok(Math.abs(f.y-boxes[0].cy)+f.side*.35 < boxes[0].height/2);
    }
    for(let y=0;y<=view.end;y+=49){
      assert.deepEqual(frame(y,0,true),frame(y,200,true));
      assert.equal(Math.max(...frame(y,1,true).weights),1);
    }
  });

  test(group+' scrolling mid-morph and reversing preserves the opening and particle weights',()=>{
    const {view,frame,show,stops}=layout(mobile);
    for(const target of names.keys()){
      show.select(target);show.tick(.41,false);
      const before=show.weights.slice();
      assert.deepEqual(frame(0).weights,before);
      const step=5;
      let prev=frame(0);
      for(let y=step;y<view.end;y+=step){
        const f=frame(y);
        assert.ok(Math.abs(f.weights.reduce((s,n)=>s+n,0)-1)<1e-6);
        assert.ok(f.weights.every(n=>n>=0&&n<=1));
        assert.ok(f.side>0&&f.opacity>=0&&f.opacity<=1);
        assert.ok(Math.hypot(f.x-prev.x,f.y-prev.y)<(mobile?45:32),group+' jump at '+y);
        prev=f;
      }
      for(let i=stops.length-1;i>0;i--)assert.equal(frame(stops[i].scroll).weights[scenes[i].form],1);
      assert.deepEqual(frame(0).weights,before);
      assert.deepEqual(show.weights,before);
    }
  });
}

test('desktop crossings bank and arc in alternating directions',()=>{
  const {stops,frame}=layout();
  for(let i=0;i<4;i++){
    const a=frame(stops[i].scroll),b=frame(stops[i+1].scroll);
    const m=frame((stops[i].scroll+stops[i+1].scroll)/2);
    const direction=i%2?1:-1;
    assert.equal(Math.sign(m.bank),direction);
    assert.ok(Math.abs(m.x-(a.x+b.x)/2)<1);
    assert.ok((m.y-(a.y+b.y)/2)*direction>65);
    assert.ok(m.side<Math.max(a.side,b.side)*.91);
  }
});

import {readFileSync} from 'node:fs';
import {stackedLayout} from '../src/folio/horizon.js';

test('the background and page agree on the narrow layout and give the short phone a full-width stage',()=>{
  const css=readFileSync('src/folio/site.css','utf8');
  assert.ok(css.includes('@media'+stackedLayout+'{'));
  assert.ok(css.includes('@media(min-width:560px) and (max-height:560px)'));
});

test('the portfolio keeps direct contact links without an availability badge',()=>{
  const html=readFileSync('index.html','utf8');
  assert.doesNotMatch(html,/open to internships|class="[^"]*\bstatus\b/i);
  assert.doesNotMatch(readFileSync('src/folio/site.css','utf8'),/\.status\b/);
  assert.match(html,/<a class="talk" href="#contact"/);
  assert.match(html,/href="mailto:/);
});
