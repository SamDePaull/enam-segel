// Dua belas segel shio: nama, cara membentuknya, dan pose 3D kedua tangan. Pose yang sama dipakai tangan di dalam game dan gambar panduan.
// Koordinat "tubuh": x ke kanan pemain, y ke atas, z ke arah mata pemain. y = arah jari, z = arah punggung tangan, p = letak tengah telapak dari titik temu kedua tangan (meter)
import { titikPose } from 'jurus/pose.js';

const L = (r = 0, a = 3) => [r, a, 4, 3, 0], T = [2, 82, 98, 58, 0], KAIT = (r = 0, a = 72, b = 68, c = 36) => [r, a, b, c, 0];   // lurus, terlipat, mengait ke tangan sebelah
const J_LIPAT = [[-0.022, 0.020, -0.010], [-0.044, 0.046, -0.024], [-0.030, 0.066, -0.044], [-0.004, 0.071, -0.050]], J_RAPAT = [[-0.022, 0.020, -0.008], [-0.041, 0.046, -0.016], [-0.044, 0.074, -0.020], [-0.040, 0.099, -0.022]], J_PARUH = [[-0.022, 0.020, -0.008], [-0.038, 0.050, -0.022], [-0.040, 0.080, -0.036], [-0.034, 0.106, -0.046]], J_TEGAK = [[-0.022, 0.020, -0.006], [-0.050, 0.038, -0.012], [-0.079, 0.052, -0.014], [-0.104, 0.062, -0.012]];

export const SEGEL = [
  { id: 'tikus', nama: 'Tikus', kanji: '子', cara: 'Telunjuk dan jari tengah kiri tegak, lalu genggam dengan tangan kanan', langkah: ['Kepalkan satu tangan, lalu tegakkan telunjuk dan jari tengahnya.', 'Genggam kedua jari itu dari atas dengan tangan lain.'],
    kanan: { f: [T, T, T, T], j: J_LIPAT, y: [-0.62, 0.30, -0.72], z: [0.66, 0.10, -0.74], p: [0.022, 0.046, -0.006] }, kiri: { f: [L(-2), L(2), T, T], j: J_LIPAT, y: [0.16, 0.98, 0.02], z: [-0.62, 0.10, -0.78], p: [-0.022, -0.052, 0.004] } },
  { id: 'sapi', nama: 'Sapi', kanji: '丑', cara: 'Tangan kanan mendatar, tangan kiri tegak, jarinya bersilang', langkah: ['Tegakkan jari satu tangan.', 'Rentangkan jari tangan lain mendatar.', 'Silangkan jari keduanya di depan dada.'],
    kanan: { f: [L(-8), L(-1), L(6), L(13)], j: J_RAPAT, y: [-1, -0.08, -0.10], z: [-0.06, 0.25, -0.97], p: [0.074, 0.040, 0.008] }, kiri: { f: [L(-7), L(6), T, T], j: J_LIPAT, y: [0.12, 0.99, -0.02], z: [-0.50, 0.05, -0.86], p: [-0.020, -0.056, -0.010] } },
  { id: 'macan', nama: 'Macan', kanji: '寅', cara: 'Kedua tangan mengait, telunjuk dan jari tengah tegak merapat', langkah: ['Satukan kedua telapak dan kaitkan jari-jarinya.', 'Tegakkan kedua telunjuk dan jari tengah sampai merapat.'],
    kanan: { f: [L(1, 1), L(-1, 1), KAIT(0), KAIT(2)], j: J_RAPAT, y: [-0.10, 0.99, 0], z: [0.98, 0.10, 0.16], p: [0.021, -0.020, 0] }, kiri: { f: [L(1, 1), L(-1, 1), KAIT(0, 78), KAIT(2, 78)], j: J_RAPAT, y: [0.10, 0.99, 0], z: [-0.98, 0.10, 0.16], p: [-0.021, -0.020, 0.004] } },
  { id: 'kelinci', nama: 'Kelinci', kanji: '卯', cara: 'Dua tangan mendatar dan mengait, kedua telunjuk lurus berlawanan arah, jempol kanan tegak', langkah: ['Kepalkan kedua tangan dan luruskan telunjuknya.', 'Tumpuk mendatar, telunjuknya menunjuk ke arah berlawanan.', 'Tegakkan jempol tangan yang di atas.'],
    kanan: { f: [L(2), KAIT(0, 70, 70), KAIT(0, 72, 70), KAIT(0, 72, 70)], j: J_TEGAK, y: [-1, -0.10, -0.08], z: [-0.08, 0.10, -0.99], p: [0.040, -0.030, -0.014] }, kiri: { f: [L(0), KAIT(0, 62, 66), KAIT(0, 64, 66), KAIT(4, 40, 50)], j: J_LIPAT, y: [1, 0.05, -0.06], z: [-0.05, 0.86, -0.50], p: [-0.046, 0.030, 0.006] } },
  { id: 'naga', nama: 'Naga', kanji: '辰', cara: 'Jari saling menutup di depan, ujung jempol bertemu di atas, ujung kelingking bertemu di bawah', langkah: ['Hadapkan kedua telapak, jarinya saling menutup di depan.', 'Pertemukan ujung jempol di atas.', 'Pertemukan ujung kelingking di bawah.'],
    kanan: { f: [KAIT(-4, 24, 34, 18), KAIT(0, 24, 34, 18), KAIT(3, 24, 34, 18), [62, 6, 6, 4, 0]], j: [[-0.026, 0.024, -0.004], [-0.052, 0.058, -0.012], [-0.073, 0.092, -0.014], [-0.092, 0.117, -0.012]], y: [-0.98, 0, -0.20], z: [0.20, 0, -0.98], p: [0.060, 0, -0.002] }, kiri: { f: [KAIT(-4, 30, 38, 20), KAIT(0, 30, 38, 20), KAIT(3, 30, 38, 20), [62, 6, 6, 4, 0]], j: [[-0.026, 0.024, -0.004], [-0.052, 0.058, -0.012], [-0.073, 0.092, -0.014], [-0.092, 0.117, -0.012]], y: [0.98, 0, -0.20], z: [-0.20, 0, -0.98], p: [-0.060, -0.009, 0.010] } },
  { id: 'ular', nama: 'Ular', kanji: '巳', cara: 'Kedua telapak rapat, semua jari saling mengait', langkah: ['Rapatkan kedua telapak.', 'Kaitkan semua jari, lalu genggam.'],
    kanan: { f: [KAIT(-2), KAIT(0), KAIT(1), KAIT(3)], j: J_LIPAT, y: [-0.08, 1, 0], z: [0.98, 0.08, 0.14], p: [0.021, 0, 0] }, kiri: { f: [KAIT(-2, 78), KAIT(0, 78), KAIT(1, 78), KAIT(3, 78)], j: J_LIPAT, y: [0.08, 1, 0], z: [-0.98, 0.08, 0.14], p: [-0.021, 0.004, 0.009] } },
  { id: 'kuda', nama: 'Kuda', kanji: '午', cara: 'Ujung kedua telunjuk bertemu membentuk atap, jari lain saling mengait', langkah: ['Kaitkan jari tengah sampai kelingking.', 'Pertemukan ujung telunjuk seperti atap yang landai.'],
    kanan: { f: [L(-24, 4), KAIT(0, 44, 60, 24), KAIT(4, 40, 52, 24), KAIT(8, 34, 48, 22)], j: J_RAPAT, y: [-0.84, 0.50, -0.20], z: [-0.02, 0.34, -0.94], p: [0.076, -0.026, 0] }, kiri: { f: [L(-24, 4), KAIT(0, 50, 60, 24), KAIT(4, 46, 52, 24), KAIT(8, 40, 48, 22)], j: J_RAPAT, y: [0.84, 0.50, -0.20], z: [0.02, 0.34, -0.94], p: [-0.076, -0.030, 0.008] } },
  { id: 'kambing', nama: 'Kambing', kanji: '未', cara: 'Seperti Macan, tetapi tangan kiri lebih tinggi dan tangan kanan di bawahnya', langkah: ['Tegakkan telunjuk dan jari tengah di kedua tangan.', 'Genggam seperti Macan, tetapi satu tangan lebih tinggi.'],
    kanan: { f: [L(-2, 8), L(0, 8), T, T], j: J_LIPAT, y: [-0.36, 0.93, 0.02], z: [0.60, 0.22, -0.77], p: [0.030, -0.048, -0.020] }, kiri: { f: [L(-2, 2), L(1, 2), T, T], j: J_LIPAT, y: [0.10, 0.99, -0.02], z: [-0.66, 0.08, -0.74], p: [-0.018, 0.010, 0.006] } },
  { id: 'monyet', nama: 'Monyet', kanji: '申', cara: 'Telapak bertemu mendatar, tangan kiri di atas tangan kanan', langkah: ['Buka kedua telapak dengan jari rapat.', 'Tumpuk mendatar, telapak bertemu telapak.'],
    kanan: { f: [L(-5, 8), L(-1, 8), L(3, 8), L(8, 8)], j: J_RAPAT, y: [-0.98, 0.04, -0.18], z: [0.02, -0.94, -0.34], p: [0.036, -0.018, 0] }, kiri: { f: [L(-5, 10), L(-1, 10), L(3, 10), L(8, 10)], j: J_RAPAT, y: [0.98, -0.02, -0.18], z: [0.04, 0.94, -0.34], p: [-0.036, 0.018, 0] } },
  { id: 'ayam', nama: 'Ayam', kanji: '酉', cara: 'Ujung telunjuk dan jempol bertemu membentuk paruh, jari lain saling mengait', langkah: ['Kaitkan jari tengah sampai kelingking.', 'Pertemukan ujung telunjuk di atas, meruncing seperti paruh.'],
    kanan: { f: [L(-4, 4), KAIT(0, 62, 56, 20), KAIT(4, 58, 52, 20), KAIT(8, 50, 50, 20)], j: J_PARUH, y: [-0.46, 0.88, -0.10], z: [0.74, 0.32, -0.58], p: [0.064, -0.034, 0] }, kiri: { f: [L(-4, 4), KAIT(0, 68, 56, 20), KAIT(4, 64, 52, 20), KAIT(8, 56, 50, 20)], j: J_PARUH, y: [0.46, 0.88, -0.10], z: [-0.74, 0.32, -0.58], p: [-0.064, -0.037, 0.008] } },
  { id: 'anjing', nama: 'Anjing', kanji: '戌', cara: 'Kepalkan tangan kanan, tutup dari atas dengan telapak kiri', langkah: ['Kepalkan satu tangan.', 'Tutup dari atas dengan telapak lain yang lurus.'],
    kanan: { f: [T, T, T, T], j: J_LIPAT, y: [-0.62, -0.24, -0.74], z: [-0.12, 0.97, -0.21], p: [0.004, -0.018, 0.012] }, kiri: { f: [L(-4), L(0), L(4), L(9)], j: J_RAPAT, y: [0.98, 0.02, -0.18], z: [0, 0.99, -0.10], p: [-0.040, 0.026, 0] } },
  { id: 'babi', nama: 'Babi', kanji: '亥', cara: 'Dua kepalan ditekuk ke bawah, buku jarinya saling menempel', langkah: ['Kepalkan kedua tangan.', 'Tekuk ke bawah, lalu tempelkan punggung jarinya.'],
    kanan: { f: [T, T, T, T], j: J_LIPAT, y: [-0.34, -0.80, -0.50], z: [0.90, -0.12, -0.42], p: [0.046, 0.010, 0] }, kiri: { f: [T, T, T, T], j: J_LIPAT, y: [0.34, -0.80, -0.50], z: [-0.90, -0.12, -0.42], p: [-0.046, 0.010, 0] } },
];
export const NOMOR = Object.fromEntries(SEGEL.map((s, i) => [s.id, i])), NAMA = Object.fromEntries(SEGEL.map(s => [s.id, s]));

// 21 titik tiap tangan yang sudah diputar ke arah segelnya
const simpan = {}, silang = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], satuan = a => { const l = Math.hypot(...a); return a.map(v => v / l); };
function tangan(d, kiri) {
  const Y = satuan(d.y), k = d.z[0] * Y[0] + d.z[1] * Y[1] + d.z[2] * Y[2], Z = satuan(d.z.map((v, i) => v - Y[i] * k)), X = silang(Y, Z);
  return { titik: titikPose({ j: d.j, f: d.f }).map(([x, y, z]) => { const a = kiri ? -x : x; return [0, 1, 2].map(i => X[i] * a + Y[i] * y + Z[i] * z); }), pos: d.p };
}
export const poseSegel = id => simpan[id] ||= { kanan: tangan(NAMA[id].kanan, false), kiri: tangan(NAMA[id].kiri, true) };
