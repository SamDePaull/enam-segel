// 風独楽 Gasing Angin: gasing kayu berlukis membesar dari telapak, mengebor satu bangunan, lalu melompat ke bangunan berikutnya.
import { V, tinggi, THREE, rnd, jepit, dekat, redaKe, simpan } from './bantu.js';
import { tinta, benda, DERAU3 } from '../tinta.js';
import { warnai } from '../pahat.js';

const HIJAU = '#58d58a', R0 = [[0, -1.06], [0.05, -1.0], [0.10, -0.74], [0.13, -0.70], [0.50, -0.34], [0.86, 0.0], [1.0, 0.16], [1.0, 0.27], [0.93, 0.35], [0.62, 0.42], [0.24, 0.46], [0.16, 0.50], [0.13, 0.84], [0.17, 0.90], [0.10, 0.96], [0, 0.97]];
// kayu berlapis cat: lingkaran merah, krem, dan hijau di atas; gigi gergaji krem di sisi; pasak besi di bawah
function bahan(N) {
  return simpan(N, 'gasing', () => {
    const m = N.m, g = warnai(new THREE.LatheGeometry(R0.map(p => new THREE.Vector2(...p)), 56)), kayu = tinta(m, { garis: 0.003, maks: 0.10, frag: `float r = length(vP.xz), a = atan(vP.z, vP.x), y = vP.y; vec3 mr = vec3(.70, .075, .035), kr = vec3(.90, .83, .66), hj = vec3(.045, .27, .16), em = vec3(.86, .56, .12);
      if (y > .30) { w = mr; w = mix(w, kr, step(r, .86)); w = mix(w, hj, step(r, .74)); w = mix(w, em, step(r, .50)); w = mix(w, kr, step(r, .44)); w = mix(w, mr, step(r, .30)); float bg = step(.5, fract(a * 2.546)) * step(.52, r) * step(r, .72); w = mix(w, em, bg * .85); } else if (y > -.71) { float z = abs(fract(a * 2.228) - .5) * 2.; w = mix(mr, kr, step(y, -.02 - z * .20) * step(-.40 - z * .12, y)); w = mix(w, hj, step(y, -.52)); w *= .92 + .08 * sin(y * 60.); } else { w = vec3(.30, .31, .34); kilap = 1.2; } kilap += .55; ao = 1.;` }), M = benda(g, kayu);
    // dua selubung angin: garis-garis kuas yang berpilin
    const angin = new THREE.ShaderMaterial({ uniforms: { uT: m.efek.u.uT }, side: THREE.DoubleSide, transparent: true, depthWrite: false, vertexShader: 'varying vec2 vUv; varying vec3 vP; void main() { vUv = uv; vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: `varying vec2 vUv; varying vec3 vP; uniform float uT; ${DERAU3} void main() { float a = vUv.x * 6.2832, y = vUv.y, g = n31(vec3(cos(a) * 2., sin(a) * 2., y * 3. - uT * 2.)); float s = fract((a * 3. + y * 9. + g * 1.6) / 6.2832); float tb = .20 * sin(y * 3.1416) + .02, d = abs(s - .5); if (d > tb) discard; vec3 c = mix(vec3(.80, .96, .86), vec3(.16, .56, .36), smoothstep(tb * .22, tb * .55, d)); c = mix(c, vec3(.03, .17, .13), smoothstep(tb * .78, tb * .90, d)); gl_FragColor = vec4(c, .90 * smoothstep(0., .12, y) * smoothstep(1., .80, y)); }` }); angin.bersama = true;
    const c1 = new THREE.CylinderGeometry(1.42, 0.34, 1.9, 40, 10, true), c2 = new THREE.CylinderGeometry(1.95, 0.62, 1.35, 40, 10, true); c1.translate(0, -0.05, 0); c2.translate(0, 0.12, 0); return { M, angin, c1, c2 };
  });
}

export function gasing(N, { asal, T, isi, sebab, h, kali }) {
  const { m, E, K, S } = N, B = bahan(N), G = new THREE.Group(), kayu = B.M.clone(), a1 = new THREE.Mesh(B.c1, B.angin), a2 = new THREE.Mesh(B.c2, B.angin); for (const x of [a1, a2]) { x.renderOrder = 6; x.frustumCulled = false; } G.add(kayu, a1, a2); G.scale.setScalar(0.01); m.scene.add(G);
  const R = (2.1 + isi * 2.1) * (h ? 1 : 0.55), pos = asal.clone(), mulai = V(), ke = V(), lalu = V(), pernah = []; let tahap = 0, tT = 0, b = T.b, sisa = h ? 1 + Math.round(isi * 2) : 0, tik = 0, puncak = 0, lama = 0.3; S.main('angin'); if (h) N.aksara.bunyi('ギュルル', [0.62, 0.42], HIJAU, { ukuran: 0.95, paksa: true });
  // titik bor: masuk dari sisi yang menghadap arah datang, menembus sampai ke sisi seberang
  const bidik = q => { if (q) { const y = tinggi(q.x, q.z); return V(q.pusat.x, y + Math.max(R * 0.95, Math.min(q.tinggi * 0.32, 5.5)), q.pusat.z); } const p = T.p.clone(); p.y = Math.max(p.y, tinggi(p.x, p.z) + R); return p; };
  const terbang = (dari, q, naik) => { tahap = 1; tT = 0; mulai.copy(dari); ke.copy(bidik(q)); b = q; puncak = naik; lama = jepit(mulai.distanceTo(ke) / 62, 0.16, 0.85); if (q) pernah.push(q); };
  N.tambahAktif({ langkah: (dt, t) => {
    if (dt <= 0) return; tT += dt; lalu.copy(pos); G.rotation.y -= dt * 34; a1.rotation.y += dt * 12; a2.rotation.y += dt * 52;
    if (tahap === 0) { if (h) pos.copy(h.telapak).add(V(0, 0.20 * (1 + m._campur), -0.10).applyQuaternion(m.kamera.quaternion)); G.scale.setScalar((0.03 + 0.10 * redaKe(tT / 0.3)) * (1 + m._campur * 1.6)); if (Math.random() < 0.6) E.serap(pos, 2, 0.5, HIJAU, { ukuran: 0.008, umur: 0.3 }); if (tT > (h ? 0.30 : 0.05)) { terbang(pos, T.b, 2.5); m.getar(0.4); S.main('hempas'); if (h) E.cincinTegak(pos, V().subVectors(ke, pos), 2.4, '#d8ffe8', { lama: 0.4, tebal: 0.09, terang: 0.9 }); } }
    else if (tahap === 1) {
      const k = Math.min(1, tT / lama); pos.lerpVectors(mulai, ke, k); pos.y += Math.sin(k * Math.PI) * puncak; G.scale.setScalar(Math.max(G.scale.x, R * redaKe(tT / 0.32, 2))); const y = tinggi(pos.x, pos.z); if (pos.y - y < 9) { m.dunia.kejut(pos.x, pos.z, 0.5, 20, 12); m.dunia.bakar(pos.x, pos.z, R * 0.8, 0, 1); }
      if (Math.random() < 0.7) E.asap.tambah(pos.clone().add(V(rnd(-1, 1), rnd(-0.5, 0.5), rnd(-1, 1)).multiplyScalar(R * 0.6)), V(rnd(-3, 3), rnd(0, 2), rnd(-3, 3)), 0.7, 0.5, 2.2, 2, _putih, 0.4, 1, 0, rnd(0, 6), 1, E.t);
      if (k >= 1) { tahap = 2; tT = 0; tik = 0; m.getar(0.6); S.main('hantam'); if (h && pernah.length === 1) { m.benturan(1, '#d8ffe4'); m.lambat(0.2, 0.14); } }
    } else if (tahap === 2) {
      const L = b ? (h ? 0.62 + isi * 0.28 : 0.55) : 0.30, k = tT / L, g = Math.sin(t * 61) * 0.10; pos.set(ke.x + g, ke.y + Math.sin(t * 47) * 0.12 - R * 0.10 * k, ke.z + Math.cos(t * 53) * 0.10); N.gemuruh = 0.9; m.getar(0.36 * (h ? 1 : 0.5)); K.sedot(pos, R * 2.1, 15, dt, sebab);
      if ((tik -= dt) <= 0) {
        tik = 0.075; const a = rnd(0, 6.283), q = pos.clone().add(V(Math.cos(a) * R * 0.8, rnd(-0.6, 0.9) * R, Math.sin(a) * R * 0.8)), s = V(-Math.sin(a), 0.25, Math.cos(a)); K.ledak(q, R * (0.72 + 0.4 * k), 13, { sebab, arah: s, angkat: 0.25 }); E.percik(q, 16, 20, '#ffcf6a', { ukuran: 0.09, umur: 0.5, arah: s, kerucut: 0.5, terang: 1.5 }); E.serpihan(q, 6, 13, b ? '#a08a6a' : '#6b5136', 0.24, { arah: s }); E.debu(q, 3, 0.8, '#cfc6ae', { ukuran: 3, laju: 8, atas: 0.8, umur: 1.3, alfa: 0.5 });
        S.desis(0.10, rnd(600, 1500), { vol: 0.34, q: 2.4, ke: S.serak }); if (h && Math.random() < 0.4) N.aksara.bunyi('ガガガ', q, HIJAU, { ukuran: 0.8 });
      }
      if (k >= 1) { const berikut = sisa > 0 ? dekat(N, pos, 46, 1, pernah)[0] : null; K.ledak(pos, R * 1.6, 17, { sebab, angkat: 0.8 }); E.debu(pos, 14, R, '#cfc6ae', { ukuran: 4, laju: 12, atas: 0.5 }); E.cincinTanah(pos, R * 5, '#bff5d2', 0.6, 0.16, 1); if (berikut) { sisa--; S.main('kincir'); S.main('hempas'); terbang(pos, berikut, 9 + pos.distanceTo(berikut.pusat) * 0.14); } else { tahap = 3; tT = 0; } }
    } else {                                           // putaran terakhir: angin berpilin terlepas ke segala arah
      const k = tT / 0.34; G.scale.setScalar(R * (1 + k * 0.7)); G.rotation.y -= dt * 40; if (k < 1) return;
      const p = pos.clone(); K.ledak(p, R * 2.7, 19 + isi * 6, { sebab, angkat: 0.7 }); for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283, u = V(-Math.sin(a), rnd(-0.2, 0.3), Math.cos(a)); E.sabetan(p.clone().add(V(Math.cos(a) * R * 1.9, rnd(-0.3, 1) * R, Math.sin(a) * R * 1.9)), u, R * 4.2, { warna: '#a8f5cc', lebar: 0.55 * kali, lama: 0.5, lengkung: 0.6, terang: 0.8, normal: V(0, 1, 0.2), tunda: i * 0.02 }); }
      E.kubah(p, R * 5, '#a8f5cc', 0.45, 0.8); E.cincinTanah(p, R * 9, '#bff5d2', 0.8, 0.16, 1.2); E.dindingDebu(p, R * 1.4, '#c9bd9a', { laju: 24, n: 34, ukuran: 4.5 }); E.serpihan(p, 60, 19, '#b0261a', 0.34, { atas: 1.1 }); E.serpihan(p, 30, 17, '#e6d6ae', 0.28, { atas: 1.2 }); m.dunia.kejut(p.x, p.z, 1.6, 44, 70); m.dunia.bakar(p.x, p.z, R * 3, 0.1, 1); E.bengkok(p, R * 7, 1, 0.55); S.main('angin'); S.ledak(0.7 * kali, h ? p.distanceTo(m.pihak) : 60); m.getar(h ? 0.9 : 0.3); N.aksara.bunyi('ドォン', p, HIJAU, { ukuran: 1.2 * kali }); return false;
    }
    G.position.copy(pos); G.rotation.x = Math.sin(t * 5) * 0.10 + (pos.z - lalu.z) * 0.12; G.rotation.z = Math.cos(t * 4.3) * 0.10 - (pos.x - lalu.x) * 0.12;
  }, selesai: () => m.scene.remove(G) });
}
const _putih = new THREE.Color('#eefff4');
