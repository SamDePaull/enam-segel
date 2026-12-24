// 雷爪 Cakar Guntur: tiga cakar petir tumbuh dari jari, pemain melesat menembus sasaran, hening sekejap, lalu sasarannya terbelah.
import { V, tinggi, THREE, rnd, kilatan, jepit, dekat, redaKe, papan, simpan } from './bantu.js';
import { DERAU3 } from 'jurus/efek.js';

const KUNING = '#ffe23a', PUTIH = '#fffbe0';
// tiga bilah melengkung dengan tepi bergerigi yang berganti 24 kali per detik; k = panjang yang sudah tumbuh
const CAKAR = `varying vec2 vUv; uniform float uT, k, uA; ${DERAU3}
  void main() { vec2 q = vUv * 2. - 1.; vec3 w = vec3(0.); float al = 0., pd = 0., g = floor(uT * 24.); for (int i = 0; i < 3; i++) { float fi = float(i), t = (q.y + .86) / 1.72, s = fi - 1.; if (t < 0. || t > k) continue; float cx = s * (.40 - .16 * t) - .30 + .74 * pow(t, 1.7) + (n31(vec3(t * 9., fi * 7., g)) - .5) * .085 + (n31(vec3(t * 26., fi * 3., g + 5.)) - .5) * .045; float tb = .098 * pow(1. - t / max(k, .01), .55) * smoothstep(0., .10, t) + .004, d = abs(q.x - cx) / tb; pd += exp(-d * d * .16) * .30 * (1. - t * .5); float a = 1. - smoothstep(1.24, 1.36, d); vec3 c = mix(vec3(1.25, 1.18, .80), vec3(1.02, .60, .01), smoothstep(.24, .34, d)); c = mix(c, vec3(.06, .04, .02), smoothstep(.90, 1.0, d)); w = mix(w, c, a); al = max(al, a); }
    vec3 cp = vec3(.62, .38, .02) * pd * (1. - al); gl_FragColor = vec4((w * al + cp) * uA, al * uA); }`;

export function cakar(N, { asal, T, isi, sebab, h, kali }) {
  const { m, E, K, S } = N, P0 = N.terbang.p.clone(), b = T.b, C = b ? V(b.pusat.x, jepit(T.p.y, tinggi(b.x, b.z) + 2.5, b.pos.y + b.tinggi * 0.75), b.pusat.z) : T.p.clone().setY(T.p.y + 1.6), d = V().subVectors(C, h ? P0 : asal), datar = V(d.x, 0, d.z).normalize(), jari = b ? b.jari : 3; d.normalize(); const X = V(-datar.z, 0, datar.x), miring = rnd(0.62, 0.86) * (Math.random() < 0.5 ? 1 : -1), n = V(0, 1, 0).multiplyScalar(Math.cos(miring)).addScaledVector(X, Math.sin(miring)).normalize(), U = V().crossVectors(n, datar).normalize();
  const kicau = p => { S.main('kicau'); E.petir(p, p.clone().add(V(rnd(-1, 1), rnd(-1.2, 0.3), rnd(-1, 1)).multiplyScalar(1.6)), { warna: KUNING, lebar: 0.012, umur: 0.12, cabang: 1, terang: 0.7 }); };
  // goresan yang tertinggal di udara, lalu belahannya
  const gores = () => { for (let i = -1; i <= 1; i++) { const p = C.clone().addScaledVector(n, i * jari * 0.52); E.sabetan(p, U, jari * 4.4 + 9, { warna: KUNING, lebar: 0.95 * kali, lama: 0.5, lengkung: 0.5, terang: 0.95, normal: datar, tunda: (i + 1) * 0.035 }); E.sabetan(p, U, jari * 3.4 + 7, { warna: '#fff2a0', lebar: 0.26 * kali, lama: 0.4, lengkung: 0.5, terang: 1.1, normal: datar, tunda: (i + 1) * 0.035 }); } S.main('tebas'); };
  const belah = () => {
    let putus = 0; if (b && !b.mati) for (let i = -1; i <= 1; i++) { const t = C.clone().addScaledVector(n, i * jari * 0.52); if (t.y > tinggi(b.x, b.z) + 0.6) putus += K.tebas(b, t, n, datar, sebab); }
    for (let i = -1; i <= 1; i++) { const p = C.clone().addScaledVector(n, i * jari * 0.52); kilatan(m, p.clone().addScaledVector(U, -jari * 1.7 - 3), p.clone().addScaledVector(U, jari * 1.7 + 3), { lebar: 0.42 * kali, lama: 0.36, cabang: 4, goyang: 0.07, warna: KUNING }); E.percik(p, 26 * kali, 24, KUNING, { ukuran: 0.11, umur: 0.6, arah: datar, kerucut: 1.2, sebar: jari * 0.4, terang: 1.2 }); }
    K.ledak(C, (2.4 + isi * 2.2) * kali, 14 + isi * 6, { hangus: 0.9, sebab, arah: datar, angkat: 0.5 }); if (h) K.ledak(C.clone().setY(tinggi(C.x, C.z) + 1.4), (2.0 + isi * 1.6) * kali, 12, { hangus: 0.9, sebab, arah: datar, angkat: 0.6 });
    E.kubah(C, (jari + 6) * kali, KUNING, 0.4, 0.8); E.cahaya(C, 9 * kali, '#ffd84a', 0.22, 1.0); E.sinarKilat(C, '#ffd860', 420 * kali, 0.5); E.cincinTegak(C, datar, (jari + 9) * kali, KUNING, { lama: 0.5, tebal: 0.07 }); E.serpihan(C, 34 * kali, 15, '#8a7a62', 0.26, { arah: datar, sebar: jari * 0.5 }); E.debu(C.clone().setY(tinggi(C.x, C.z) + 0.5), 18 * kali, jari, '#a59a80', { ukuran: 4, laju: 12, atas: 0.35 }); E.petirTanah(C, 12 * kali, 6, { warna: KUNING, lebar: 0.06, umur: 0.4, terang: 0.7 }); m.dunia.bakar(C.x, C.z, jari + 2, 1, 1); m.dunia.kejut(C.x, C.z, 1.2, 40, 44); E.bengkok(C, 16 * kali, 0.9, 0.5); S.main('petir'); S.ledak(0.7 + isi * 0.5 * kali, h ? 14 : 34); m.getar(0.95 * (h ? 1 : 0.5)); N.aksara.bunyi(putus ? 'ザシュッ' : 'バリバリ', C, KUNING, { ukuran: 1.25, paksa: !!h });
    dekat(N, C, 18, h ? Math.round(isi * 2) : 0, [b]).forEach((q, k) => N.tambahAktif({ langkah: (dt, t) => { if (t < 0.10 + k * 0.12) return; kilatan(m, C, q.pusat, { lebar: 0.34, lama: 0.36, cabang: 4, goyang: 0.2, warna: KUNING }); K.ledak(q.pusat.clone(), 2 + isi * 2, 13, { hangus: 1, sebab, angkat: 0.5 }); E.percik(q.pusat, 34, 18, KUNING, { ukuran: 0.13, umur: 0.6 }); S.main('petir'); return false; } }));
  };
  if (!h) { let g = false; N.tambahAktif({ langkah: (dt, t) => { if (!g) { g = true; kilatan(m, asal, C, { lebar: 0.2, lama: 0.24, cabang: 2, warna: KUNING }); gores(); } if (t < 0.24) return; belah(); return false; } }); return; }

  const o = simpan(N, 'cakar', () => papan(m, CAKAR)), siap = 0.24, B = N.terbang, akhir = C.clone().addScaledVector(datar, jari + 17), jr = P0.distanceTo(C), lama = jepit(jr / 120, 0.20, 0.40) + 0.10; akhir.x = jepit(akhir.x, -76, 76); akhir.z = jepit(akhir.z, -120, 32); akhir.y = Math.max(tinggi(akhir.x, akhir.z) + 1.72, Math.min(C.y + 1.5, tinggi(akhir.x, akhir.z) + 7)); if (b && akhir.distanceTo(b.pusat) < jari + 5) akhir.copy(P0).setY(Math.max(P0.y, C.y + 2));   // sasaran di tepi dunia: tebas dari depan saja
  const K1 = C.clone().multiplyScalar(2).addScaledVector(P0, -0.5).addScaledVector(akhir, -0.5), lalu = [-1, 0, 1].map(() => null); let tahap = 0, tT = -1, tK = 0; m.scene.add(o);   // tahap: 0 mengisi, 1 melesat, 2 hening, 3 terbelah
  o.u.uA.value = 1;
  N.tambahAktif({ langkah: (dt, t) => {
    const pus = h.telapak, cam = m.kamera, tpv = 1 + m._campur * 1.4, luncur = tahap === 1; o.position.copy(pus).add(V(0.02, 0.16 * tpv, -0.16).applyQuaternion(cam.quaternion)); o.quaternion.copy(cam.quaternion); o.scale.setScalar((0.30 + 0.12 * redaKe(t / siap)) * tpv * (luncur ? 1.35 : 1)); o.u.k.value = redaKe(t / siap, 2); if (tahap >= 2) { if (tT < 0) tT = t; o.u.uA.value = Math.max(0, 1 - (t - tT) * 5); }
    if ((tK -= dt) <= 0 && tahap < 2) { tK = 0.035; kicau(pus); m.getar(0.16); }
    if (tahap === 0 && t >= siap) {
      tahap = 1; S.main('angin'); S.main('hempas'); m.garis = 1; m.fovDorong = 17; E.cincinTegak(P0, d, 5, PUTIH, { lama: 0.45, tebal: 0.10 }); E.debu(V(P0.x, tinggi(P0.x, P0.z) + 0.3, P0.z), 14, 1.4, '#cbbf98', { ukuran: 2.2, laju: 8, atas: 0.3, umur: 1.3 }); let kena = false;
      B.luncur(lama, (k, p) => {
        const s = k < 0.5 ? 0.5 * Math.pow(k * 2, 1.5) : 0.5 + 0.5 * redaKe((k - 0.5) * 2, 2), a = (1 - s) * (1 - s), c = 2 * s * (1 - s), e = s * s; p.set(P0.x * a + K1.x * c + akhir.x * e, P0.y * a + K1.y * c + akhir.y * e, P0.z * a + K1.z * c + akhir.z * e); p.y = Math.max(p.y, B.dasar); m.garis = 1; m.fovDorong = Math.max(m.fovDorong, 12); N.kampung.hantam(p, 2.8, 17, { angkat: 0.5, hangus: 0.5, arah: d });
        [-1, 0, 1].forEach((i, j) => { const q = p.clone().addScaledVector(X, 0.7 + i * 0.55).add(V(0, -0.35 + i * 0.25, 0)); if (lalu[j]) { E.petir(lalu[j], q, { warna: '#ffc81e', lebar: 0.05, umur: 0.8, acak: 0.05, cabang: 0, terang: 0.55 }); } lalu[j] = q; }); m.dunia.bakar(p.x, p.z, 1.6, 0.5, 1); m.dunia.kejut(p.x, p.z, 0.8, 26, 14); E.percik(p.clone().addScaledVector(X, 0.6), 3, 7, KUNING, { ukuran: 0.05, umur: 0.5, grav: 3, terang: 1.1 });
        if (!kena && s >= 0.5 - jari / Math.max(jr, 1) * 0.4) { kena = true; gores(); m.benturan(1, '#fff3b8'); m.getar(0.8); m.lambat(0.35, 0.10); E.layarKilat(0.22, '#fff2b0'); }
      }, () => { tahap = 2; B.v.x += datar.x * 5; B.v.z += datar.z * 5; if (!m.kurangiGerak) B.lihatKe(() => C, 1.25, 8.5); });
    }
    if (tahap === 2 && tT >= 0 && t - tT > 0.30) { tahap = 3; belah(); m.lambat(0.25, 0.22); }
    if (tahap === 3 && t - tT > 0.7) return false;
  }, selesai: () => m.scene.remove(o) });
}
