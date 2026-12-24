// Pekerja latar: model pengenal segel dua tangan (YOLOX-nano, lihat model/LISENSI-segel.txt) lewat ONNX Runtime Web. Dipisah supaya permainan tidak tersendat.
import { ciri } from './ciri.js';
const N = 416, KELAS = 16, x = new OffscreenCanvas(N, N).getContext('2d', { willReadFrequently: true }), T = new Float32Array(3 * N * N); let P = null, bahan = null, catat = [], dicoba = false, sedang = false, antre = null, buang = [];
const lapor = (teks, k) => postMessage({ jenis: 'maju', teks, k });

async function unduh(url, kira) {
  const r = await fetch(url); if (!r.ok) throw new Error('Model segel tidak bisa dimuat (' + r.status + ')'); if (!r.body?.getReader) return new Uint8Array(await r.arrayBuffer());
  const baca = r.body.getReader(), bagian = []; let n = 0; for (;;) { const { done, value } = await baca.read(); if (done) break; bagian.push(value); n += value.length; lapor('Memuat pengenal segel...', 0.10 + 0.45 * Math.min(1, n / kira)); }
  const semua = new Uint8Array(n); let o = 0; for (const b of bagian) { semua.set(b, o); o += b.length; } return semua;
}
async function buat(pustaka, model, gpu) {
  const o = await import(pustaka + (gpu ? 'ort.webgpu.min.mjs' : 'ort.wasm.min.mjs')); o.env.wasm.numThreads = 1; o.env.wasm.wasmPaths = pustaka; o.env.logLevel = 'error';
  const s = await o.InferenceSession.create(model.slice(), { executionProviders: [gpu ? 'webgpu' : 'wasm'] }), lama = []; for (let i = 0; i < 4; i++) { const a = performance.now(); await jalan(s, o.Tensor); lama.push(performance.now() - a); } return { s, T: o.Tensor, lama: Math.min(...lama.slice(1)), jenis: gpu ? 'webgpu' : 'wasm' };
}
async function jalan(s, Tn) { const q = await s.run({ [s.inputNames[0]]: new Tn('float32', T, [1, 3, N, N]) }); return { y: q[s.outputNames[0]], F: q['1086'] }; }

// keluaran model: 52x52, 26x26, lalu 13x13 kotak; tiap baris = letak, ukuran, keyakinan benda, lalu 16 kelas
function baca(y) {
  const D = y.data, m = y.dims[2], skor = new Float32Array(KELAS); let baik = 0, brs = -1; for (let i = 0, n = y.dims[1]; i < n; i++) { const b = i * m, ada = D[b + 4]; if (ada < 0.05) continue; for (let c = 0; c < KELAS; c++) { const v = ada * D[b + 5 + c]; if (v > skor[c]) skor[c] = v; if (v > baik && c < 13) { baik = v; brs = i; } } }
  if (brs < 0) return { skor, kotak: null }; let g = 52, l = 8, i = brs; if (i >= 2704) { i -= 2704; g = 26; l = 16; if (i >= 676) { i -= 676; g = 13; l = 32; } } const b = brs * m; return { skor, kotak: { x: (D[b] + i % g) * l / N, y: (D[b + 1] + Math.floor(i / g)) * l / N, w: Math.exp(D[b + 2]) * l / N, h: Math.exp(D[b + 3]) * l / N } };
}

// ruangan gelap: gambar diterangkan sampai bagian tangannya cukup cerah. terang = kecerahan asli (0..255) di tengah gambar
function terangi(p) {
  const H = new Uint32Array(256); let n = 0; for (let y = N >> 2; y < N * 3 >> 2; y += 4) for (let x = N >> 2; x < N * 3 >> 2; x += 4) { const i = (y * N + x) * 4; H[(p[i] * 77 + p[i + 1] * 150 + p[i + 2] * 29) >> 8]++; n++; } let a = 0, t = 255; while (t > 0 && a < n * 0.05) a += H[t--];
  return { terang: t, kali: Math.min(6, Math.max(1, 205 / Math.max(t, 8))) };
}

// jalur yang dipakai ternyata lambat (komputer sedang sibuk): siapkan jalur satunya di belakang, lalu pakai yang lebih cepat
async function banding(kini) {
  dicoba = true; try { const C = await buat(bahan.pustaka, bahan.model, P.jenis !== 'webgpu'); if (C.lama < kini * 0.75) { buang.push(P); P = C; } else C.s.release?.(); } catch (x) { /* tetap di jalur semula */ }
}

async function kenali(d) {
  const a = performance.now(), Q = P; let r = null, tg = 0, cr = null, tr = 255; try { x.drawImage(d.bmp, 0, 0, N, N); d.bmp.close(); const p = x.getImageData(0, 0, N, N).data, { terang, kali: g } = terangi(p); tr = terang; for (let i = 0, n = N * N; i < n; i++) { T[i] = Math.min(255, p[i * 4 + 2] * g); T[i + n] = Math.min(255, p[i * 4 + 1] * g); T[i + 2 * n] = Math.min(255, p[i * 4] * g); } tg = performance.now() - a; const q = await jalan(Q.s, Q.T); r = baca(q.y); if (q.F) cr = ciri(q.F.data); } catch (x) { postMessage({ jenis: 'galat', pesan: String(x?.message || x) }); }
  const lama = performance.now() - a; postMessage({ jenis: 'hasil', no: d.no, t: d.t, lama, lamaGambar: tg, lewat: Q.jenis, terang: tr, ciri: cr, ...r }); catat.push(lama); if (catat.length > 12) catat.shift(); if (!dicoba && catat.length === 12) { const m = [...catat].sort((p, q) => p - q)[6]; if (m > 110) banding(m); }
}

onmessage = async e => {
  const d = e.data;
  if (d.jenis === 'siapkan') {
    try {
      const model = await unduh(d.model, 3.61e6); bahan = { pustaka: d.pustaka, model }; dicoba = !navigator.gpu || !!d.paksa; lapor('Menyiapkan pengenal segel...', 0.62);
      // kartu grafis dulu: prosesor sudah sibuk melacak tangan. Kalau tidak ada, gagal, atau lambat, pindah ke prosesor
      if (d.paksa !== 'wasm' && navigator.gpu) try { const A = await navigator.gpu.requestAdapter(); if (A && !A.info?.isFallbackAdapter && !A.isFallbackAdapter) P = await buat(d.pustaka, model, true); } catch (x) { P = null; }
      if (!P || P.lama > 70 && d.paksa !== 'webgpu') { lapor('Menyiapkan pengenal segel...', 0.82); if (P) dicoba = true; const C = await buat(d.pustaka, model, false).catch(x => { if (!P) throw x; return null; }); if (C && (!P || C.lama < P.lama * 0.6)) { P?.s.release?.(); P = C; } }
      postMessage({ jenis: 'siap', lama: P.lama, lewat: P.jenis });
    } catch (x) { postMessage({ jenis: 'gagal', pesan: String(x?.message || x) }); }
  } else if (d.jenis === 'bingkai') {
    // satu gambar sekali jalan: dua pengenalan yang bertabrakan membuat pustakanya macet untuk seterusnya. Yang menunggu hanya gambar terbaru
    if (sedang) { antre?.bmp.close(); antre = d; return; } sedang = true; let q = d; while (q) { await kenali(q); while (buang.length) await buang.pop().s.release?.(); q = antre; antre = null; } sedang = false;
  }
};
