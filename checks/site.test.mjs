import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { buildForm, projectionScale } from '../forms.mjs';
const html=readFileSync('index.html','utf8');
const code=readFileSync('site.js','utf8');

test('all local files and anchors exist',()=>{
  const ids=[...html.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(new Set(ids).size,ids.length);
  for(const [,path] of html.matchAll(/(?:href|src)="([^"]+)"/g)){
    if(path.startsWith('#')) assert.ok(ids.includes(path.slice(1)),path);
    else if(path.startsWith('./')) assert.ok(statSync(path).size>0,path);
    else assert.match(path,/^(https:\/\/|mailto:)/);
  }
  for(const asset of ['knight','knot','harmonic']){
    assert.equal(readFileSync('assets/'+asset+'.webp').toString('ascii',8,12),'WEBP');
  }
  assert.equal(readFileSync('Frenzter-Padal-Resume.pdf').toString('ascii',0,5),'%PDF-');
});

test('all case links work as real links without scripts',()=>{
  const cases=[...html.matchAll(/data-case="([a-z]+)" href="(https:[^"]+)"/g)];
  assert.equal(new Set(cases.map(m=>m[1])).size,4);
  for(const [,key] of cases) assert.ok(code.includes(key+':{'));
  assert.doesNotMatch(html+code,/href="https:\/\/github.com\/frenxpog1\/(likoliko-v3|piloters)["/]|admin-dashboard|tinig-studio\.vercel\.app/);
});

test('pre-match benchmark totals match the four league rows',()=>{
  const rows=[...code.matchAll(/'(PH|ID|MY|SG)','([0-9.]+)% · ([\d,]+) of ([\d,]+) correct','Elo got (\d+) right/g)];
  assert.equal(rows.length,4);
  let correct=0,count=0,elo=0;
  for(const [,,pct,n,m,e] of rows){
    const total=Number(m.replace(',',''));
    assert.equal((100*Number(n)/total).toFixed(2),pct);
    correct+=Number(n);count+=total;elo+=Number(e);
  }
  assert.deepEqual([correct,count,elo],[2289,3492,2275]);
  assert.ok(html.includes((100*correct/count).toFixed(2)));
});
for(let i=0;i<3;i++)test('mesh '+i+' has finite coordinates, valid indices and no clipping',()=>{
  const {points,faces}=buildForm(i);
  const n=points.length/7;
  assert.ok(n>1000 && n<65536 && Number.isInteger(n));
  assert.ok(points.every(Number.isFinite));
  assert.ok(faces.length%3===0 && faces.every(k=>k<n));
  for(let j=0;j<points.length;j+=7){
    assert.ok(Math.hypot(points[j],points[j+1]-.5,points[j+2])*projectionScale < 1);
  }
});
