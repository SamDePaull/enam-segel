// Mata segel: mengenali dua belas segel dua tangan dari kamera. Modelnya berjalan di pekerja latar (segel_pekerja.js) dan bekerja penuh hanya saat kedua tangan berdekatan.
// Dua sumber digabung: model umum, dan Ingatan (ciri.js) yang menyimpan bentuk tangan pemain sendiri.
import { SEGEL } from './segel.js';
import { Ingatan, mirip } from './ciri.js';

const PUSTAKA = 'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.31.1/dist/', MODEL = new URL('../model/segel.onnx', import.meta.url).href, SISI = 416, ID = SEGEL.map(s => s.id), jepit = (x, a, b) => Math.min(b, Math.max(a, x));
const RAPAT = [1.35, 1.80], DEKAT = 2.4, R16 = Math.PI * 16 / 180, R30 = Math.PI / 6;   // jarak kedua telapak dalam panjang telapak (masuk, keluar)
// cara melihat: [bagian gambar yang diisi tangan, kemiringan]. Model ini sering buta pada satu ukuran atau kemiringan tetapi yakin pada yang lain, jadi caranya digilir sampai ada yang terbaca
const CARA = [[0.31, 0], [0.25, -R16], [0.31, R16], [0.36, 0], [0.31, -R16], [0.25, 0], [0.36, R16], [0.25, R16], [0.36, -R16], [0.31, R30], [0.31, -R30]], 
  // saat belajar, bentuk yang sama direkam dari beberapa ukuran, geseran, dan kemiringan kecil, supaya nanti tetap dikenali walau tangannya tidak persis di tempat yang sama
CARA_BELAJAR = [[0.31, 0, 0, 0], [0.26, 0, 0.04, 0], [0.36, 0, -0.04, 0.03], [0.31, 0, 0.13, 0.05], [0.31, 0, -0.13, -0.05], [0.30, 0.17, 0, 0.08], [0.30, -0.17, 0, -0.08]], GILIR_BELAJAR = [0, 1, 0, 2, 0, 3, 0, 4, 0, 5, 0, 6], TEGAK = [CARA[0], CARA[5], CARA[3]];   // pandangan pertama diulang-ulang untuk menilai apakah tangannya diam

// Bukti segel: setiap pandangan menambah bukti, dan bukti lama memudar. Segel sah begitu buktinya cukup, jadi bentuk yang kurang sempurna tetap jadi kalau ditahan sebentar
export class Bukti {
  constructor() { this.E = new Float32Array(12); this.t = 0; }
  kosong() { this.E.fill(0); }
  // q = { t, s: skor 16 kelas, atas, neg, kenal: { id: kemiripan dengan bentuk pemain } }; calon = segel yang ditunggu; kunci = jurus sudah siap, jadi menggantinya perlu bukti lebih
  tambah(q, calon, larang, kunci) {
    const E = this.E, pelan = q.t - this.t > 160 ? 1.6 : 1, K = q.kenal || {}, U = Object.entries(K).sort((a, b) => b[1] - a[1]), [a, b] = U, sedikit = U.length < 4, punya = a && a[1] >= (sedikit ? 0.70 : 0.60) && (!b || a[1] - b[1] >= 0.07) ? a : null; if (q.t - this.t > 1200) E.fill(0); this.t = q.t; let baik = -1;
    for (let c = 0; c < 12; c++) {
      const id = ID[c], ya = calon.includes(id); let s = q.s[c], n = 0; if (punya && punya[0] !== id && punya[1] >= 0.72 && !(ya && calon.length === 1)) s *= 0.25;   // bentuk ini sudah diajarkan pemain sebagai segel lain. Kalau hanya segel ini yang ditunggu, bacaan model tetap dipercaya, jadi ajaran yang keliru bisa direbut kembali
      if (s >= 0.38 && s >= q.atas * 0.55 && s > q.neg * 0.8) n = 0.5; else if (ya && s >= 0.08 && s >= q.atas * 0.9 && s > q.neg * 0.8) n = 0.2; if (punya?.[0] === id) n = Math.max(n, punya[1] >= 0.72 ? 0.5 : 0.3);
      E[c] = E[c] * 0.9 + n * pelan; if (id !== larang && E[c] >= (kunci ? 1.7 : ya ? 0.93 : 2.4) && (baik < 0 || E[c] > E[baik])) baik = c;
    }
    if (baik < 0) return null; E.fill(0); return ID[baik];
  }
  nilai(id) { return Math.min(1, this.E[ID.indexOf(id)] / 0.93); }
}

export class MataSegel {
  constructor() { Object.assign(this, { R: [], no: 0, id: null, tId: 0, rapat: false, dekat: false, tDekat: -1e9, tDua: -1e9, tLihat: -1e9, tJejak: -1e9, pusat: null, cari: false, tKirim: -1e9, tHasil: 0, wilayah: null, sibuk: false, jarak: 9, ms: 0, jumlah: 0, saran: null, tSaran: 0, terang: 255, giliran: 0, giliranB: 0, lekat: null, belajar: false, bukti: new Bukti(), ingatan: new Ingatan('dua-belas-segel-tangan'), hasil: [] }); this.c = document.createElement('canvas'); this.c.width = this.c.height = SISI; this.x = this.c.getContext('2d', { willReadFrequently: true }); }   // gambar disiapkan di prosesor, tidak ikut antre di kartu grafis
  siapkan(maju, paksa = new URLSearchParams(location.search).get('segel')) {
    maju('Memuat pengenal segel...', 0.05); return new Promise((ok, gagal) => {
      const W = this.kerja = new Worker(new URL('./segel_pekerja.js', import.meta.url), { type: 'module' }), habis = p => { clearTimeout(jaga); W.terminate(); gagal(new Error(p)); }; let jaga = setTimeout(() => habis('terlalu lama'), 60000); W.onerror = e => habis(e.message || 'pekerja segel gagal dimuat');
      W.onmessage = e => { const d = e.data;
        if (d.jenis === 'maju') { clearTimeout(jaga); jaga = setTimeout(() => habis('terlalu lama'), 60000); maju(d.teks, d.k); }
        else if (d.jenis === 'siap') { clearTimeout(jaga); this.siap = true; this.ms = d.lama; this.lewat = d.lewat; W.onerror = e => console.warn('Segel:', e.message); maju('Siap', 1); ok(); }
        else if (d.jenis === 'gagal') habis(d.pesan); else if (d.jenis === 'galat') console.warn('Segel:', d.pesan); else if (d.jenis === 'hasil') this._hasil(d); };
      W.postMessage({ jenis: 'siapkan', pustaka: window.SEGEL_ASET?.pustaka || PUSTAKA, model: window.SEGEL_ASET?.model || MODEL, paksa });
    });
  }
  // pengenal tidak menjawab: matikan, lalu hidupkan lagi. Kalau yang macet kartu grafis, berikutnya memakai prosesor
  async _hidupkan() { const paksa = this.lewat === 'webgpu' ? 'wasm' : null; console.warn('Pengenal segel macet, dihidupkan ulang'); this.tutup(); this.sibuk = false; this.macet = (this.macet || 0) + 1; if (this.macet > 4) return; try { await this.siapkan(() => {}, paksa); } catch (e) { console.warn('Pengenal segel:', e.message || e); } }
  tutup() { this.kerja?.terminate(); this.kerja = null; this.siap = false; }

  // daerah gambar yang dilihat model: di sekitar kedua tangan. Saat tangan menyatu, pelacak sering kehilangan salah satunya atau keduanya, jadi daerah terakhir dipertahankan sampai kedua tangan jelas terpisah
  _daerah(W, H, now, tangan) {
    const K = tangan.map(d => { const X = i => (1 - d.lm[i].x) * W, Y = i => d.lm[i].y * H, jr = (a, b) => Math.hypot(X(a) - X(b), Y(a) - Y(b)); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (let i = 0; i < 21; i++) { x0 = Math.min(x0, X(i)); x1 = Math.max(x1, X(i)); y0 = Math.min(y0, Y(i)); y1 = Math.max(y1, Y(i)); } const u = Math.max(jr(0, 9), jr(5, 17) * 1.62, jr(0, 5)); return { x0, y0, x1, y1, cx: (X(0) + X(5) + X(9) + X(13) + X(17)) / 5, cy: (Y(0) + Y(5) + Y(9) + Y(13) + Y(17)) / 5, u, telapak: Y(0) - (Y(8) + Y(12) + Y(16)) / 3 > u * 1.45 }; }); let satu = false;   // telapak = jari-jarinya lurus ke atas: tangan bebas, bukan segel
    if (K.length === 2) { const [a, b] = K, u = (a.u + b.u) / 2; this.jarak = Math.hypot(a.cx - b.cx, a.cy - b.cy) / u; this.dekat = this.jarak < DEKAT; this.tDua = now; if (this.dekat) this.tDekat = now; const x0 = Math.min(a.x0, b.x0), x1 = Math.max(a.x1, b.x1), y0 = Math.min(a.y0, b.y0), y1 = Math.max(a.y1, b.y1); satu = this.jarak < RAPAT[this.rapat ? 1 : 0]; { const w = this.wilayah, q = { x: (x0 + x1) / 2, y: (y0 + y1) / 2, l: Math.max(x1 - x0, y1 - y0) * 1.08 }, f = satu && w && Math.hypot(w.x - q.x, w.y - q.y) < q.l ? 0.3 : 1; this.wilayah = f < 1 ? { x: w.x + (q.x - w.x) * f, y: w.y + (q.y - w.y) * f, l: w.l + (q.l - w.l) * f } : q; } this.pusat = { x: (a.cx + b.cx) / 2, y: (a.cy + b.cy) / 2, u }; this.tJejak = this.jarak < 5 ? now : -1e9; }
    else {
      // kedua tangan tadi saling mendekat lalu pelacak kehilangan salah satu atau keduanya: hampir selalu karena sudah menyatu. Jejaknya diperpanjang selama satu tangan masih terlihat di sana, atau model melihat sesuatu
      const h = K[0], P = this.pusat, bebas = h && P && (h.telapak || Math.hypot(h.cx - P.x, h.cy - P.y) > P.u * 1.25); if (bebas) this.tJejak = -1e9; else if (h && now - this.tJejak < 2500) this.tJejak = now; satu = now - this.tJejak < (this.kunci ? 380 : 1800);
      if (satu && this.jarak > RAPAT[1]) { this.jarak = RAPAT[1]; this.tDekat = now; this.wilayah = { x: P.x, y: P.y, l: P.u * 2.4 }; } if (satu && h && now - this.tLihat > 500) { const w = this.wilayah, X = (h.x0 + h.x1) / 2 - w.x, Y = (h.y0 + h.y1) / 2 - w.y; if (Math.hypot(X, Y) > h.u * 0.7) { w.x += X * 0.12; w.y += Y * 0.12; } }
      this.dekat = satu || now - this.tDekat < 900 || now - this.tLihat < 700; if (!this.dekat && now - this.tDua < 1600) this.cari = true; else if (!this.dekat) { this.cari = false; this.jarak = 9; this.wilayah = h ? { x: h.cx, y: h.cy, l: Math.max(h.x1 - h.x0, h.y1 - h.y0) * 1.5 } : null; }
    } this.rapat = satu || now - this.tLihat < 340 && !(K.length === 2 && !this.dekat);   // kedua tangan jelas terpisah: segel langsung dianggap selesai
  }
  bingkai(video, now, tangan) {
    const W = video.videoWidth, H = video.videoHeight; if (!W || !H) return; this.uk = [W, H]; this.adaTangan = tangan.length; this._daerah(W, H, now, tangan); if (!this.siap) return; if (this.sibuk) { if (now - this.tKirim > Math.max(5000, this.ms * 8)) this._hidupkan(); return; }
    if (now - this.tKirim < (this.dekat || this.cari && tangan.length < 2 ? 45 : tangan.length === 2 ? 1e9 : tangan.length ? 330 : 480)) return; const b = GILIR_BELAJAR[this.giliranB % GILIR_BELAJAR.length], w = this.cari && !this.dekat && this.no % 2 ? null : this.wilayah, [isi, miring, gx = 0, gy = 0] = !w ? [1, 0] : this.belajar ? CARA_BELAJAR[b] : this.lekat || (this.ingatan.jumlah && this.giliran % 2 === 0 ? TEGAK[(this.giliran++ >> 1) % 3] : CARA[this.giliran++ % CARA.length]), s = w ? jepit(w.l / isi, Math.min(W, H) * 0.42, Math.max(W, H) * 1.05) : Math.max(W, H), cx = w ? w.x + gx * w.l : W / 2, cy = w ? w.y + gy * w.l : H / 2, x = this.x, k = SISI / s;
    x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = 'rgb(114,114,114)'; x.fillRect(0, 0, SISI, SISI); x.translate(SISI / 2, SISI / 2); x.rotate(miring); x.scale(k, k); x.drawImage(video, -cx, -cy, W, H); x.setTransform(1, 0, 0, 1, 0, 0); this.sibuk = true; this.tKirim = now; const no = this.no++; this.kirim = { no, cx, cy, s, miring, cara: w ? [isi, miring] : null, belajar: w && this.belajar ? b : -1 }; if (this.belajar) this.giliranB++; else this.giliranB = 0;
    createImageBitmap(this.c).then(bmp => this.kerja.postMessage({ jenis: 'bingkai', bmp, t: now, no }, [bmp])).catch(() => { this.sibuk = false; });
  }
  _hasil(d) {
    this.sibuk = false; if (!d.skor) return; this.lewat = d.lewat; this.ms = this.ms * 0.85 + d.lama * 0.15; this.msGambar = (this.msGambar || 0) * 0.85 + d.lamaGambar * 0.15; this.jumlah++; this.terang += (d.terang - this.terang) * 0.2; const s = d.skor, atas = Math.max(...s.subarray(0, 12)), neg = Math.max(s[12], s[13], s[14]), k = this.kirim?.no === d.no ? this.kirim : null, q = { t: d.t, s, atas, neg, ciri: d.ciri, lurus: !k?.miring && !!k?.cara, b: k ? k.belajar : -1, kenal: d.ciri ? this.ingatan.tanya(d.ciri) : {} }; this.R.push(q); if (this.R.length > 60) this.R.shift(); this.hasil.push(q); { const t = performance.now(), j = t - this.tHasil; if (j < 2000) this.selang = (this.selang || j) * 0.8 + j * 0.2; this.tHasil = t; }
    const U = Object.values(q.kenal), kenal = U.length ? Math.max(...U) : 0; if (Math.max(atas, neg, s[15]) > 0.15 && this.tHasil - this.tJejak < 2500) this.tJejak = this.tHasil; if (atas > 0.35 && atas > neg * 0.8 || kenal > 0.7) { this.tLihat = this.tHasil; if (!(k?.belajar >= 0)) { const u = kenal > 0.7 ? Object.keys(q.kenal).find(i => q.kenal[i] === kenal) : ID[s.indexOf(atas)]; this.lekat = !this.calon?.length || this.calon.includes(u) || u === (this.habis ?? this.lalu) ? k?.cara || null : null; }   // menetap hanya kalau yang terbaca segel yang ditunggu atau yang baru saja sah; kalau bukan, dilihat dulu dengan cara lain
      if (d.kotak && atas > 0.35 && k) { const b = d.kotak, u = (b.x - 0.5) * k.s, v = (b.y - 0.5) * k.s, C = Math.cos(k.miring), S = Math.sin(k.miring), p = { x: k.cx + u * C + v * S, y: k.cy - u * S + v * C, l: Math.max(b.w, b.h) * k.s }, w = this.wilayah; this.wilayah = w && this.dekat ? { x: w.x + (p.x - w.x) * 0.6, y: w.y + (p.y - w.y) * 0.6, l: w.l + (p.l - w.l) * 0.6 } : p; } } else this.lekat = null;
  }

  // tiap frame permainan. calon = segel yang ditunggu, lalu = segel terakhir, kunci = jurus sudah siap. Hasil: rapat = kedua tangan menyatu; id = segel yang sedang terlihat; jadi = segel yang baru saja sah
  langkah(dtN, calon, lalu, kunci = false) {
    const now = performance.now(), R = this.R; let jadi = null; this.kunci = kunci; this.calon = calon; this.lalu = lalu; if (this.rapat && !this._rapatLalu) { this.giliran = 0; this.lekat = null; } this._rapatLalu = this.rapat; while (R.length && now - R[0].t > 4600) R.shift(); if (this.rapat) this.tRapat = now; else if (now - (this.tRapat || 0) > 250) { this.habis = null; this.bukti.kosong(); }   // segel yang sama baru dihitung lagi sesudah tangan berubah atau terpisah
    for (const q of this.hasil) if (this.rapat && !jadi) jadi = this.bukti.tambah(q, calon, this.habis ?? lalu, kunci); this.hasil.length = 0; if (jadi) { this.habis = jadi; this.contohJadi = this.contoh(jadi); }
    const B = R.slice(-5).filter(q => now - q.t < 750); if (B.length && this.rapat) { let baik = -1, n = 0; for (let c = 0; c < 12; c++) { const v = Math.max(...B.map(q => Math.max(q.s[c], (q.kenal[ID[c]] || 0) - 0.12))) * (calon.includes(ID[c]) || ID[c] === lalu ? 1.35 : 1); if (v > n) { n = v; baik = c; } } if (n > 0.5) { this.id = ID[baik]; this.yakin = Math.min(1, n); this.tId = now; } } if (jadi) { this.id = jadi; this.tId = now; } if (now - this.tId > 420 || !this.rapat && now - this.tId > 200) this.id = null;
    // tangan rapat tapi lama tidak terbaca: beri tahu apa yang bisa diubah
    this.tButa = this.rapat && !this.id ? (this.tButa || 0) + dtN : 0; this.saran = null; if (this.tButa > 1.8 && now - this.tSaran > 9000) { const t = this.masalah || 'Segelnya belum terbaca. Tahan sebentar dan samakan dengan gambarnya, atau ajari game bentuk tanganmu lewat Latih segel di menu.'; this.tSaran = now; this.tButa = 0; this.saran = t; }
    return { rapat: this.rapat, id: this.id, jadi };
  }
  get masalah() { if (!this.siap) return this.macet > 4 ? 'Pengenal segel tidak menjawab. Muat ulang halaman ini.' : 'Pengenal segel macet dan sedang dihidupkan lagi. Tunggu sebentar.'; if (!this.wilayah || !this.uk) return null; const f = this.wilayah.l / this.uk[0]; return this.terang < 42 ? 'Ruanganmu terlalu gelap untuk kamera. Nyalakan lampu di depanmu.' : f < 0.14 ? 'Tanganmu terlalu jauh dari kamera. Dekatkan sedikit.' : f > 0.72 ? 'Tanganmu terlalu dekat ke kamera. Mundurkan sedikit.' : null; }

  // ------------------------------------------------------------------ belajar dari tangan pemain
  // ciri yang tercatat saat segel ini terbaca, untuk memperkaya ingatan
  contoh(id) { const c = ID.indexOf(id); return this.R.filter(q => q.ciri && performance.now() - q.t < 1500 && (q.lurus || q.b >= 0) && (q.s[c] >= 0.38 || (q.kenal[id] || 0) > 0.7)).slice(-9).map(q => q.ciri); }
  // tenang = seberapa tetap bentuk tangan selama kira-kira sedetik terakhir (0..1), dinilai dari pandangan yang caranya sama; dipakai sebelum game mempelajarinya
  get jendela() { return jepit((this.selang || 100) * 9, 1600, 4200); }   // di komputer yang sibuk hasilnya datang lebih jarang, jadi yang dilihat lebih panjang
  get tenang() { const now = performance.now(), L = this.R.filter(q => q.ciri && q.b === 0 && now - q.t < this.jendela).slice(-5); if (L.length < 3) return 0; let s = 0; for (let i = 1; i < L.length; i++) s += mirip(L[i].ciri, L[i - 1].ciri); return s / (L.length - 1); }
  // mengingat bentuk yang sedang ditahan sebagai segel id. Kembali: null = berhasil, atau id segel lain yang terlalu mirip
  pelajari(id) {
    const now = performance.now(), L = this.R.filter(q => q.ciri && q.b >= 0 && now - q.t < Math.max(2600, this.jendela)), lain = {}; for (const q of L) for (const k in q.kenal) if (k !== id) lain[k] = (lain[k] || 0) + q.kenal[k] / L.length; const [k, v] = Object.entries(lain).sort((a, b) => b[1] - a[1])[0] || []; if (v > 0.74) return k;
    const akhir = {}; for (const q of L) akhir[q.b] = q.ciri; const pilih = Object.values(akhir); this.ingatan.tambah(id, pilih, true); this.habis = id; this.bukti.kosong(); return null;
  }

  // tangan pemain dari dekat, dicerminkan, untuk disandingkan dengan gambar contoh
  dekatkan(x, w, h, video) {
    if (!this.uk) return; const [W, H] = this.uk, q = this.wilayah && this.dekat ? this.wilayah : null, m = { x: q ? q.x : W / 2, y: q ? q.y : H / 2, l: q ? jepit(q.l * 1.45, H * 0.35, H) : H }, z = this.zoom ||= { ...m }; for (const k in m) z[k] += (m[k] - z[k]) * 0.18; x.fillStyle = '#1c2129'; x.fillRect(0, 0, w, h); x.save(); x.translate(w, 0); x.scale(-1, 1); const s = h / z.l; x.filter = this.terang < 110 ? `brightness(${Math.min(3, 150 / Math.max(this.terang, 30)).toFixed(2)})` : 'none'; x.drawImage(video, w / 2 - z.x * s, h / 2 - z.y * s, W * s, H * s); x.restore();
  }
  // bingkai tangan dan nama segel di gambar kecil kamera (gambarnya dicerminkan)
  gambar(x, w, h, info) {
    if (!this.rapat || !this.wilayah || !this.uk) return; const [W, H] = this.uk, q = this.wilayah, l = q.l / W * w * 0.62, cx = (1 - q.x / W) * w, cy = q.y / H * h, k = l * 0.4; x.save(); x.lineWidth = 3; x.lineCap = 'butt'; x.strokeStyle = info ? '#ff6a3d' : 'rgba(255,250,240,.75)'; for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { x.beginPath(); x.moveTo(cx + a * l, cy + b * (l - k)); x.lineTo(cx + a * l, cy + b * l); x.lineTo(cx + a * (l - k), cy + b * l); x.stroke(); }
    if (info) { const t = `${info.kanji} ${info.nama}`; x.font = '700 19px "M PLUS 1p", sans-serif'; const p = x.measureText(t).width + 14, X = jepit(cx - p / 2, 4, w - p - 4), Y = jepit(cy + l + 5, 4, h - 30); x.fillStyle = '#1c2129'; x.fillRect(X, Y, p, 26); x.fillStyle = '#fffaf0'; x.fillText(t, X + 7, Y + 19); } x.restore();
  }
}
