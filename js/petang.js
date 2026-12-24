// Petang di padang bambu: matahari hampir tenggelam di kiri depan, langit nila di atas dan jingga di cakrawala. Latar yang redup membuat cahaya jurus menonjol.
// Warna tema 'pagi' milik mesin diganti di tempat, supaya bambu, bunga, dan warna bangunannya tetap yang sama.
import { TEMA } from 'jurus/dunia.js';

Object.assign(TEMA.pagi, {
  matahari: [-0.74, 0.20, -0.60], warnaSurya: '#ffa468', kuatSurya: 5.0, langitAtas: '#10163a', langitTengah: '#54407c', langitBawah: '#ff8f55', cahayaLangit: '#a3a2ea', cahayaTanah: '#64546a', kuatLangit: 2.35,
  kabut: '#7d566f', kuatKabut: 0.0040, rumputAkar: '#14291f', rumputUjung: '#7f9a4a', rumputKilau: '#ffbd74', tanah: '#356446', gunung: ['#b06a72', '#744f74', '#463a63', '#28264a'], awan: '#ffa06c', awanGelap: '#4c426c', bintang: 0.7, bulan: 0, daun: ['#4a7038', '#637a3c', '#365a3a'], bayang: [74, -36],
});

// api dan gumpalan pijar mesin disetel untuk siang yang terang; di latar redup intinya cukup jingga keemasan, supaya bentuk lidah apinya tetap terbaca
export function redamApi(E) {
  const b = E.asap.m.material; for (const [a, c] of [['vec3(1., .95, .75), .65) * 2.6', 'vec3(1., .74, .30), .55) * 1.35'], ['(1. + smoothstep(.3, 1., p) * 1.5)', '(1. + smoothstep(.3, 1., p) * .35)']]) { if (!b.fragmentShader.includes(a)) console.warn('redamApi: rumus api di mesin sudah berubah'); b.fragmentShader = b.fragmentShader.replace(a, c); } b.needsUpdate = true;
}
