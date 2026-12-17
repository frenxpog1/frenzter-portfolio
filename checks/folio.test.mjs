import test from 'node:test';
import assert from 'node:assert/strict';
import {cloud,names} from '../src/folio/forms.js';
import {SELECTED_WORK,startManilaClock} from '../src/shared/portfolioData.js';

test('the Manila clock can start before the project list renders',()=>{
  const label={};
  const stop=startManilaClock(label);
  try{
    assert.match(label.textContent,/^\d{2}:\d{2}:\d{2} PHT$/);
  }finally{stop()}
});

test('all seven particle buffers are deterministic, finite and fit the camera',()=>{
  assert.deepEqual(names,['Knight','Trefoil','Harmonic','Helix','Galaxy','FP','Wings']);
  for(const i of names.keys()){
    const points=cloud(i,36000);
    assert.equal(points.length,108000);
    assert.deepEqual(points.slice(0,300),cloud(i,100));
    for(let j=0;j<points.length;j+=3){
      assert.ok(Math.hypot(points[j],points[j+1],points[j+2])+.011<.59,names[i]);
    }
  }
});
test('every case has a working initial example and destination',()=>{
  for(const p of SELECTED_WORK){
    assert.ok(p.examples[0][1] && p.prompt);
    assert.ok(p.links.length);
    assert.ok(p.secondaryAction.url.startsWith('https://'));
  }
});
test('Likoliko separates the pronunciation prototype from the public review simulation',()=>{
  const study=SELECTED_WORK.find(p=>p.key==='likoliko');
  assert.equal(study.secondaryAction.label,'Prototype');
  assert.equal(study.secondaryAction.url,'https://likoliko-v3.vercel.app/');
  assert.equal(study.reviewAction.url,'https://confusable-drugs.vercel.app/demo.html');
  assert.ok(study.links.some(([,url])=>url===study.reviewAction.url));
  assert.match(study.summary,/JavaScript/);
  assert.match(study.posters,/AILRIC 2027 Student Research Workshop/);
});

import {readFileSync} from 'node:fs';
import {RUY_LOPEZ_MOVES,computeBoardState} from '../src/shared/portfolioData.js';

test('navigation, project links and replay controls use icons independent of emoji fonts',()=>{
  const files=['index.html','src/folio/work.js','src/folio/chess.js','src/folio/site.css','src/shared/portfolioData.js'];
  const markup=files.map(file=>readFileSync(file,'utf8')).join('\n');
  assert.doesNotMatch(markup,/[\u2190-\u21ff\uFE0F\u25b6\u25b7\u25c0\u23f8]/u);
  const icons=[...markup.matchAll(/<svg class="arrow"([^>]*)><use href="#(arrow-[a-z]+)"/g)];
  assert.ok(icons.length>0);
  for(const [,attributes,id] of icons){
    assert.match(attributes,/aria-hidden="true"/);
    assert.ok(markup.includes('<symbol id="'+id+'"'),id);
  }
});

test('the project scenes and navigation replace the gallery and manual shape controls',()=>{
  const html=readFileSync('index.html','utf8');
  const source=readFileSync('src/folio/main.js','utf8');
  const ids=new Set([...html.matchAll(/ id="([^"]+)"/g)].map(m=>m[1]));
  for(const [,target] of html.matchAll(/href="#([^"]+)"/g))assert.ok(ids.has(target),target);
  for(const id of ['piece','chess3d','chess-auto','stars','air','back','forward','copy','sound','motion','work','projects','name','archive','study','close'])assert.ok(ids.has(id),id);
  for(const id of ['reel','reel-auto','gallery','list','explore','studio','prev','next','timeline','zoom'])assert.ok(!ids.has(id),id);
  const work=readFileSync('src/folio/work.js','utf8');
  for(const binding of ['href="#${p.key}"','id="${p.key}"','data-case="${p.key}"'])assert.ok(work.includes(binding),binding);
  for(const [,id] of source.matchAll(/\$\('#([a-z-]+)'\)/g))assert.ok(ids.has(id),id);
  assert.equal(new Set(SELECTED_WORK.map(p=>p.key)).size,4);
});
test('chess replay preserves all 32 pieces and the expected target on every move',()=>{
  const index=s=>(8-Number(s[1]))*8+s.charCodeAt(0)-97;
  RUY_LOPEZ_MOVES.forEach(([a,b],i)=>{
    const before=computeBoardState(i).board;
    const {board,from,to}=computeBoardState(i+1);
    assert.equal(from,index(a));assert.equal(to,index(b));
    assert.equal(board[to],before[from]);assert.equal(board[from],' ');
    assert.equal(board.filter(v=>v!==' ').length,32);
  });
});

test('MPL separates multi-role play and the jungle main from the model’s historical results',()=>{
  const mpl=SELECTED_WORK.find(p=>p.key==='mpl');
  assert.match(mpl.summary,/308 stars in Mobile Legends/);
  assert.match(mpl.summary,/multiple roles with jungle as my main/);
  assert.match(mpl.story,/local, national and global leaderboards with different heroes/);
  assert.match(mpl.intro,/3,492 series/);
  assert.match(mpl.intro,/14 more winners than Elo/);
  assert.equal(mpl.metric,mpl.examples[0][3].toFixed(2)+'%');
});
