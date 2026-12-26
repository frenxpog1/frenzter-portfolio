import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync, existsSync } from 'node:fs';
import {
  buildForm,
  projectionScale,
  buildThreeGeometry,
  buildMorphCloudDataset,
  buildChessPieceGeometry,
  buildPilotWingGeometry,
} from '../src/shared/proceduralForms.js';
import { SELECTED_WORK, MORE_PROJECTS, RUY_LOPEZ_MOVES, computeBoardState } from '../src/shared/portfolioData.js';

test('all required static assets and entry pages exist', () => {
  const requiredPublic = [
    'public/assets/fp.svg',
    'public/assets/pilot.svg',
    'public/assets/knight.webp',
    'public/assets/knot.webp',
    'public/assets/harmonic.webp',
    'public/assets/social.jpg',
    'public/assets/geist-latin.woff2',
    'public/assets/geist-mono-latin.woff2',
    'Frenzter-Padal-Resume.pdf',
  ];
  for (const file of requiredPublic) {
    assert.ok(statSync(file).size > 0, `Missing or empty: ${file}`);
  }
  for (const asset of ['knight', 'knot', 'harmonic']) {
    assert.equal(readFileSync(`public/assets/${asset}.webp`).toString('ascii', 8, 12), 'WEBP');
  }
  assert.equal(readFileSync('Frenzter-Padal-Resume.pdf').toString('ascii', 0, 5), '%PDF-');

  {
    const entry = 'index.html';
    assert.ok(existsSync(entry), `Missing entry: ${entry}`);
    const html = readFileSync(entry, 'utf8');
    const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
    assert.equal(new Set(ids).size, ids.length, `Duplicate IDs in ${entry}`);
  }
});

test('portfolio data keeps authentic MPL totals and project invariants', () => {
  assert.equal(SELECTED_WORK.length, 4);
  assert.equal(MORE_PROJECTS.length, 4);
  const featured = SELECTED_WORK.find(p => p.key === 'aquaruse');
  assert.equal(featured.secondaryAction.url, 'https://github.com/frenxpog1/aquaruse');
  assert.ok(featured.examples.some(([, , note]) => note.includes('₱50')));
  assert.equal(new Set([...SELECTED_WORK, ...MORE_PROJECTS].map(p => p.name)).size, 8);
  const mpl = SELECTED_WORK.find((p) => p.key === 'mpl');
  const leagues = mpl.examples.filter(([k]) => ['PH', 'ID', 'MY', 'SG'].includes(k));
  assert.equal(leagues.length, 4);
  let totalCorrect = 0;
  let totalSeries = 0;
  for (const [, text] of leagues) {
    const m = text.match(/([0-9.]+)% · ([\d,]+) of ([\d,]+) correct/);
    assert.ok(m);
    const n = Number(m[2].replace(',', ''));
    const d = Number(m[3].replace(',', ''));
    assert.equal(((100 * n) / d).toFixed(2), m[1]);
    totalCorrect += n;
    totalSeries += d;
  }
  assert.deepEqual([totalCorrect, totalSeries], [2289, 3492]);
});

for (let i = 0; i < 3; i++) {
  test(`procedural mesh ${i} has finite coordinates, valid indices and no clipping`, () => {
    const { points, faces } = buildForm(i);
    const n = points.length / 7;
    assert.ok(n > 1000 && n < 65536 && Number.isInteger(n));
    assert.ok(points.every(Number.isFinite));
    assert.ok(faces.length % 3 === 0 && faces.every((k) => k < n));
    for (let j = 0; j < points.length; j += 7) {
      assert.ok(Math.hypot(points[j], points[j + 1] - 0.5, points[j + 2]) * projectionScale < 1);
    }
    const geo = buildThreeGeometry(i);
    assert.equal(geo.attributes.position.count, n);
  });
}

test('GPU morph cloud dataset has identical finite point counts across all 3 forms', () => {
  const ds = buildMorphCloudDataset(1500);
  assert.equal(ds.shapes.length, 3);
  for (const shape of ds.shapes) {
    assert.equal(shape.pos.length, 1500 * 3);
    assert.equal(shape.norm.length, 1500 * 3);
    assert.ok(shape.pos.every(Number.isFinite));
  }
  assert.equal(ds.seeds.length, 1500 * 3);
});

test('3D chess piece geometries, Ruy Lopez state, and pilot wing build cleanly', () => {
  for (const ch of ['p', 'r', 'n', 'b', 'q', 'k']) {
    const geo = buildChessPieceGeometry(ch);
    assert.ok(geo.attributes.position.count > 100, `Expected geometry for ${ch}`);
  }
  const wing = buildPilotWingGeometry();
  assert.ok(wing.attributes.position.count > 100);
  const state = computeBoardState(RUY_LOPEZ_MOVES.length);
  assert.equal(state.board.length, 64);
});
