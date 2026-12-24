// Pahat: bentuk organik (naga, koi, macan, kepala singa) dari kapsul-kapsul yang dilebur halus, dijadikan jala segitiga saat permainan dimuat. Juga pipa meruncing untuk akar, surai, dan kumis.
import * as THREE from 'three';

const { sqrt, min, max, abs, ceil } = Math;

// Medan jarak. Tiap bahan: { a, b, r, s, g, z, k, kurang }: a..b = poros kapsul, r dan s = jari-jari di kedua ujungnya, g = gepeng per sumbu, z = zona warna, k = panjang leburan, kurang = dipahat keluar, atas = warnanya menang di atas bahan yang sudah dipahat (wajah di dalam tudung)
export function medan(isi, cermin = true) {
  const D = isi.map(o => { const g = o.g || [1, 1, 1], a = o.a.map((v, i) => v / g[i]), d = (o.b || o.a).map((v, i) => v / g[i] - a[i]); return { a, d, l: d[0] * d[0] + d[1] * d[1] + d[2] * d[2], r: o.r, s: (o.s ?? o.r) - o.r, g, m: min(...g), z: o.z || 0, k: o.k ?? 0.12, kurang: !!o.kurang, atas: !!o.atas }; }), n = D.length;
  const f = (x, y, z) => {
    if (cermin) x = abs(x); let d = 1e3, dekat = 1e3; for (let i = 0; i < n; i++) {
      const o = D[i], X = x / o.g[0] - o.a[0], Y = y / o.g[1] - o.a[1], Z = z / o.g[2] - o.a[2], t = o.l ? max(0, min(1, (X * o.d[0] + Y * o.d[1] + Z * o.d[2]) / o.l)) : 0, u = X - o.d[0] * t, v = Y - o.d[1] * t, w = Z - o.d[2] * t, e = (sqrt(u * u + v * v + w * w) - o.r - o.s * t) * o.m;
      if (o.kurang) { if (-e > d) f.zona = o.z; const h = max(o.k - abs(d + e), 0) / o.k; d = max(d, -e) + h * h * o.k * 0.25; } else { if (e < dekat || o.atas && e < d) { dekat = o.atas ? e : dekat < e ? dekat : e; f.zona = o.z; } const h = max(o.k - abs(d - e), 0) / o.k; d = min(d, e) - h * h * o.k * 0.25; }
    } return d;
  }; f.zona = 0; return f;
}

const SUDUT = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1]], RUSUK = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
// Jala dari medan (surface nets). n = jumlah kisi di sisi terpanjang, cat(zona, p, n) = [r, g, b, a] linear, teduh = jarak ukur lekukan
export function pahat(isi, { n = 56, cermin = true, cat, teduh = 0.05 } = {}) {
  const f = medan(isi, cermin), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const o of isi) if (!o.kurang) for (const [p, r] of [[o.a, o.r], [o.b || o.a, o.s ?? o.r]]) for (let i = 0; i < 3; i++) { const q = r * (o.g ? o.g[i] : 1) + (o.k ?? 0.12) * 0.3; lo[i] = min(lo[i], p[i] - q); hi[i] = max(hi[i], p[i] + q); } if (cermin) lo[0] = -hi[0];
  const besar = max(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]), H = besar / n, [A, B, C] = [0, 1, 2].map(i => ceil((hi[i] - lo[i]) / H) + 4), ox = lo[0] - H * 1.5, oy = lo[1] - H * 1.5, oz = lo[2] - H * 1.5, F = new Float32Array(A * B * C), id = (i, j, k) => i + A * (j + B * k), S = 4, jauh = S * H * 0.87 + H;
  for (let k = 0; k < C; k += S) for (let j = 0; j < B; j += S) for (let i = 0; i < A; i += S) {   // balok yang jauh dari permukaan cukup diukur sekali
    const c = f(ox + (i + 1.5) * H, oy + (j + 1.5) * H, oz + (k + 1.5) * H), semua = abs(c) < jauh; for (let q = k; q < min(C, k + S); q++) for (let p = j; p < min(B, j + S); p++) for (let o = i; o < min(A, i + S); o++) F[id(o, p, q)] = semua ? f(ox + o * H, oy + p * H, oz + q * H) : c;
  }
  const iV = new Int32Array(A * B * C).fill(-1), P = [], idx = [], v = new Float32Array(8);
  for (let k = 0; k < C - 1; k++) for (let j = 0; j < B - 1; j++) for (let i = 0; i < A - 1; i++) {
    let dalam = 0; for (let q = 0; q < 8; q++) { const s = SUDUT[q]; v[q] = F[id(i + s[0], j + s[1], k + s[2])]; if (v[q] < 0) dalam++; } if (!dalam || dalam === 8) continue; let x = 0, y = 0, z = 0, m = 0;
    for (const [a, b] of RUSUK) if (v[a] < 0 !== v[b] < 0) { const t = v[a] / (v[a] - v[b]), s = SUDUT[a], u = SUDUT[b]; x += s[0] + (u[0] - s[0]) * t; y += s[1] + (u[1] - s[1]) * t; z += s[2] + (u[2] - s[2]) * t; m++; } iV[id(i, j, k)] = P.length / 3; P.push(ox + (i + x / m) * H, oy + (j + y / m) * H, oz + (k + z / m) * H);
  }
  const muka = (a, b, c, d, lurus) => { if (min(a, b, c, d) < 0) return; if (lurus) idx.push(a, b, c, a, c, d); else idx.push(a, c, b, a, d, c); };
  for (let k = 1; k < C - 1; k++) for (let j = 1; j < B - 1; j++) for (let i = 1; i < A - 1; i++) {
    const a = F[id(i, j, k)] < 0; if (a !== F[id(i + 1, j, k)] < 0) muka(iV[id(i, j - 1, k - 1)], iV[id(i, j, k - 1)], iV[id(i, j, k)], iV[id(i, j - 1, k)], a); if (a !== F[id(i, j + 1, k)] < 0) muka(iV[id(i - 1, j, k - 1)], iV[id(i - 1, j, k)], iV[id(i, j, k)], iV[id(i, j, k - 1)], a); if (a !== F[id(i, j, k + 1)] < 0) muka(iV[id(i - 1, j - 1, k)], iV[id(i, j - 1, k)], iV[id(i, j, k)], iV[id(i - 1, j, k)], a);
  }
  const N = new Float32Array(P.length), W = new Float32Array(P.length / 3 * 4), L = new Float32Array(P.length / 3), e = H * 0.4, dt = besar * teduh; for (let i = 0; i < P.length; i += 3) {
    let nx = 0, ny = 0, nz = 0; for (let u = 0; u < 2; u++) { const x = P[i], y = P[i + 1], z = P[i + 2]; nx = f(x + e, y, z) - f(x - e, y, z); ny = f(x, y + e, z) - f(x, y - e, z); nz = f(x, y, z + e) - f(x, y, z - e); const l = sqrt(nx * nx + ny * ny + nz * nz) || 1; nx /= l; ny /= l; nz /= l; const d = max(-H, min(H, f(x, y, z))); P[i] -= nx * d; P[i + 1] -= ny * d; P[i + 2] -= nz * d; }
    N[i] = nx; N[i + 1] = ny; N[i + 2] = nz; L[i / 3] = max(0, min(1, f(P[i] + nx * dt, P[i + 1] + ny * dt, P[i + 2] + nz * dt) / dt)); f(P[i] - nx * e, P[i + 1] - ny * e, P[i + 2] - nz * e); const w = cat ? cat(f.zona, [P[i], P[i + 1], P[i + 2]], [nx, ny, nz]) : [1, 1, 1, 0]; W.set(w, i / 3 * 4);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('color', new THREE.BufferAttribute(W, 4)); g.setAttribute('aAo', new THREE.BufferAttribute(L, 1)); g.setIndex(idx); g.computeBoundingSphere(); return g;
}
// daftar warna per zona -> fungsi cat. Isinya '#rrggbb' atau ['#rrggbb', a]; a = penanda untuk shader (misalnya menyala)
export const palet = w => { const P = w.map(x => { const [h, a = 0] = Array.isArray(x) ? x : [x], c = new THREE.Color(h); return [c.r, c.g, c.b, a]; }); return z => P[z] || P[0]; };
// beri warna dan kelengkapan yang diminta bahan tinta kepada geometri bawaan three.js
export function warnai(g, warna = '#ffffff', a = 0) { const n = g.attributes.position.count, c = new THREE.Color(warna), W = new Float32Array(n * 4); for (let i = 0; i < n; i++) W.set([c.r, c.g, c.b, a], i * 4); g.setAttribute('color', new THREE.BufferAttribute(W, 4)); g.setAttribute('aAo', new THREE.BufferAttribute(new Float32Array(n).fill(1), 1)); return g; }

// satukan beberapa geometri bertinta menjadi satu jala. Tiap isi = geometri, atau [geometri, Matrix4]
export function gabung(L) {
  const P = [], N = [], W = [], A = [], I = [], v = new THREE.Vector3(), nm = new THREE.Matrix3(); for (const x of L) {
    const [g, m] = Array.isArray(x) ? x : [x], o = P.length / 3, p = g.attributes.position, n = g.attributes.normal, c = g.attributes.color, a = g.attributes.aAo; if (m) nm.getNormalMatrix(m);
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); if (m) v.applyMatrix4(m); P.push(v.x, v.y, v.z); v.fromBufferAttribute(n, i); if (m) v.applyMatrix3(nm).normalize(); N.push(v.x, v.y, v.z); W.push(c.getX(i), c.getY(i), c.getZ(i), c.getW(i)); A.push(a.getX(i)); }
    const balik = m && m.determinant() < 0, j = g.index ? g.index.array : null, k = j ? j.length : p.count; for (let i = 0; i < k; i += 3) { const [q, r, s] = j ? [j[i], j[i + 1], j[i + 2]] : [i, i + 1, i + 2]; if (balik) I.push(o + q, o + s, o + r); else I.push(o + q, o + r, o + s); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(W, 4)); g.setAttribute('aAo', new THREE.Float32BufferAttribute(A, 1)); g.setIndex(I); g.computeBoundingSphere(); return g;
}

// Kumpulan pipa meruncing dalam satu jala. aC = titik poros di tiap gelang, aS = (letak 0..1 di sepanjang pipa, saat gelang itu tumbuh, nomor acak): shader bisa menumbuhkan atau menggoyangkannya
export class Pipa {
  constructor() { this.P = []; this.N = []; this.W = []; this.C = []; this.S = []; this.I = []; }
  tambah(titik, jari, { sisi = 7, warna = '#ffffff', a = 0, mulai = 0, lama = 1, acak = Math.random(), gepeng = 1, atas = null } = {}) {
    const n = titik.length, c = new THREE.Color(warna), T = new THREE.Vector3(), X = new THREE.Vector3(), Y = new THREE.Vector3(), lalu = new THREE.Vector3(), q = new THREE.Quaternion(), o0 = this.P.length / 3;
    for (let i = 0; i < n; i++) {
      T.subVectors(titik[min(n - 1, i + 1)], titik[max(0, i - 1)]).normalize(); if (!i) { X.copy(atas || (abs(T.y) < 0.9 ? _y : _x)).cross(T).normalize(); } else X.applyQuaternion(q.setFromUnitVectors(lalu, T)); X.addScaledVector(T, -X.dot(T)).normalize(); lalu.copy(T); Y.crossVectors(T, X); const u = i / (n - 1), r = typeof jari === 'function' ? jari(u) : jari[0] + (jari[1] - jari[0]) * u, p = titik[i];
      for (let s = 0; s <= sisi; s++) { const h = s / sisi * 6.28319, x = Math.cos(h), y = Math.sin(h); this.P.push(p.x + (X.x * x + Y.x * y * gepeng) * r, p.y + (X.y * x + Y.y * y * gepeng) * r, p.z + (X.z * x + Y.z * y * gepeng) * r); const nx = X.x * x * gepeng + Y.x * y, ny = X.y * x * gepeng + Y.y * y, nz = X.z * x * gepeng + Y.z * y, l = sqrt(nx * nx + ny * ny + nz * nz) || 1; this.N.push(nx / l, ny / l, nz / l); this.W.push(c.r, c.g, c.b, a); this.C.push(p.x, p.y, p.z); this.S.push(u, mulai + lama * u, acak); }
      if (i) for (let s = 0; s < sisi; s++) { const b = o0 + (i - 1) * (sisi + 1) + s, d = b + sisi + 1; this.I.push(b, b + 1, d, b + 1, d + 1, d); }
    } return this;
  }
  jadi() { const g = new THREE.BufferGeometry(), n = this.P.length / 3, p = (k, a, s) => g.setAttribute(k, new THREE.Float32BufferAttribute(a, s)); p('position', this.P, 3); p('normal', this.N, 3); p('color', this.W, 4); p('aC', this.C, 3); p('aS', this.S, 3); g.setAttribute('aAo', new THREE.BufferAttribute(new Float32Array(n).fill(1), 1)); g.setIndex(this.I); g.computeBoundingSphere(); return g; }
}
// titik-titik kasar dijadikan lengkung halus
export const lengkung = (P, n = 14) => new THREE.CatmullRomCurve3(P, false, 'centripetal').getPoints(n);
const _y = new THREE.Vector3(0, 1, 0), _x = new THREE.Vector3(1, 0, 0);
