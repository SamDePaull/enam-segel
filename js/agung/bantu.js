// Alat bersama jurus agung: mencari bangunan terdekat, waktu yang dihaluskan, dan pertunjukan kamera.
import { V, tinggi, THREE, rnd, kilatan, PRA } from '../wujud.js';
import { jepit, halus } from 'jurus/permainan.js';

export const dekat = (N, p, r, n = 99, kecuali = []) => N.K.bangunan.filter(b => !b.runtuh && !b.lindungi && !kecuali.includes(b) && Math.hypot(b.pusat.x - p.x, b.pusat.z - p.z) < r + b.jari * 0.5).sort((a, b) => Math.hypot(a.pusat.x - p.x, a.pusat.z - p.z) - Math.hypot(b.pusat.x - p.x, b.pusat.z - p.z)).slice(0, n);
export const redaKe = (k, p = 3) => 1 - Math.pow(1 - jepit(k, 0, 1), p), naikKe = (k, p = 3) => Math.pow(jepit(k, 0, 1), p), pantul = k => k >= 1 ? 1 : 1 - Math.cos(k * 7.2) * Math.exp(-k * 5.2);   // pantul: melewati 1 sedikit lalu tenang
export const tanah = (x, z, naik = 0) => V(x, tinggi(x, z) + naik, z);
// benda yang dibuat sekali lalu dipakai ulang di setiap pelepasan, supaya tidak ada jeda saat jurus dilepas lagi
export const simpan = (N, id, buat) => (N.gudang ||= {})[id] ||= buat();
// papan nyala: bidang menghadap kamera dengan shader sendiri. frag mengisi vec3 w dan float al dari q (-1..1)
export function papan(m, frag, u = {}, urut = 8) {
  const mt = new THREE.ShaderMaterial({ uniforms: { uT: m.efek.u.uT, k: { value: 0 }, uA: { value: 1 }, ...u }, vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: frag, ...PRA }); mt.bersama = true; const o = new THREE.Mesh(_bidang, mt); o.frustumCulled = false; o.renderOrder = urut; o.u = mt.uniforms; return o;
}
// gelombang hantaman yang melebar dari p: kena(bangunan, arah keluar, dekat 0..1) dipanggil tepat saat mukanya dilewati; dorong = laju puing yang ikut terlempar
export function gelombang(N, p, R, laju, kena, { tunda = 0, dorong = 0, sebab = null, naik = 6, bara = 0 } = {}) {
  const sudah = new Set(), pernah = new Set(); N.tambahAktif({ langkah: (dt, t) => {
    const r = (t - tunda) * laju; if (r < 0) return; N.kampung?.gelombang(p, Math.min(r, R), Math.max(13, dorong * 0.8), Math.max(5, Math.abs(naik) * 0.8), bara); for (const b of [...N.K.bangunan]) { if (sudah.has(b) || b.lindungi || b.berdiri <= 0) continue; const dx = b.pusat.x - p.x, dz = b.pusat.z - p.z, j = Math.hypot(dx, dz); if (j - b.jari * 0.8 > r || j > R + b.jari) continue; sudah.add(b); const a = j > 0.6 ? V(dx / j, 0, dz / j) : V(rnd(-1, 1), 0, rnd(-1, 1)).normalize(); kena(b, a, 1 - Math.min(1, j / R)); }
    if (dorong) for (const q of N.K.puing) { if (q.mati || pernah.has(q)) continue; const dx = q.pos.x - p.x, dz = q.pos.z - p.z, j = Math.hypot(dx, dz); if (j > r || j > R) continue; pernah.add(q); const f = dorong * (1.1 - 0.7 * j / R) * rnd(0.7, 1.2); q.rb.setLinvel({ x: dx / (j || 1) * f, y: naik * rnd(0.5, 1.3), z: dz / (j || 1) * f }, true); q.diam = 0; q.tahan = 0.25; q.sebab = sebab; } return r < R;
  } });
}
const _bidang = new THREE.PlaneGeometry(2, 2);
export { V, tinggi, THREE, rnd, kilatan, jepit, halus };
