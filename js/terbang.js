// Melayang bebas: maju, mundur, naik, turun, menyamping, dan menoleh satu lingkaran penuh. Masukannya papan ketik, tetikus, tuas sentuh, atau telapak kiri di depan kamera.
import { V, jepit, tinggi, THREE } from 'jurus/permainan.js';
import { pegas } from 'jurus/pose.js';

const MATA = 1.72, BATAS = { x: 78, z0: -122, z1: 34, atas: 72 }, LAJU = { maju: 17, samping: 12, naik: 12 };   // meter dan meter per detik
const tunduk = H => -0.045 - 0.95 * (1 - Math.exp(-H / 46));   // makin tinggi, pandangan makin menunduk supaya kota tetap di tengah layar
const ARAH = { KeyW: ['z', 1], ArrowUp: ['z', 1], KeyS: ['z', -1], ArrowDown: ['z', -1], KeyA: ['t', 1], ArrowLeft: ['t', 1], KeyD: ['t', -1], ArrowRight: ['t', -1], KeyQ: ['x', -1], KeyE: ['x', 1], Space: ['y', 1], ShiftLeft: ['y', -1], ShiftRight: ['y', -1] };
const jalan = (v, k, ke, r, dt) => { v[k] += (ke - v[k]) * (1 - Math.exp(-dt * r)); };

export class Terbang {
  constructor(G) {
    this.G = G; this.m = G.mesin; this.P = G.pemain; this.P.terbang = this; this.tekan = new Set(); this.v = { x: 0, y: 0, z: 0, t: 0 }; this.sentuh = null; this.tuas = null; this.paksa = null; this.hub = 0; this._j = {}; this.p = G.mesin.pihak.clone(); this.ulang(true);   // p = letak mata; disalin ke mesin di akhir frame, supaya kamera dan badan selalu memakai letak yang sama
    const M = this.m; M.batasYaw = Infinity; M.batasPitch = [-1.35, 1.05]; M.orbit = 1; this.bahu = { ...M.bahuK };
    addEventListener('blur', () => this.tekan.clear());
  }
  get dasar() { return tinggi(this.p.x, this.p.z) + MATA + (this.atap || 0); }
  get ketinggian() { return Math.max(0, this.p.y - this.dasar); }
  get laju() { return Math.hypot(this.v.x, this.v.y, this.v.z); }

  ulang(menu) {
    const M = this.m; this.tekan.clear(); this.tuas = null; this.paksa = null; Object.assign(this.v, { x: 0, y: 0, z: 0, t: 0 }); this.yaw = 0; this.dongak = 0; this.oto = 0; this.hub = 0; this.kunciPandang = null; M.sudut.yaw = Math.atan2(Math.sin(M.sudut.yaw), Math.cos(M.sudut.yaw)); if (M.vSudut) M.vSudut.yaw = M.vSudut.pitch = 0;
    this.p.set(0, tinggi(0, 2) + MATA, 2); M.pihak.copy(this.p); M.miringK = 0; this.P.sikap.condong = this.P.sikap.miring = 0; if (menu) { M.sudut.yaw = 0; }
  }
  // true = tombolnya milik kendali terbang
  kunci(kode, turun) { if (!ARAH[kode]) return false; if (turun) this.tekan.add(kode); else this.tekan.delete(kode); return true; }
  seret(dx, dy) { this.yaw -= dx * 0.0042; this.dongak = jepit(this.dongak - dy * 0.0036, -1.1, 1.1); }

  // sasaran laju dari semua masukan, -1..1 di tiap sumbu
  _mau() {
    const q = { x: 0, y: 0, z: 0, t: 0 }; for (const k of this.tekan) { const [s, n] = ARAH[k]; q[s] += n; } for (const T of [this.sentuh, this.tuas]) if (T) for (const s in q) q[s] += T[s] || 0;
    for (const s in q) q[s] = jepit(q[s], -1, 1); return q;
  }

  langkah(dt, dtN, boleh) {
    const p = this.p, v = this.v, M = this.m, q = boleh && !this.paksa ? this._mau() : { x: 0, y: 0, z: 0, t: 0 }; if (dt <= 0) return;
    if (this.paksa) { const f = this.paksa; f.t += dt; const lalu = _a.copy(p); f.fn(Math.min(1, f.t / f.lama), p, dt); _b.subVectors(p, lalu).divideScalar(dt); v.x = _b.x; v.y = _b.y; v.z = _b.z; if (f.t >= f.lama) { this.paksa = null; v.x *= 0.12; v.y *= 0.05; v.z *= 0.12; f.selesai?.(); } }
    else {
      const s = Math.sin(this.yaw), c = Math.cos(this.yaw), mx = -s * q.z * LAJU.maju + c * q.x * LAJU.samping, mz = -c * q.z * LAJU.maju - s * q.x * LAJU.samping, r = q.x || q.z ? 3.4 : 2.6; jalan(v, 'x', mx, r, dt); jalan(v, 'z', mz, r, dt); jalan(v, 'y', q.y * LAJU.naik, q.y ? 4 : 3.2, dt); p.x += v.x * dt; p.y += v.y * dt; p.z += v.z * dt; this._batas(dt); this._tabrak();
      if (q.x || q.y || q.z) this.hub += Math.hypot(v.x, v.y, v.z) * dt;   // jarak yang sudah ditempuh, dipakai latihan
    }
    const at = this.G.kendali?.kampung?.atap(p.x, p.z) || 0; this.atap = (this.atap || 0) + (at - (this.atap || 0)) * (1 - Math.exp(-dt * 9)); const dasar = this.dasar; if (p.y < dasar) { p.y = dasar; if (v.y < -7 && !this.paksa) { M.efek.debu(V(p.x, dasar - MATA + 0.1, p.z), 14, 0.8, '#c9b58c', { ukuran: 1.5, laju: 5, atas: 0.2, umur: 1.2, alfa: 0.5 }); M.dunia.kejut(p.x, p.z, 0.8, 18, 10); M.getar(0.25); } v.y = Math.max(0, v.y); }
    jalan(v, 't', q.t * 1.75, q.t ? 7 : 11, dtN); if (!this.kunciPandang) this.yaw += v.t * dtN; this._sikap(dt); this._angin(dt);
  }
  // tepi dunia: makin dekat makin berat, tidak pernah menabrak dinding
  _batas(dt) { const p = this.p, v = this.v, t = (k, lo, hi) => { if (p[k] < lo) { p[k] += (lo - p[k]) * Math.min(1, dt * 5); v[k] = Math.max(v[k], 0); } else if (p[k] > hi) { p[k] += (hi - p[k]) * Math.min(1, dt * 5); v[k] = Math.min(v[k], 0); } }; t('x', -BATAS.x, BATAS.x); t('z', BATAS.z0, BATAS.z1); t('y', -20, BATAS.atas); }
  // bangunan yang masih berdiri: berdiri di atapnya, atau meluncur di sisinya
  _tabrak() {
    const p = this.p; for (const b of this.m.kota.bangunan) {
      if (b.mati || b.runtuh || b.melayang) continue; const dx = p.x - b.pusat.x, dz = p.z - b.pusat.z, R = b.jari * 0.80 + 0.5, d = Math.hypot(dx, dz); if (d > R) continue; const atap = b.pos.y + b.tinggi * Math.min(1, b.berdiri / b.awal + 0.05) + MATA; if (p.y > atap) continue;
      if (p.y > atap - 1.6) { p.y = atap; this.v.y = Math.max(0, this.v.y); } else { const k = (R - d) / (d || 1); p.x += dx * k; p.z += dz * k; }
    }
  }
  // badan condong searah laju, kaki tertinggal di belakang; kamera ikut miring sedikit saat berbelok
  _sikap(dt) {
    const v = this.v, M = this.m, y = M.sudut.yaw, s = Math.sin(y), c = Math.cos(y), maju = -(v.x * s + v.z * c), samping = v.x * c - v.z * s, udara = jepit(this.ketinggian / 1.2, 0, 1), S = this.P.sikap;
    S.condong = pegas(this._j, 'c', S.condong, udara * jepit(maju / LAJU.maju, -0.55, 1.6) * 0.72 + (1 - udara) * jepit(maju / LAJU.maju, -1, 1) * 0.22, 6, dt); S.miring = pegas(this._j, 'm', S.miring, -udara * jepit(samping / LAJU.samping + v.t * 0.28, -1.4, 1.4) * 0.30, 6, dt); this.udara = pegas(this._j, 'u', this.udara || 0, udara, 7, dt); this.majuK = pegas(this._j, 'mk', this.majuK || 0, maju / LAJU.maju, 7, dt);
    M.miringK = M.kurangiGerak ? 0 : pegas(this._j, 'k', M.miringK, jepit(v.t * 0.022 - samping * 0.0022, -0.07, 0.07), 5, dt); const cepat = Math.max(0, this.laju - 9) / 10; if (cepat > 0 && !M.kurangiGerak) { M.fovDorong = Math.max(M.fovDorong, Math.min(9, cepat * 5)); if (this.laju > 24) M.garis = Math.max(M.garis, 0.35); }
  }
  _angin(dt) {
    const E = this.m.efek, p = this.p, L = this.laju, H = this.ketinggian; this.G.suara.setAngin(jepit(L / 22 + H / 90, 0, 1.3)); if (H > 0.4 && H < 7 && Math.random() < dt * (6 + L)) { const y = tinggi(p.x, p.z); this.m.dunia.kejut(p.x, p.z, 0.16 + L * 0.02, 10, 6 + L * 0.4); if (Math.random() < 0.35) E.debu(V(p.x, y + 0.15, p.z), 2, 0.9, '#cbbb92', { ukuran: 0.9, laju: 3, atas: 0.15, umur: 0.8, alfa: 0.25 }); }
    if (L > 11 && Math.random() < dt * L * 1.6) { const d = _a.set(this.v.x, this.v.y, this.v.z).normalize(), q = this.m.kamera.position.clone().addScaledVector(d, 9 + Math.random() * 9).add(V((Math.random() - 0.5) * 13, (Math.random() - 0.5) * 8, (Math.random() - 0.5) * 13)); E.sinar.tambah(q, d.clone().multiplyScalar(-6), 0.45, 0.02, 0.015, 0, _putih, 0.5, 0, 0, 0, 0.9, E.t); }
  }

  // ------------------------------------------------------------------ pandangan
  // Tetikus: penunjuk bebas untuk membidik, didorong ke tepi untuk menoleh. Kamera: tangan kanan berlaku sama. Makin tinggi terbang, pandangan makin menunduk supaya kota tetap terlihat
  pandangan(dt, main, h, bidik, redam = 1) {
    const M = this.m, S = M.sudutMau, P = this.P, G = this.G; M.wSudut = 0; if (!main) { S.yaw = -Math.sin(M.nyata * 0.13) * 0.083; S.pitch = -0.045; G._tepi(0); return; }
    if (this.kunciPandang) { const k = this.kunciPandang; k.t += dt; const [y, x] = k.fn(k.t); S.yaw = y; S.pitch = x; M.wSudut = k.w || 9; if (k.t > k.lama) { this.kunciPandang = null; this.yaw = y; this.dongak = x - this.oto; } G._tepi(0); return; }
    const bx = h.bidik.x, by = h.bidik.y, tikus = P.sumber === 'tikus', K = P.tikus; let vx = 0, vy = 0;
    if (bidik && (!tikus || (!K.diam && !G.seret && (!K.sentuh || K.turun)))) { const mati = tikus ? K.sentuh ? 0.36 : 0.25 : 0.24, u = jepit((Math.abs(bx - 0.5) - mati) / (0.46 - mati), 0, 1), w = jepit((Math.abs(by - 0.47) - 0.27) / 0.17, 0, 1); vx = -Math.sign(bx - 0.5) * Math.pow(u, 1.3) * (tikus ? 1.9 : 1.6); vy = -Math.sign(by - 0.47) * Math.pow(w, 1.3) * 1.0; }
    vx *= redam; vy *= redam; const J = this._pj ||= { x: 0, y: 0 }; jalan(J, 'x', vx, vx ? 6.5 : 13, dt); jalan(J, 'y', vy, vy ? 6.5 : 13, dt); this.yaw += J.x * dt; this.dongak = jepit(this.dongak + J.y * dt, -1.1, 1.1); const H = this.ketinggian; this.oto += (tunduk(H) - this.oto) * (1 - Math.exp(-dt * 2.2)); this._kabut(H);
    if (!vy && !G.seret && Math.abs(this.v.y) + Math.abs(this.majuK || 0) * 4 > 3) this.dongak *= Math.exp(-dt * 0.5);   // selagi terbang, dongakan pelan-pelan kembali rata
    S.yaw = this.yaw - (bx - 0.5) * 0.14; S.pitch = this.oto + this.dongak - (by - 0.45) * 0.30; G._tepi((J.x + this.v.t) / 1.9);
  }
  // udara di atas lebih jernih: kabut menipis seiring ketinggian, jadi kota di bawah tidak pucat
  _kabut(H) { const D = this.m.dunia, f = this.m.scene.fog, k = 1 - 0.50 * jepit((H - 4) / 46, 0, 1); this.kabut0 ??= f.density; f.density = this.kabut0 * k; D.u.uKuatKabut.value = this.kabut0 * k; }
  // arahkan pandangan ke sebuah titik selama `lama` detik, lalu kembalikan kendalinya ke pemain
  lihatKe(titik, lama, w = 9) { const M = this.m; this.kunciPandang = { t: 0, lama, w, fn: () => { const t = typeof titik === 'function' ? titik() : titik, d = _c.subVectors(t, M.pihak), y0 = M.sudutMau.yaw; let y = Math.atan2(-d.x, -d.z); y += Math.round((y0 - y) / 6.28318) * 6.28318; return [y, jepit(Math.atan2(d.y, Math.hypot(d.x, d.z)), -1.2, 0.95)]; } }; }
  // gerak yang diatur jurus: fn(k 0..1, posisi, dt)
  luncur(lama, fn, selesai) { this.paksa = { t: 0, lama, fn, selesai }; }
}
const _a = V(), _b = V(), _c = V(), _putih = new THREE.Color('#ffffff');
export { MATA, tunduk };
