// Kampung: ratusan rumah kecil berjendela menyala yang memadati sela bangunan utama. Semuanya digambar dalam empat gambar saja, dan runtuhnya dihitung di kartu grafis,
// jadi kota bisa padat dan tersapu sekaligus tanpa membebani fisika. Bangunan utama tetap milik mesin (jurus/js/kota.js).
import { V, tinggi, THREE, rnd } from './wujud.js';
import { GLSL_TINGGI } from 'jurus/dunia.js';

const PUTAR = 0.11, BLOK = [27, 20], JALAN = [3.6, 3.0], PUSAT = [0, -46], LUAS = [104, 92], KOSONG = 17.5, KAP = 260;   // meter: ukuran blok, lebar jalan, bentang kampung, dan lingkaran kosong di sekitar tempat pemain mulai
const C = Math.cos(PUTAR), S = Math.sin(PUTAR), kisi = (x, z) => [C * x + S * z, -S * x + C * z], dunia = (u, v) => [C * u - S * v, S * u + C * v];
const undi = n => () => { n = (n + 0x6D2B79F5) | 0; let t = Math.imul(n ^ (n >>> 15), 1 | n); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

// ------------------------------------------------------------------ rancangan rumah
// Tiap potongan membawa pusatnya (aC), arah tipisnya (aT, supaya jatuhnya rebah), dua bilangan acak, jenis permukaan, dan separuh tebalnya.
// Jenis: 0 batu alas, 1 dinding kayu dan plester berjendela, 2 kisi kayu lebar, 3 genting, 4 bubungan, 5 jerami, 6 lentera, 7 dinding gudang, 8 pintu bertirai, 9 plester polos
class Susun {
  constructor(benih) { this.R = undi(benih); this.d = { position: [], normal: [], aC: [], aT: [], aI: [], aU: [] }; this.n = 0; }
  _titik(M, p, n, c, t, i, u) { const d = this.d; _p.set(...p).applyMatrix4(M); _n.set(...n).transformDirection(M); d.position.push(_p.x, _p.y, _p.z); d.normal.push(_n.x, _n.y, _n.z); d.aC.push(c.x, c.y, c.z); d.aT.push(t.x, t.y, t.z); d.aI.push(...i); d.aU.push(...u); }
  _matriks(p, r) { return new THREE.Matrix4().compose(V(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r, 'YXZ')), V(1, 1, 1)); }
  // balok w x h x d di p, diputar r. Sisi tertipisnya menjadi arah rebah
  kotak(jenis, p, [w, h, d], r = [0, 0, 0]) {
    const M = this._matriks(p, r), c = V(...p), m = Math.min(w, h, d), t = V(m === w ? 1 : 0, m === h && m !== w ? 1 : 0, m === d && m !== w && m !== h ? 1 : 0).transformDirection(M), i = [this.R(), this.R(), jenis, m / 2], H = [w / 2, h / 2, d / 2];
    for (const [a, b, k, s] of [[1, 2, 0, 1], [1, 2, 0, -1], [2, 0, 1, 1], [2, 0, 1, -1], [0, 1, 2, 1], [0, 1, 2, -1]]) { const n = [0, 0, 0]; n[k] = s; const [ua, ub] = k === 1 ? [0, 2] : k === 0 ? [2, 1] : [0, 1], L = [2 * H[ua], 2 * H[ub]], q = [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]; for (const [x, y] of s > 0 ? q : q.map(([x, y]) => [y, x])) { const o = [0, 0, 0]; o[a] = x * H[a]; o[b] = y * H[b]; o[k] = s * H[k]; this._titik(M, o, n, c, t, i, [o[ua], o[ub], ...L]); } } this.n++; return this;
  }
  // lempeng bersegi banyak di bidang xy (berlawanan arah jarum jam), tebalnya di z
  lempeng(jenis, p, titik, tebal, r = [0, 0, 0]) {
    const M = this._matriks(p, r), k = titik.reduce((s, q) => [s[0] + q[0] / titik.length, s[1] + q[1] / titik.length], [0, 0]), c = V(k[0], k[1], 0).applyMatrix4(M), t = V(0, 0, 1).transformDirection(M), i = [this.R(), this.R(), jenis, tebal / 2], X = titik.map(q => q[0]), Y = titik.map(q => q[1]), L = [Math.max(...X) - Math.min(...X), Math.max(...Y) - Math.min(...Y)], u0 = [(Math.max(...X) + Math.min(...X)) / 2, (Math.max(...Y) + Math.min(...Y)) / 2], h = tebal / 2;
    for (const s of [1, -1]) for (let j = 1; j < titik.length - 1; j++) for (const q of s > 0 ? [titik[0], titik[j], titik[j + 1]] : [titik[0], titik[j + 1], titik[j]]) this._titik(M, [q[0], q[1], s * h], [0, 0, s], c, t, i, [q[0] - u0[0], q[1] - u0[1], ...L]);
    titik.forEach((a, j) => { const b = titik[(j + 1) % titik.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l, 0]; for (const [q, z] of [[a, h], [a, -h], [b, -h], [a, h], [b, -h], [b, h]]) this._titik(M, [q[0], q[1], z], n, c, t, i, [z, 0, tebal, l]); }); this.n++; return this;
  }
  jadi() { const g = new THREE.InstancedBufferGeometry(), U = { position: 3, normal: 3, aC: 3, aT: 3, aI: 4, aU: 4 }; for (const k in U) g.setAttribute(k, new THREE.Float32BufferAttribute(this.d[k], U[k])); return g; }
}
const _p = V(), _n = V(), _asap = new THREE.Color('#4b3d42');
// atap pelana: dua lereng, tiap lereng dibelah beberapa lembar, lalu bubungannya
function pelana(s, { w, d, y, naik, lebih = 0.55, tebal = 0.16, belah = 3, jenis = 3, bubung = true }) {
  const D = d / 2 + lebih, W = w + lebih * 2, th = Math.atan2(naik, d / 2), pj = D / Math.cos(th) + 0.1, u = W / belah, yp = y + naik; for (const q of [1, -1]) for (let i = 0; i < belah; i++) s.kotak(jenis, [-W / 2 + (i + 0.5) * u, yp - Math.sin(th) * pj / 2 + tebal / 2, q * Math.cos(th) * pj / 2], [u - 0.02, tebal, pj], [q * th, 0, 0]);
  if (bubung) for (const q of [-1, 1]) s.kotak(4, [q * W / 4, yp + tebal * 0.9, 0], [W / 2 - 0.02, 0.30, 0.46]); return s;
}
const segiLima = (d, h, naik) => [[-d / 2, 0], [d / 2, 0], [d / 2, h], [0, h + naik], [-d / 2, h]];
function empatDinding(s, w, d, h, naik, y, { depan = [2, 8], belakang = [1, 1], samping = 1, tebal = 0.16 } = {}) {
  depan.forEach((j, i) => s.kotak(j, [(i ? 1 : -1) * w / 4, y + h / 2, d / 2 - tebal / 2], [w / 2 - 0.01, h, tebal])); belakang.forEach((j, i) => s.kotak(j, [(i ? 1 : -1) * w / 4, y + h / 2, -d / 2 + tebal / 2], [w / 2 - 0.01, h, tebal])); for (const q of [-1, 1]) s.lempeng(samping, [q * (w / 2 - tebal / 2), y, 0], segiLima(d - tebal * 2, h, naik), tebal, [0, Math.PI / 2, 0]); return s;
}
const RUMAH = [
  () => { const s = new Susun(11); s.kotak(0, [0, -0.2, 0], [5.2, 0.9, 4.4]); empatDinding(s, 4.9, 4.1, 2.35, 1.55, 0.22); pelana(s, { w: 4.9, d: 4.1, y: 2.57, naik: 1.55 }); s.kotak(3, [0.2, 2.18, 2.52], [4.7, 0.12, 1.15], [0.34, 0, 0]); s.kotak(6, [1.95, 1.62, 2.72], [0.30, 0.46, 0.30]); return [s, 3.0, 4.6]; },
  () => { const s = new Susun(23); s.kotak(0, [0, -0.2, 0], [5.3, 0.9, 4.7]); s.kotak(2, [-1.28, 1.35, 2.12], [2.54, 2.3, 0.16]); s.kotak(8, [1.28, 1.35, 2.12], [2.54, 2.3, 0.16]); for (const q of [-1, 1]) { s.kotak(1, [q * 1.28, 1.35, -2.12], [2.54, 2.3, 0.16]); s.kotak(9, [q * 2.5, 1.35, 0], [0.16, 2.3, 4.1]); }
    for (const [x, z, w, d, a] of [[0, 2.42, 5.9, 1.25, [0.42, 0, 0]], [0, -2.42, 5.9, 1.25, [-0.42, 0, 0]], [2.78, 0, 1.2, 4.4, [0, 0, -0.42]], [-2.78, 0, 1.2, 4.4, [0, 0, 0.42]]]) s.kotak(3, [x, 2.62, z], [w, 0.14, d], a); empatDinding(s, 4.3, 3.5, 1.9, 1.35, 2.72, { depan: [2, 2], belakang: [1, 1] }); pelana(s, { w: 4.3, d: 3.5, y: 4.62, naik: 1.35, belah: 2 }); s.kotak(6, [-2.1, 1.7, 2.78], [0.32, 0.50, 0.32]); return [s, 3.2, 6.2]; },
  () => { const s = new Susun(37), w = 5.4, d = 4.4, h = 1.75, n = 3.1, W = w / 2 + 0.6, D = d / 2 + 0.6, r = 0.9; s.kotak(0, [0, -0.2, 0], [5.8, 0.8, 4.8]); s.kotak(8, [-1.35, h / 2 + 0.2, d / 2 - 0.08], [2.69, h, 0.16]); s.kotak(2, [1.35, h / 2 + 0.2, d / 2 - 0.08], [2.69, h, 0.16]); for (const q of [-1, 1]) { s.kotak(1, [q * 1.35, h / 2 + 0.2, -d / 2 + 0.08], [2.69, h, 0.16]); s.kotak(1, [q * (w / 2 - 0.08), h / 2 + 0.2, 0], [0.16, h, d - 0.34]); }
    const t1 = Math.atan2(n, D), p1 = Math.hypot(n, D), t2 = Math.atan2(n, W - r), p2 = Math.hypot(n, W - r); for (const q of [0, Math.PI]) { const c = Math.cos(q); for (const [a, b, e, f] of [[-W, 0, -r, 0], [0, W, 0, r]]) s.lempeng(5, [0, h - 0.02, c * D], [[a, 0], [b, 0], [f, p1], [e, p1]], 0.34, [-(Math.PI / 2 - t1), q, 0]); s.lempeng(5, [c * W, h - 0.02, 0], [[-D, 0], [D, 0], [0, p2]], 0.34, [-(Math.PI / 2 - t2), Math.PI / 2 * c, 0]); } s.kotak(4, [0, h + n + 0.16, 0], [2 * r + 0.9, 0.34, 0.62]); for (const x of [-0.8, 0, 0.8]) s.kotak(4, [x, h + n + 0.36, 0], [0.14, 0.16, 1.25]); return [s, 3.3, 5.1]; },
  () => { const s = new Susun(53); s.kotak(0, [0, -0.2, 0], [4.1, 1.1, 3.7]); empatDinding(s, 3.6, 3.2, 3.2, 1.25, 0.34, { depan: [7, 7], belakang: [7, 7], samping: 7, tebal: 0.26 }); pelana(s, { w: 3.6, d: 3.2, y: 3.54, naik: 1.25, lebih: 0.42, belah: 2, tebal: 0.20 }); return [s, 2.6, 5.0]; },
];

// ------------------------------------------------------------------ gambar
const KEPALA_V = `
  attribute vec3 aC, aT; attribute vec4 aI, aU, iA, iB, iH; attribute float iM; uniform float uTk; uniform vec3 uHisap; uniform vec4 uSapu[6]; varying vec4 vU, vI; varying vec3 vR; ${GLSL_TINGGI}
  vec3 putarK(vec3 v, vec3 k, float a) { float c = cos(a), s = sin(a); return v * c + cross(k, v) * s + k * dot(k, v) * (1. - c); }
  // iA = x, saat lahir, z, arah; iB = skala dan benih; iH = saat hancur dan laju lemparan; iM = bara (minus = tersedot ke uHisap)
  void rumahKu(out vec3 P, out vec3 N0) {
    float ca = cos(iA.w), sa = sin(iA.w), tb = clamp((uTk - iA.y) / .75, 0., 1.), tu = tb < 1. ? 1. - pow(1. - tb, 3.) + sin(tb * 3.1416) * .12 : 1.; mat3 R = mat3(ca, 0., -sa, 0., 1., 0., sa, 0., ca); vec3 sk = iB.xyz * vec3(1., tu, 1.) * step(.001, tb);
    vec3 c = R * (aC * sk), o = R * ((position - aC) * sk); N0 = R * normal; float y0 = tinggi(iA.xz); vec3 pus = vec3(iA.x, y0, iA.z) + c; float r1 = aI.x, r2 = aI.y, r3 = fract(sin(r1 * 91.7 + iB.w * 57.3) * 43758.5), t = uTk - iH.x - r2 * .11; vU = aU; vI = vec4(iB.w, r1, aI.z, 0.); vR = vec3(0., 0., 1.);
    if (iH.x > 0. && t > 0.) {
      vR.x = 1.; if (iM < -.5) {
        float k = clamp(t / (1.3 + r3 * 1.1), 0., 1.), e = k * k * (1.6 - .6 * k); vec3 d = pus - uHisap; float a = e * 3.6; d.xz = mat2(cos(a), -sin(a), sin(a), cos(a)) * d.xz; pus = uHisap + d * (1. - e); vec3 ax = normalize(vec3(r1 - .5, .55, r2 - .5)); o = putarK(o, ax, t * (3. + r3 * 5.)) * (1. - smoothstep(.70, .98, k)); N0 = putarK(N0, ax, t * (3. + r3 * 5.));
      } else {
        vec3 v = iH.yzw * (.42 + .95 * r3) + vec3(c.x, 0., c.z) * (.9 + r1) + vec3(r1 - .5, r2 * .8, r3 - .5) * (2.6 + length(iH.yzw) * .30); float g = 15., al = aI.w + r1 * .20, tl = 0., yg = y0 + al;
        for (int i = 0; i < 2; i++) { tl = (v.y + sqrt(max(v.y * v.y + 2. * g * (pus.y - yg), .02))) / g; yg = tinggi(pus.xz + v.xz * tl) + al; }
        vec3 T = R * aT, ax = normalize(cross(T, vec3(0., 1., 0.)) + vec3(r1 - .5, 0., r2 - .5) * .03); float ak = acos(clamp(T.y, -1., 1.)) + 3.14159 * floor(r3 * 3. + length(v) * .07), sd = ak * min(t / tl, 1.); o = putarK(o, ax, sd); N0 = putarK(N0, ax, sd);
        float td = max(t - tl, 0.); vec2 q = pus.xz + v.xz * (min(t, tl) + (1. - exp(-td * 3.4)) * .11); float b = max(0., g * tl - v.y) * .20, tp = 2. * b / g; pus.y = t < tl ? pus.y + v.y * t - .5 * g * t * t : tinggi(q) + al + (td < tp ? b * td - .5 * g * td * td : 0.); pus.xz = q; vR.y = max(iM, 0.) * exp(-t * .55);
        // uSapu = pusat, jari-jari, dan saat hantaman besar: puing di dalamnya tersingkir sampai ke bibir kawah
        for (int i = 0; i < 6; i++) { vec4 s = uSapu[i]; vec2 e = pus.xz - s.xy; float d = length(e); if (s.z <= 0. || d >= s.z) continue; float ks = (1. - exp(-max(uTk - s.w - d / 80., 0.) * 3.4)) * min(t / tl, 1.); vec2 b2 = s.xy + e / max(d, .01) * mix(d, s.z * (1.02 + .36 * r3), ks); pus.y += tinggi(b2) - tinggi(pus.xz) + ks * (1. - ks) * (6. + 12. * r2); pus.xz = b2; }
      }
    }
    P = pus + o; }`;
const KEPALA_F = `
  varying vec4 vU, vI; varying vec3 vR; uniform float uTk; vec3 pancarR;
  float hR(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float nR(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hR(i), hR(i + vec2(1, 0)), f.x), mix(hR(i + vec2(0, 1)), hR(i + vec2(1, 1)), f.x), f.y); }`;
const WARNA_F = `
  vec2 uv = vU.xy, uk = vU.zw; float sd = vI.x * 17. + vI.y * 31., jn = floor(vI.z + .5), hal = 1. - smoothstep(.10, .34, max(fwidth(uv.x), fwidth(uv.y))), nd = nR(uv * 1.7 + sd) * .6 + nR(uv * 6. + sd) * .4, nyala = step(.26, hR(vec2(sd, 3.1))) * (1. - vR.x), hr = fract(vI.x * 7.31), hg = fract(vI.x * 3.77); pancarR = vec3(0.);
  vec3 kayu = mix(vec3(.105, .060, .036), vec3(.19, .115, .065), hg), plester = hr < .34 ? vec3(.58, .50, .37) : hr < .62 ? vec3(.62, .57, .48) : hr < .82 ? vec3(.46, .31, .17) : vec3(.42, .38, .34), atap = hg < .30 ? vec3(.085, .105, .150) : hg < .50 ? vec3(.050, .085, .185) : hg < .70 ? vec3(.095, .088, .092) : hg < .86 ? vec3(.225, .062, .042) : vec3(.055, .130, .105), w = kayu, hangat = mix(vec3(.98, .37, .085), vec3(1., .53, .17), hR(vec2(sd, 9.)));
  float serat = nR(vec2(uv.x * 9. + sd, uv.y * .8));
  if (jn < .5) { vec2 p = uv * vec2(1.1, 1.8) + sd; p.x += .4 * mod(floor(p.y), 2.); vec2 f = fract(p); w = vec3(.21, .20, .19) * (.72 + .5 * hR(floor(p))) * mix(1., mix(.5, 1., smoothstep(.02, .10, min(min(f.x, 1. - f.x), min(f.y, 1. - f.y)))), hal); }
  else if (jn < 1.5 || jn > 8.5) { w = plester * (.80 + .36 * nd); vec2 e = uk * .5 - abs(uv); float tg = min(e.x, e.y); w = mix(w, kayu * (.7 + .6 * serat), step(tg, .13) + step(abs(uv.y + uk.y * .16), .06) * step(jn, 8.)); if (jn < 8.) { vec2 b = vec2(min(.78, uk.x * .30), .42), q = abs(uv - vec2(0., .30)); if (q.x < b.x + .08 && q.y < b.y + .08) { w = kayu * .8; if (q.x < b.x && q.y < b.y) { float ks = min(abs(fract(uv.x * 3.2 + .5) - .5) / 3.2, abs(fract((uv.y - .30) * 3.0) - .5) / 3.0); float ka = mix(.72, smoothstep(.016, .034, ks), hal); w = mix(kayu, vec3(.50, .44, .34), ka); pancarR = hangat * nyala * ka * (1.05 + .35 * nR(uv * 2. + sd)); } } } }
  else if (jn < 2.5) { w = kayu * (.75 + .6 * serat); vec2 e = uk * .5 - abs(uv); if (e.x > .16 && uv.y < uk.y * .5 - .30 && uv.y > -uk.y * .5 + .42) { float ks = abs(fract(uv.x * 5.4) - .5) / 5.4, ka = mix(.55, smoothstep(.030, .046, ks), hal); w = mix(w, vec3(.42, .36, .27), ka); pancarR = hangat * nyala * ka * (.85 + .5 * smoothstep(.9, -.6, uv.y)); } }
  else if (jn < 3.5) { vec2 p = uv * vec2(3.0, 2.6); p.x += mod(floor(p.y), 2.) * .5; vec2 f = fract(p); w = atap * (.74 + .52 * nd) * mix(1., mix(.45, 1.18, smoothstep(.0, .42, f.y)) * (.80 + .4 * hR(floor(p) + sd)), hal); w *= mix(1.25, 1., smoothstep(.0, .12, min(uk.x * .5 - abs(uv.x), uk.y * .5 - abs(uv.y)) + .02)); }
  else if (jn < 4.5) w = atap * 1.5 * (.8 + .4 * nd);
  else if (jn < 5.5) { float s = nR(vec2(uv.x * 11. + sd, uv.y * .9)), s2 = nR(vec2(uv.x * 3. + sd, uv.y * 3.)); w = mix(vec3(.17, .115, .055), vec3(.36, .27, .135), s * .65 + s2 * .35) * (.72 + .4 * smoothstep(-.5, .5, uv.y / max(uk.y, .1))); }
  else if (jn < 6.5) { float g = abs(fract(uv.y * 7.) - .5); w = vec3(.50, .10, .04); pancarR = mix(vec3(1.5, .34, .07), vec3(1.7, .78, .28), step(abs(uv.y), .12)) * (.75 + .5 * step(.12, g)) * (1. - vR.x); }
  else if (jn < 7.5) { w = vec3(.60, .57, .52) * (.80 + .34 * nd); if (uv.y < -uk.y * .5 + 1.15) { vec2 p = mat2(.7071, -.7071, .7071, .7071) * uv * 2.6; vec2 f = abs(fract(p) - .5); w = mix(vec3(.050, .055, .070), vec3(.60, .58, .54), step(.43, max(f.x, f.y)) * hal); } vec2 q = abs(uv - vec2(0., .62)); if (q.x < .30 && q.y < .36) { w = vec3(.05, .05, .055); if (q.x < .20 && q.y < .26) { w = kayu; pancarR = hangat * nyala * .8 * step(.03, abs(fract(uv.x * 9.) - .5) / 9. + .02); } } }
  else { w = kayu * (.75 + .6 * serat); vec2 q = uv + vec2(0., .12); if (abs(q.x) < .86 && q.y < uk.y * .5 - .34) { w = vec3(.30, .24, .17); pancarR = hangat * nyala * .75 * smoothstep(-1.4, .4, q.y); if (q.y > uk.y * .5 - 1.02 && abs(fract(q.x * 1.75 + .5) - .5) > .035) { vec3 kn = hr < .4 ? vec3(.030, .060, .19) : hr < .7 ? vec3(.30, .035, .025) : vec3(.10, .035, .14); float bl = step(abs(length(vec2(q.x, q.y - uk.y * .5 + .68)) - .17), .045); w = mix(kn, vec3(.75, .70, .60), bl); pancarR = w * .35 * nyala; } } }
  w = mix(w, mix(w, vec3(.17, .125, .095), .30 + .55 * smoothstep(.35, .75, nd)) * .82, vR.x); w = mix(w, w * vec3(.42, .36, .34), vR.y * .8); float bk = 1. - abs(nR(uv * 1.9 + sd) * .6 + nR(uv * 5. + sd) * .4 - .5) * 2.; pancarR += vec3(1.1, .26, .035) * vR.y * pow(bk, 14.) * step(.52, hR(vec2(sd, 5.7))) * 1.3; diffuseColor.rgb = w;`;
const JALAN_F = `
  vec2 q = vD.xz, g = mat2(${C.toFixed(5)}, ${(-S).toFixed(5)}, ${S.toFixed(5)}, ${C.toFixed(5)}) * q; float n = nR(q * .7) * .6 + nR(q * 2.7) * .4; vec2 d = abs(mod(g + vec2(${(BLOK[0] / 2).toFixed(1)}, ${(BLOK[1] / 2).toFixed(1)}), vec2(${BLOK[0].toFixed(1)}, ${BLOK[1].toFixed(1)})) - vec2(${(BLOK[0] / 2).toFixed(1)}, ${(BLOK[1] / 2).toFixed(1)})) - vec2(${(JALAN[0] / 2).toFixed(2)}, ${(JALAN[1] / 2).toFixed(2)}); float jl = min(d.x, d.y) + (n - .5) * .9;
  float tepi = 1. - smoothstep(.80, 1., length((q - vec2(${PUSAT[0].toFixed(1)}, ${PUSAT[1].toFixed(1)})) / vec2(${LUAS[0].toFixed(1)}, ${LUAS[1].toFixed(1)})) + (n - .5) * .16), al = max(1. - smoothstep(-.15, .55, jl), .46 + .30 * n) * tepi * smoothstep(${(KOSONG - 3).toFixed(1)}, ${(KOSONG + 3).toFixed(1)}, length(q - vec2(0., 2.)) + (n - .5) * 5.); float gl = abs(galian(q)); al *= 1. - smoothstep(.08, .40, gl); if (al < .02) discard;
  vec2 b = g * vec2(1.3, 1.5); b.x += .5 * mod(floor(b.y), 2.); vec2 f = fract(b); float nat = min(min(f.x, 1. - f.x), min(f.y, 1. - f.y)); vec3 tn = mix(vec3(.085, .062, .044), vec3(.165, .125, .085), n), bt = vec3(.20, .19, .185) * (.70 + .55 * hR(floor(b))) * smoothstep(.02, .10, nat); diffuseColor = vec4(mix(tn, bt, (1. - smoothstep(-1.0, -.55, jl)) * step(.22, hR(floor(b) + 7.))), al * .93);`;

export class Kampung {
  constructor(G) {
    const m = this.m = G.mesin, D = m.dunia; this.G = G; this.E = m.efek; this.K = m.kota; this.u = { uTk: m.efek.u.uT, uHisap: { value: V(0, 60, 0) }, uSapu: { value: Array.from({ length: 6 }, () => new THREE.Vector4(0, 0, 0, -1)) }, uGali: D.u.uGali }; this.rumah = []; this.runtuh = 0; this.antre = []; this.tiang = [];
    const tambal = (s, dalam) => { Object.assign(s.uniforms, this.u); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + KEPALA_V); if (dalam) { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed, N0k; rumahKu(transformed, N0k);'); return; }
      s.vertexShader = s.vertexShader.replace('#include <beginnormal_vertex>', 'vec3 Pk, objectNormal; rumahKu(Pk, objectNormal);').replace('#include <begin_vertex>', 'vec3 transformed = Pk;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + KEPALA_F).replace('#include <color_fragment>', WARNA_F).replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += pancarR;'); };
    const bahan = this.bahan = new THREE.MeshStandardMaterial({ roughness: 0.92 }); bahan.onBeforeCompile = s => tambal(s, false); bahan.customProgramCacheKey = () => 'kampung'; const dalam = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }); dalam.onBeforeCompile = s => tambal(s, true); dalam.customProgramCacheKey = () => 'kampung-bayang';
    this.jenis = RUMAH.map((f, i) => { const [s, jari, h] = f(), g = s.jadi(), A = {}; for (const [k, n] of [['iA', 4], ['iB', 4], ['iH', 4], ['iM', 1]]) { const a = A[k] = new THREE.InstancedBufferAttribute(new Float32Array(KAP * n), n); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); } g.instanceCount = 0; const o = new THREE.Mesh(g, bahan); o.customDepthMaterial = dalam; o.castShadow = o.receiveShadow = true; o.frustumCulled = false; m.scene.add(o); return { o, g, A, jari, h, n: 0, i }; });
    // jalan tanah berbatu yang mengikuti lekuk tanah
    const nx = 88, nz = 78, P = [], I = []; for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { P.push(PUSAT[0] + (i / nx - 0.5) * 2 * LUAS[0], 0, PUSAT[1] + (j / nz - 0.5) * 2 * LUAS[1]); if (i < nx && j < nz) { const a = j * (nx + 1) + i; I.push(a, a + nx + 1, a + 1, a + 1, a + nx + 1, a + nx + 2); } }
    const gj = new THREE.BufferGeometry(); gj.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); gj.setAttribute('normal', new THREE.Float32BufferAttribute(new Float32Array(P.length).map((_, i) => i % 3 === 1 ? 1 : 0), 3)); gj.setIndex(I); const bj = new THREE.MeshStandardMaterial({ roughness: 1, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    bj.onBeforeCompile = s => { Object.assign(s.uniforms, this.u); s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nvarying vec3 vD; ${GLSL_TINGGI}`).replace('#include <begin_vertex>', 'vec3 transformed = position; transformed.y = tinggi(position.xz) + .035; vD = transformed;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vD; uniform sampler2D uGali; float galian(vec2 p) { return texture2D(uGali, (p - vec2(-150., -220.)) / vec2(300., 270.)).r; } ${KEPALA_F.replace(/varying[^;]*;/g, '').replace(/uniform[^;]*;/g, '').replace('vec3 pancarR;', '')}`).replace('#include <color_fragment>', JALAN_F); }; bj.customProgramCacheKey = () => 'kampung-jalan';
    this.jalan = new THREE.Mesh(gj, bj); this.jalan.receiveShadow = true; this.jalan.frustumCulled = false; this.jalan.renderOrder = -1; m.scene.add(this.jalan); this._sambung();
  }
  // kampung mengikuti nasib kota: disusun ulang bersama tata letaknya, memberi tempat bagi bangunan utama, dan ikut hancur oleh setiap ledakan
  _sambung() {
    const K = this.K, kosong = K.kosongkan.bind(K), tambah = K.tambah.bind(K), ledak = K.ledak.bind(K), sedot = K.sedot.bind(K);
    K.kosongkan = () => { kosong(); this.tata(); }; K.tambah = o => { const b = tambah(o); if (!b.melayang) this.beriTempat(b.x, b.z, b.jari + 1.2); return b; }; K.ledak = (p, r, k, o = {}) => { this.hantam(p, r, k, o); return ledak(p, r, k, o); }; K.sedot = (p, r, ...a) => { this.hisap(p, r); return sedot(p, r, ...a); };
  }

  // ------------------------------------------------------------------ tata letak
  tata() {
    const R = undi(4177 + (this.noTata = (this.noTata || 0) + 1) * 7), t = this.E.u.uT.value, [bu, bv] = BLOK, [ju, jv] = JALAN; for (const J of this.jenis) J.n = 0; this.rumah = []; this.runtuh = 0; this.antre = []; this.tiang = []; for (const v of this.u.uSapu.value) v.set(0, 0, 0, -1); const [cu, cv] = kisi(...PUSAT);
    for (let i = Math.floor((cu - 125) / bu); i <= Math.ceil((cu + 125) / bu); i++) for (let j = Math.floor((cv - 115) / bv); j <= Math.ceil((cv + 115) / bv); j++) {
      const dalamU = bu - ju, dalamV = bv - jv; for (const sisi of [-1, 1]) { let u = -dalamU / 2 + 0.3; while (u < dalamU / 2 - 3) {
        const r = R(), k = r < 0.40 ? 0 : r < 0.68 ? 1 : r < 0.86 ? 2 : 3, J = this.jenis[k], s = 0.90 + R() * 0.22, lebar = J.jari * 1.78 * s; if (u + lebar > dalamU / 2 + 0.4) { u += 1.2; if (u > dalamU / 2 - 3) break; continue; } const pu = i * bu + bu / 2 + u + lebar / 2, pv = j * bv + bv / 2 + sisi * (dalamV / 2 - J.jari * 0.80 * s - 0.2 - R() * 0.5); u += lebar + R() * 0.55; if (R() < 0.07) continue;
        const [x, z] = dunia(pu, pv), e = Math.hypot((x - PUSAT[0]) / LUAS[0], (z - PUSAT[1]) / LUAS[1]); if (e > 0.90 + R() * 0.12 || Math.hypot(x, z - 2) < KOSONG + J.jari || J.n >= KAP) continue; const rot = -PUTAR + (sisi > 0 ? 0 : Math.PI) + (R() - 0.5) * 0.10, h = { J, i: J.n++, x, z, jari: J.jari * s, tinggi: J.h * s, hancur: 0, seed: R(), rot, s: [s * (0.96 + R() * 0.1), s * (0.92 + R() * 0.18), s] };
        J.A.iB.array.set([...h.s, h.seed], h.i * 4); J.A.iH.array.set([0, 0, 0, 0], h.i * 4); J.A.iM.array[h.i] = 0; J.A.iA.array.set([x, t + 0.05 + Math.hypot(x, z) * 0.006 + R() * 0.12, z, rot], h.i * 4); this.rumah.push(h);
      } }
    }
    for (const J of this.jenis) { J.g.instanceCount = J.n; for (const k in J.A) J.A[k].needsUpdate = true; }
  }
  // rumah yang menempati lahan bangunan utama ditiadakan
  beriTempat(x, z, r) { for (const h of this.rumah) if (!h.pergi && Math.hypot(h.x - x, h.z - z) < r + h.jari * 0.75) { h.pergi = true; h.hancur = h.hancur || -1; h.J.A.iB.array.fill(0, h.i * 4, h.i * 4 + 3); h.J.A.iB.needsUpdate = true; } }
  // tinggi atap yang masih berdiri di titik ini, supaya pemain melayang di atasnya
  atap(x, z) { let t = 0; for (const h of this.rumah) if (!h.hancur) { const dx = h.x - x, dz = h.z - z; if (Math.abs(dx) < h.jari && Math.abs(dz) < h.jari) { const d = Math.hypot(dx, dz) / h.jari; if (d < 1) t = Math.max(t, h.tinggi * Math.min(1, (1 - d) * 3)); } } return t; }

  // ------------------------------------------------------------------ kehancuran
  _hancurkan(h, vx, vy, vz, bara) { const A = h.J.A, t = this.E.u.uT.value; h.hancur = t; A.iH.array.set([t, vx, vy, vz], h.i * 4); A.iM.array[h.i] = bara; A.iH.needsUpdate = A.iM.needsUpdate = true; this.runtuh++; if (this.G.keadaan === 'main') { this.G.skor += 25; this.sapu = (this.sapu || 0) + 1; }
    if (bara > -0.5) { this.antre.push([h, vx, vz]); if (this.tiang.length < 8 && Math.random() < 0.07) this.tiang.push({ x: h.x + vx * 0.5, z: h.z + vz * 0.5, t: 0, jeda: 0.8 + Math.random(), lama: 6 + Math.random() * 5, s: 0.8 + Math.random() * 0.7 }); } }
  // debu tiap rumah keluar bergiliran, paling banyak sembilan rumah per langkah, dipilih acak supaya merata di seluruh daerah yang hancur
  _kepul() { for (let i = 0; i < 9 && this.antre.length; i++) { const [h, vx, vz] = this.antre.splice(Math.floor(Math.random() * this.antre.length), 1)[0], y = tinggi(h.x, h.z), d = Math.hypot(vx, vz) || 1, arah = V(vx / d, 0.35, vz / d), kuat = Math.min(1.6, d / 16); this.E.sembur(V(h.x, y + 0.8, h.z), arah, 3, h.jari * 0.8, '#8f7266', { laju: 5 + d * 0.42, ukuran: 4.2 + kuat * 1.6, umur: 2.3, sebar: 0.45, alfa: 0.62 }); if (i < 3) this.E.serpihan(V(h.x, y + 2, h.z), 5, 9, '#7a5c40', 0.24); } if (this.antre.length > 160) this.antre.length = 160; }
  // bola ledakan: rumah di dalamnya terlempar menjauh, atau searah `arah`
  hantam(p, r, kuat, { angkat = 0.35, hangus = 0, arah = null } = {}) {
    let n = 0; for (const h of this.rumah) { if (h.hancur) continue; const dx = h.x - p.x, dz = h.z - p.z, d = Math.hypot(dx, dz); if (d > r + h.jari * 0.7) continue; const y = tinggi(h.x, h.z); if (p.y - y > r + h.tinggi || p.y - y < -r - 3) continue; let ax = d > 0.3 ? dx / d : rnd(-1, 1), az = d > 0.3 ? dz / d : rnd(-1, 1); if (arah) { ax = ax * 0.5 + arah.x * 0.7; az = az * 0.5 + arah.z * 0.7; } const f = Math.max(-2, kuat) * (1.05 - 0.55 * Math.min(1, d / (r + h.jari))) * 0.72; this._hancurkan(h, ax * f, Math.max(1.5, f * (0.42 + angkat * 0.6)), az * f, hangus); n++; } return n;
  }
  // muka gelombang berjari-jari r dari q: semua rumah yang sudah dilewatinya tersapu keluar
  gelombang(q, r, laju, naik = 8, bara = 0) { for (const h of this.rumah) { if (h.hancur) continue; const dx = h.x - q.x, dz = h.z - q.z, d = Math.hypot(dx, dz); if (d > r) continue; const k = laju / (d || 1); this._hancurkan(h, dx * k, naik, dz * k, bara); } }
  // sabuk selebar w di sekitar q yang bergerak searah d (bilah, ombak, terkaman)
  sapuan(q, d, w, laju = 16, naik = 6, bara = 0, dalam = 4, atas = 5) { let n = 0; for (const h of this.rumah) { if (h.hancur) continue; const dx = h.x - q.x, dz = h.z - q.z, maju = dx * d.x + dz * d.z; if (Math.abs(maju) > dalam + h.jari * 0.5 || Math.abs(dx * -d.z + dz * d.x) > w + h.jari * 0.4) continue; if (q.y - tinggi(h.x, h.z) > h.tinggi + atas) continue; this._hancurkan(h, d.x * laju, naik, d.z * laju, bara); n++; } return n; }
  // singkirkan puing kampung dari lingkaran berjari-jari r, supaya bentuk kawahnya terlihat
  bersihkan(p, r) { const L = this.u.uSapu.value; L[this.iS = ((this.iS ?? -1) + 1) % L.length].set(p.x, p.z, r, this.E.u.uT.value); }
  // tersedot ke sebuah titik di langit
  hisap(p, r) { this.u.uHisap.value.copy(p); for (const h of this.rumah) if (!h.hancur && Math.hypot(h.x - p.x, h.z - p.z) < r && Math.random() < 0.16) this._hancurkan(h, 0, 0, 0, -1); }

  langkah(dt) {
    if (this.antre.length) this._kepul();
    // tiang asap dari sebagian reruntuhan, condong tertiup angin sore
    for (const a of this.tiang) { a.t += dt; if ((a.jeda -= dt) > 0) continue; a.jeda = 0.17; this.E.asap.tambah(V(a.x + rnd(-0.6, 0.6), tinggi(a.x, a.z) + 1, a.z + rnd(-0.6, 0.6)), V(rnd(0.8, 2.2), rnd(5.5, 7.5) * a.s, rnd(-1, 0.2)), rnd(3.2, 4.4), 1.6 * a.s, rnd(6, 9) * a.s, 2, _asap, 0.55 * (1 - Math.max(0, a.t / a.lama - 0.6) * 2), 0.10, -0.25, rnd(0, 6.283), rnd(-0.3, 0.3), this.E.t); } this.tiang = this.tiang.filter(a => a.t < a.lama); const G = this.G, tumbuh = G.permainanMode === 'bebas' || G.babak?.tumbuh || G.babak?.latihan, t = this.E.u.uT.value; if (!tumbuh || G.keadaan !== 'main' || (this._tT = (this._tT || 0) - dt) > 0) return; this._tT = 0.25;
    // di mode bebas dan latihan, rumah berdiri lagi setelah keadaannya tenang
    for (const h of this.rumah) if (h.hancur > 0 && !h.pergi && t - h.hancur > 13 + h.seed * 6 && Math.random() < 0.35) { h.hancur = 0; const A = h.J.A; A.iH.array.fill(0, h.i * 4, h.i * 4 + 4); A.iM.array[h.i] = 0; A.iA.array[h.i * 4 + 1] = t; A.iH.needsUpdate = A.iM.needsUpdate = A.iA.needsUpdate = true; }
  }
}
