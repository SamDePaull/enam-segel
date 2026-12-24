// Panduan segel: gambar contoh besar, tangan pemain dari dekat, langkah membentuknya, dan penunjuk seberapa cocok.
// Kalau bentuk tangan pemain tidak terbaca model umum, game mempelajarinya: tahan bentuk yang nyaman, lalu bentuk itulah yang dipakai seterusnya.
import { SEGEL, NOMOR, NAMA } from './segel.js';
import { JURUS, URUT } from './daftar.js';

const TUNGGU = 2.8, RAGU = 2.6, BELAJAR = 1.5, LULUS = 0.85, sama = (e, t) => { if (e.textContent !== t) e.textContent = t; };

export class Panduan {
  constructor(N, sebelum) {
    this.N = N; this.id = null; this.kosong(); const e = this.el = document.createElement('section'); e.id = 'panduan'; e.setAttribute('aria-label', 'Panduan segel');
    e.innerHTML = '<header><b><span lang="ja"></span><i></i></b><small></small></header><div class="dua"><figure><em class="sg"></em><figcaption>Contoh</figcaption></figure><figure class="aku"><canvas width="420" height="420"></canvas><figcaption>Tanganmu</figcaption></figure></div><ol></ol><div class="cocok"><i></i></div><p role="status"></p><button type="button">Lewati segel ini</button>';
    sebelum.parentNode.insertBefore(e, sebelum); const q = s => e.querySelector(s); this.$ = { kanji: q('header span'), nama: q('header i'), ke: q('header small'), sg: q('.sg'), kanvas: q('canvas'), cara: q('ol'), isi: q('.cocok i'), kata: q('p'), lewati: q('button') }; this.x = this.$.kanvas.getContext('2d');
    this.$.lewati.addEventListener('click', ev => { ev.stopPropagation(); this.N.S.main('klik'); if (this.id) this.N.segelLatih?.add(this.id); this.$.lewati.blur(); });
  }
  kosong() { this.tRapat = this.tAjar = 0; this.lulus = null; this.mirip = null; this.tMirip = 0; }

  // segel yang sedang diminta latihan. besar = latihan segel; kecil = segel untuk jurus yang sedang dilatih
  _sasaran() {
    const G = this.N.G, l = G.keadaan === 'main' && !G._akhir ? G.babak?.latihan?.[G.langkahLatih] : null; if (!l) return null; if (l.segel) return { id: l.segel, besar: true }; if (!l.jurus || this.N.P.sumber === 'tikus') return null;
    const N = this.N, j = JURUS[URUT[l.jurus]]; if (N.siap || N.mode || N.hitungan[j.id] > 0) return null; const u = N.urut, n = u.length && u.every((s, i) => j.urut[i] === s) ? u.length : 0; return { id: j.urut[n], besar: false, j };
  }
  // hasil = keluaran MataSegel.langkah, atau null saat memakai tetikus. Kembali: segel yang dianggap jadi pada frame ini (karena baru dipelajari), atau null
  langkah(dtN, hasil) {
    const T = this._sasaran(), N = this.N, M = hasil ? N.mata : null, id = T?.id || null; let jadi = null; if (id !== this.id || !!T?.besar !== this.besar) { this.id = id; this.besar = !!T?.besar; this.kosong(); this._isi(T); } if (M) M.belajar = false; if (!T) return null; this.el.classList.toggle('kamera', !!M); if (!M) return null;
    if (this.lulus) { this.lulus.t += dtN; M.belajar = true; if (this.lulus.t > LULUS && !this.lulus.sudah) { this.lulus.sudah = true; if (!this.lulus.ajar) { const L = M.contoh(id); M.ingatan.rebut(id, L); M.ingatan.tambah(id, L); } if (this.besar) N.segelLatih.add(id); } this._kata(M, hasil); return null; }
    if (hasil.jadi === id) this._lulus(M, false); else if (hasil.rapat) {
      this.tRapat += dtN; if (hasil.id && hasil.id !== id) { this.mirip = hasil.id; this.tMirip = 0; } else if ((this.tMirip += dtN) > 1.2) this.mirip = null; M.belajar = this.tRapat > TUNGGU - 0.8;
      if (this.tRapat > TUNGGU + (this.mirip ? RAGU : 0)) { this.tAjar = M.tenang > 0.8 ? this.tAjar + dtN : Math.max(Math.min(0, this.tAjar), this.tAjar - dtN * 1.5); if (this.tAjar > BELAJAR) { const lain = M.pelajari(id); if (lain) { this.tAjar = -2.6; this.bentrok = lain; } else { this._lulus(M, true); if (!this.besar) jadi = id; } } }
    } else { this.tRapat = Math.max(0, this.tRapat - dtN * 3); this.tAjar = Math.max(0, this.tAjar - dtN * 3); this.mirip = null; }
    this._kata(M, hasil); return jadi;
  }
  _lulus(M, ajar) { this.lulus = { t: 0, ajar }; this.tAjar = 0; if (this.besar) this.N.S.main('segel', { i: NOMOR[this.id] % 6 }); }

  _isi(T) {
    const e = this.el, $ = this.$; e.className = T ? 'ada ' + (T.besar ? 'besar' : 'kecil') : ''; document.body.dataset.panduan = T ? (T.besar ? 'besar' : 'kecil') : ''; if (!T) return; const s = NAMA[T.id], L = this.N.G.babak.latihan; $.kanji.textContent = s.kanji; $.nama.textContent = s.nama; $.ke.textContent = T.besar ? `${this.N.G.langkahLatih + 1} dari ${L.length}` : `untuk ${T.j.nama}`; $.sg.dataset.s = T.id; $.cara.innerHTML = s.langkah.map(t => `<li>${t}</li>`).join(''); $.lewati.hidden = !T.besar; $.kata.textContent = '';
  }
  _kata(M, r) {
    const $ = this.$, L = this.lulus, isi = L ? 1 : this.tAjar > 0 ? this.tAjar / BELAJAR : r.rapat ? Math.max(M.bukti.nilai(this.id), 0.06) : 0; $.isi.style.transform = `scaleX(${isi.toFixed(3)})`; this.el.classList.toggle('lulus', !!L); this.el.classList.toggle('ajar', this.tAjar > 0);
    sama($.kata, L ? (L.ajar ? 'Bentuk tanganmu sudah diingat.' : 'Berhasil!') : this.tAjar < 0 ? `Terlalu mirip Segel ${NAMA[this.bentrok].nama} milikmu. Bedakan sedikit.` : this.tAjar > 0 ? 'Tahan, game sedang mengingat bentuk tanganmu.' : !M.siap ? M.masalah : !r.rapat ? (M.adaTangan === 1 ? 'Satu tangan belum terlihat kamera.' : M.adaTangan ? 'Satukan kedua tangan seperti contoh.' : 'Angkat kedua tanganmu ke depan kamera.')
      : this.tRapat > 0.8 && M.masalah || (this.mirip ? `Terbaca seperti Segel ${NAMA[this.mirip].nama}. Samakan lagi, atau tahan supaya diingat.` : this.tRapat < TUNGGU ? 'Tahan sebentar.' : 'Tahan tanganmu tetap diam.'));
  }
  lukis(video) { if (this.id && this.el.classList.contains('kamera')) this.N.mata?.dekatkan(this.x, 420, 420, video); }
}
export { SEGEL };
