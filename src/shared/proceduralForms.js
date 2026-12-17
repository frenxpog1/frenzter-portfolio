import * as THREE from 'three';

const { sin, cos, PI, exp, pow, hypot, sqrt } = Math;
const TAU = 2 * PI;
export const projectionScale = 1.72;

function section(keys, t) {
  const p = t * (keys.length - 1);
  const i = Math.min(keys.length - 2, Math.floor(p));
  const f = p - i;
  const a = keys[Math.max(i - 1, 0)];
  const b = keys[i];
  const c = keys[i + 1];
  const d = keys[Math.min(i + 2, keys.length - 1)];
  return b.map(
    (v, k) =>
      v +
      0.5 *
        f *
        (c[k] -
          a[k] +
          f * (2 * a[k] - 5 * v + 4 * c[k] - d[k] + f * (3 * (v - c[k]) + d[k] - a[k])))
  );
}

function unit(x, y, z) {
  const k = 1 / (hypot(x, y, z) || 1);
  return [x * k, y * k, z * k];
}

function normal(a, b, c, d) {
  const x = b[0] - a[0],
    y = b[1] - a[1],
    z = b[2] - a[2];
  const i = d[0] - c[0],
    j = d[1] - c[1],
    k = d[2] - c[2];
  return unit(y * k - z * j, z * i - x * k, x * j - y * i);
}

export function buildForm(shape = 0) {
  const vertices = [];
  const triangles = [];

  function surface(rows, cols, fn, tone = 1, wrap = false) {
    const start = vertices.length / 7;
    const points = [];
    for (let j = 0; j <= rows; j++) {
      const row = [];
      for (let i = 0; i < cols; i++) row.push(fn(j / rows, (i * TAU) / cols));
      points.push(row);
    }
    for (let j = 0; j <= rows; j++) {
      const before = points[j - 1] || points[wrap ? rows - 1 : 0];
      const after = points[j + 1] || points[wrap ? 1 : rows];
      for (let i = 0; i < cols; i++) {
        const ii = (i + 1) % cols;
        const n = normal(before[i], after[i], points[j][(i + cols - 1) % cols], points[j][ii]);
        vertices.push(...points[j][i], ...n, tone);
        if (j < rows) {
          const p = start + j * cols + i;
          const q = start + j * cols + ii;
          triangles.push(p, p + cols, q, q, p + cols, q + cols);
        }
      }
    }
  }

  function lathe(profile, segments = 3, cols = 100) {
    surface((profile.length - 1) * segments, cols, (t, a) => {
      const [y, r] = section(profile, t);
      return [r * cos(a), y, r * sin(a)];
    });
  }

  function loft(keys, rows, cols, tone, style) {
    surface(
      rows,
      cols,
      (t, a) => {
        const [x, y, rx, ry, rz, z = 0] = section(keys, t);
        const ca = cos(a),
          sa = sin(a);
        const p = [x + rx * ca, y + ry * ca, z + rz * sa];
        return style ? style(p, t, ca, sa) : p;
      },
      tone
    );
  }

  function oval(x, y, z, rx, ry, rz, lean, tone = 1) {
    surface(
      16,
      24,
      (t, a) => {
        const b = (t - 0.5) * 3.135,
          u = rx * cos(a) * cos(b),
          v = ry * sin(b);
        return [x + u * cos(lean) - v * sin(lean), y + u * sin(lean) + v * cos(lean), z + rz * sin(a) * cos(b)];
      },
      tone
    );
  }

  if (shape === 0) {
    lathe([
      [0.018, 0.01], [0.018, 0.26], [0.019, 0.306], [0.027, 0.32], [0.04, 0.324], [0.051, 0.321],
      [0.061, 0.31], [0.065, 0.309], [0.07, 0.313], [0.078, 0.312], [0.082, 0.305], [0.083, 0.298],
      [0.09, 0.299], [0.11, 0.292], [0.131, 0.274], [0.146, 0.25], [0.152, 0.234], [0.155, 0.232],
      [0.163, 0.24], [0.173, 0.238], [0.179, 0.228], [0.183, 0.22], [0.188, 0.221], [0.192, 0.238],
      [0.201, 0.249], [0.215, 0.25], [0.225, 0.241], [0.229, 0.22], [0.23, 0.01],
    ]);
    loft(
      [
        [0, 0.208, 0.215, 0, 0.2], [0.002, 0.236, 0.217, 0, 0.194], [0.012, 0.288, 0.207, 0.012, 0.162],
        [0.048, 0.352, 0.187, 0.028, 0.14], [0.081, 0.429, 0.166, 0.032, 0.119], [0.098, 0.507, 0.153, 0.032, 0.106],
        [0.093, 0.577, 0.142, 0.028, 0.101], [0.066, 0.65, 0.148, 0.034, 0.106], [0.018, 0.719, 0.138, 0.06, 0.101],
        [-0.036, 0.775, 0.114, 0.071, 0.097], [-0.085, 0.82, 0.078, 0.067, 0.083], [-0.132, 0.846, 0.044, 0.046, 0.057],
        [-0.164, 0.858, 0.003, 0.005, 0.007],
      ],
      108,
      88,
      1,
      (p, t, c) => {
        const groove = exp(-pow((c - 0.18 + 0.43 * sin(5 * t)) / 0.2, 2));
        p[2] *= 1 + (0.1 * groove - 0.048 * sin(9 * c - 4 * t)) * sin(t * PI);
        return p;
      }
    );
    const crest = [
      [-0.14, 0.888, 0.007, 0.022], [-0.075, 0.884, 0.036, 0.047], [0.012, 0.855, 0.068, 0.077],
      [0.09, 0.802, 0.087, 0.09], [0.158, 0.725, 0.091, 0.097], [0.211, 0.63, 0.082, 0.098],
      [0.24, 0.524, 0.072, 0.097], [0.255, 0.414, 0.061, 0.09], [0.25, 0.32, 0.041, 0.066],
      [0.227, 0.235, 0.006, 0.018],
    ];
    for (let k = 0; k < 16; k++) {
      const u = k / 16,
        v = (k + 1) / 16;
      const [x, y, h, w] = section(crest, u),
        [X, Y, H, W] = section(crest, v);
      const dx = X - x,
        dy = Y - y,
        sc = 1 / hypot(dx, dy),
        nx = -dy * sc,
        ny = dx * sc;
      const r = (h + H) / 2,
        z = (w + W) / 2;
      loft(
        [
          [x - nx * 0.044 + dx * 1.5, y - ny * 0.044 + dy * 1.5, dx * 0.72, dy * 0.72, z * 0.72],
          [x + dx * 0.83, y + dy * 0.83, dx * 0.71, dy * 0.71, z],
          [x + nx * r * 0.42 + dx * 0.37, y + ny * r * 0.42 + dy * 0.37, dx * 0.65, dy * 0.65, z * 0.84],
          [x + nx * r * 0.82 + dx * 0.23, y + ny * r * 0.82 + dy * 0.23, dx * 0.53, dy * 0.53, z * 0.55],
          [x + nx * r, y + ny * r, dx * 0.4, dy * 0.4, z * 0.24],
          [x + nx * r * 1.03, y + ny * r * 1.03, dx * 0.08, dy * 0.08, z * 0.05],
        ],
        12,
        20,
        1.05
      );
    }
    loft(
      [
        [-0.053, 0.769, -0.008, 0.009, 0.016], [-0.078, 0.761, -0.072, 0.096, 0.088],
        [-0.115, 0.754, -0.102, 0.121, 0.116], [-0.155, 0.737, -0.094, 0.102, 0.115],
        [-0.194, 0.707, -0.074, 0.08, 0.093], [-0.227, 0.671, -0.058, 0.066, 0.079],
        [-0.263, 0.636, -0.052, 0.054, 0.068], [-0.298, 0.605, -0.052, 0.049, 0.066],
        [-0.326, 0.577, -0.059, 0.044, 0.074], [-0.349, 0.552, -0.054, 0.035, 0.077],
        [-0.366, 0.534, -0.038, 0.026, 0.065], [-0.374, 0.523, -0.011, 0.008, 0.024],
      ],
      84,
      80,
      1,
      (p, t, c) => {
        p[2] *= 1 - 0.18 * exp(-pow((t - 0.315) / 0.08, 2) - pow((c - 0.27) / 0.32, 2)) -
          0.39 * exp(-pow((t - 0.8) / 0.06, 2) - pow((c - 0.44) / 0.26, 2));
        return p;
      }
    );
    oval(-0.111, 0.704, 0, 0.105, 0.123, 0.118, -0.54, 0.95);
    oval(-0.279, 0.565, 0, 0.038, 0.096, 0.051, -0.86, 0.88);
    for (const s of [-1, 1]) {
      loft(
        [
          [-0.105, 0.82, 0.057, 0, 0.048, s * 0.056], [-0.111, 0.858, 0.049, 0.005, 0.042, s * 0.069],
          [-0.131, 0.899, 0.035, 0.01, 0.033, s * 0.081], [-0.155, 0.948, 0.022, 0.009, 0.022, s * 0.092],
          [-0.176, 0.97, 0.002, 0.001, 0.003, s * 0.097],
        ],
        32,
        28,
        1.05,
        (p, t, c) => {
          p[0] += 0.025 * sin(PI * t) * exp(-pow((c + 1) / 0.42, 2));
          return p;
        }
      );
      oval(-0.18, 0.774, s * 0.083, 0.049, 0.012, 0.023, -0.23, 1.14);
      oval(-0.192, 0.75, s * 0.086, 0.022, 0.014, 0.014, 0.18, 0.32);
      oval(-0.195, 0.753, s * 0.099, 0.007, 0.006, 0.005, 0.18, 3.8);
      oval(-0.348, 0.586, s * 0.057, 0.014, 0.023, 0.009, -0.61, 0.3);
      oval(-0.337, 0.592, s * 0.061, 0.006, 0.025, 0.011, -0.61, 1.16);
      oval(-0.274, 0.61, s * 0.061, 0.082, 0.009, 0.008, 0.71, 0.87);
    }
    loft(
      [
        [-0.111, 0.869, -0.003, 0.035, 0.044], [-0.15, 0.872, 0.004, 0.034, 0.056],
        [-0.196, 0.866, 0.01, 0.03, 0.052], [-0.239, 0.827, 0.013, 0.02, 0.04],
        [-0.275, 0.795, 0.002, 0.003, 0.007],
      ],
      24,
      28,
      1.09
    );
  } else if (shape === 1) {
    function curve(t) {
      const r = 0.31 + 0.11 * cos(3 * t);
      return [r * cos(2 * t), 0.5 + r * sin(2 * t), 0.2 * sin(3 * t)];
    }
    surface(
      380,
      60,
      (t, a) => {
        const k = t * TAU,
          p = curve(k),
          q = curve(k + 0.001),
          r = curve(k - 0.001);
        const u = unit(q[1] - r[1], r[0] - q[0], 0);
        const v = normal(r, q, [0, 0, 0], u);
        const rad = 0.088 + 0.002 * cos(12 * a + 6 * k);
        return p.map((x, i) => x + rad * (u[i] * cos(a) + v[i] * sin(a)));
      },
      1,
      true
    );
  } else {
    surface(144, 224, (t, a) => {
      const b = (t - 0.5) * 3.141,
        amp = cos(b);
      const wave = 0.088 * sin(6 * a + 4 * b) * amp * amp + 0.026 * cos(18 * b + 2 * sin(a * 4) * amp);
      const r = 0.395 + wave;
      return [r * amp * cos(a), 0.5 + r * sin(b), r * amp * sin(a)];
    });
  }

  return { points: new Float32Array(vertices), faces: new Uint16Array(triangles) };
}

export function buildThreeGeometry(shape = 0, scale = 2.6) {
  const { points, faces } = buildForm(shape);
  const count = points.length / 7;
  const pos = new Float32Array(count * 3);
  const norm = new Float32Array(count * 3);
  const tone = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    const b = i * 7;
    pos[i * 3] = points[b] * scale;
    pos[i * 3 + 1] = (points[b + 1] - 0.5) * scale;
    pos[i * 3 + 2] = points[b + 2] * scale;
    norm[i * 3] = points[b + 3];
    norm[i * 3 + 1] = points[b + 4];
    norm[i * 3 + 2] = points[b + 5];
    tone[i] = points[b + 6];
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(norm, 3));
  geo.setAttribute('aTone', new THREE.BufferAttribute(tone, 1));
  geo.setIndex(new THREE.BufferAttribute(faces, 1));
  geo.computeBoundingSphere();
  return geo;
}

// Area-weighted deterministic point cloud sampler for seamless GPU morphing across any two meshes.
export function sampleSurfacePoints(shape, count = 20000, scale = 2.6, seedInit = 1337) {
  const { points, faces } = buildForm(shape);
  const triCount = faces.length / 3;
  const cdf = new Float64Array(triCount);
  let totalArea = 0;

  for (let t = 0; t < triCount; t++) {
    const i0 = faces[t * 3] * 7;
    const i1 = faces[t * 3 + 1] * 7;
    const i2 = faces[t * 3 + 2] * 7;
    const ax = points[i1] - points[i0],
      ay = points[i1 + 1] - points[i0 + 1],
      az = points[i1 + 2] - points[i0 + 2];
    const bx = points[i2] - points[i0],
      by = points[i2 + 1] - points[i0 + 1],
      bz = points[i2 + 2] - points[i0 + 2];
    const cx = ay * bz - az * by;
    const cy = az * bx - ax * bz;
    const cz = ax * by - ay * bx;
    totalArea += 0.5 * sqrt(cx * cx + cy * cy + cz * cz);
    cdf[t] = totalArea;
  }

  let seed = (seedInit + shape * 7919) >>> 0;
  const rand = () => ((seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296);

  const pos = new Float32Array(count * 3);
  const norm = new Float32Array(count * 3);
  const tone = new Float32Array(count);

  for (let k = 0; k < count; k++) {
    const r = rand() * totalArea;
    let lo = 0,
      hi = triCount - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (cdf[mid] < r) lo = mid + 1;
      else hi = mid;
    }
    const i0 = faces[lo * 3] * 7;
    const i1 = faces[lo * 3 + 1] * 7;
    const i2 = faces[lo * 3 + 2] * 7;

    let u = rand();
    let v = rand();
    if (u + v > 1) {
      u = 1 - u;
      v = 1 - v;
    }
    const w = 1 - u - v;

    pos[k * 3] = (w * points[i0] + u * points[i1] + v * points[i2]) * scale;
    pos[k * 3 + 1] = (w * points[i0 + 1] + u * points[i1 + 1] + v * points[i2 + 1] - 0.5) * scale;
    pos[k * 3 + 2] = (w * points[i0 + 2] + u * points[i1 + 2] + v * points[i2 + 2]) * scale;

    const nx = w * points[i0 + 3] + u * points[i1 + 3] + v * points[i2 + 3];
    const ny = w * points[i0 + 4] + u * points[i1 + 4] + v * points[i2 + 4];
    const nz = w * points[i0 + 5] + u * points[i1 + 5] + v * points[i2 + 5];
    const inv = 1 / (hypot(nx, ny, nz) || 1);
    norm[k * 3] = nx * inv;
    norm[k * 3 + 1] = ny * inv;
    norm[k * 3 + 2] = nz * inv;

    tone[k] = w * points[i0 + 6] + u * points[i1 + 6] + v * points[i2 + 6];
  }

  return { pos, norm, tone };
}

export function buildMorphCloudDataset(count = 20000, scale = 2.6) {
  const shapes = [0, 1, 2].map((idx) => sampleSurfacePoints(idx, count, scale));
  const seeds = new Float32Array(count * 3);
  let s = 424242;
  const rand = () => ((s = (Math.imul(1664525, s) + 1013904223) >>> 0) / 4294967296);
  for (let i = 0; i < count * 3; i++) seeds[i] = rand();
  return { count, shapes, seeds };
}

// Lathe chess piece profiles so the 3D Ruy Lopez study shares the exact sculptural DNA of the Knight.
const CHESS_PROFILES = {
  p: [[0, 0.01], [0, 0.3], [0.05, 0.31], [0.08, 0.25], [0.13, 0.22], [0.22, 0.14], [0.36, 0.09], [0.42, 0.15], [0.45, 0.07], [0.53, 0.15], [0.62, 0.13], [0.68, 0.01]],
  r: [[0, 0.01], [0, 0.34], [0.06, 0.35], [0.1, 0.27], [0.16, 0.22], [0.48, 0.16], [0.56, 0.23], [0.68, 0.24], [0.72, 0.24], [0.72, 0.14], [0.64, 0.14], [0.64, 0.01]],
  b: [[0, 0.01], [0, 0.33], [0.06, 0.34], [0.1, 0.26], [0.16, 0.2], [0.44, 0.12], [0.52, 0.18], [0.66, 0.16], [0.78, 0.08], [0.84, 0.05], [0.89, 0.01]],
  q: [[0, 0.01], [0, 0.36], [0.06, 0.37], [0.11, 0.28], [0.18, 0.22], [0.52, 0.14], [0.66, 0.22], [0.78, 0.24], [0.84, 0.14], [0.92, 0.18], [0.98, 0.06], [1.02, 0.01]],
  k: [[0, 0.01], [0, 0.37], [0.06, 0.38], [0.11, 0.29], [0.18, 0.23], [0.56, 0.15], [0.72, 0.23], [0.86, 0.25], [0.92, 0.14], [0.96, 0.06], [1.06, 0.05], [1.1, 0.01]],
};

export function buildChessPieceGeometry(pieceChar) {
  const key = pieceChar.toLowerCase();
  if (key === 'n') {
    const geo = buildThreeGeometry(0, 0.92);
    geo.translate(0, 0.44, 0);
    return geo;
  }
  const prof = CHESS_PROFILES[key] || CHESS_PROFILES.p;
  const pts = prof.map(([y, r]) => new THREE.Vector2(r, y));
  const geo = new THREE.LatheGeometry(pts, 28);
  geo.computeVertexNormals();
  return geo;
}

// Extruded 3D beveled wing emblem matching assets/pilot.svg
export function buildPilotWingGeometry() {
  const shapes = [];
  for (const sign of [1, -1]) {
    const s = new THREE.Shape();
    s.moveTo(sign * 0.1, 0.25);
    s.lineTo(sign * 0.48, 0.55);
    s.lineTo(sign * 2.05, 1.15);
    s.lineTo(sign * 1.28, 0.37);
    s.lineTo(sign * 0.65, 0.14);
    s.lineTo(sign * 0.25, -0.5);
    s.closePath();
    shapes.push(s);

    const blade = new THREE.Shape();
    blade.moveTo(sign * 0.7, -0.04);
    blade.lineTo(sign * 1.48, 0.3);
    blade.lineTo(sign * 0.95, -0.16);
    blade.lineTo(sign * 0.44, -0.35);
    blade.closePath();
    shapes.push(blade);
  }
  const geo = new THREE.ExtrudeGeometry(shapes, {
    depth: 0.14,
    bevelEnabled: true,
    bevelSegments: 3,
    steps: 1,
    bevelSize: 0.03,
    bevelThickness: 0.03,
  });
  geo.center();
  return geo;
}
