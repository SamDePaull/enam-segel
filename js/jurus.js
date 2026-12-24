// Kendali DUA BELAS SEGEL: rangkai segel dua tangan -> jurus siap di telapak kanan -> lepas ke arah bidikan, semuanya sambil melayang bebas.
import { jepit, halus, tinggi } from 'jurus/permainan.js';
import { POSE } from 'jurus/pose.js';
import { Unsur } from './unsur.js';
import { SEGEL, NOMOR, NAMA, poseSegel } from './segel.js';
import { JURUS, URUT, TOMBOL, KODE, aturCara } from './daftar.js';
import { Panduan } from './panduan.js';
import { Terbang } from './terbang.js';
import { Aksara } from './aksara.js';
import { pasangIkon, gambarSegel } from './ikon.js';
import { cakram, V, THREE } from './wujud.js';
import { AGUNG } from './agung/semua.js';
import { Kampung } from './kampung.js';
import { redamApi } from './petang.js';

const $ = id => document.getElementById(id), KERTAS = '#f3ead6', MERAH = '#d8432b', LAMA_SEGEL = 0.25, KECIL = new Set(['api', 'angin', 'tanah', 'cakar', 'gasing']);   // KECIL: jurus yang ditirukan kembaran
POSE.genggam = { j: [[-0.022, 0.020, -0.008], [-0.050, 0.044, -0.022], [-0.064, 0.072, -0.044], [-0.060, 0.094, -0.066]], f: [[-8, 26, 44, 26, 0], [-2, 22, 42, 26, 0], [5, 24, 44, 26, 0], [13, 30, 46, 28, 0]] };   // telapak setengah terbuka yang menahan tenaga

export class Ninja extends Unsur {
  constructor(G) {
    super(G); G.suara.teksSeru = Object.fromEntries(JURUS.map(j => [j.id, j.hira])); Object.assign(this, { urut: [], siap: null, tSegel: 0, tMulai: 0, kembar: [], nyalaApi: [], buka: 0, dipakai: new Set(), sisaJeda: {}, antre: null, mata: null, rapat: false, mode: null, terakhir: null, lepasNanti: false, segelKini: null });
    this.tampil = { id: null, k: 0, mau: 0, t: 9, awal: null, kini: null }; redamApi(G.mesin.efek); this.kampung = new Kampung(G); this.terbang = new Terbang(G); this.aksara = new Aksara(G); this.P.izinLepas = () => !!this.siap; this.P.tunggu = { ganti: 0.14, baru: 0.09 };
    this.bola = JURUS.map(j => { const o = cakram(this.m, j.id, j.warna); o.visible = false; this.m.scene.add(o); return o; }); this.gambar = pasangIkon(this.m.renderer); this._dom();
  }

  // ------------------------------------------------------------------ papan bantu di layar
  _dom() {
    const G = this.G, b = $('bilah'); G.bilah = () => {}; b.setAttribute('aria-label', 'Jurus');
    b.onpointerdown = e => { const t = e.target.closest('[data-i]'); if (!t || G.keadaan !== 'main') return; e.preventDefault(); this.S.mulai(); this.mainkan(+t.dataset.i); };
    const L = this.daftarEl = document.createElement('ol'); L.id = 'gulungan'; L.setAttribute('aria-label', 'Daftar jurus dan urutan segelnya'); $('antar').insertBefore(L, b); this.tulisDaftar();
    const buat = (id, isi, attr = {}) => { const e = document.createElement('div'); e.id = id; e.innerHTML = isi; for (const k in attr) e.setAttribute(k, attr[k]); $('antar').insertBefore(e, b); return e; };
    this.rangkaiEl = buat('rangkai', '', { 'aria-live': 'polite' }); this.tinggiEl = buat('ketinggian', '<i><u></u></i><span></span>', { 'aria-hidden': 'true' }); this.tuasEl = buat('tuas', '<svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="46"/><path d="M60 4l9 12H51zM60 116l9-12H51zM4 60l12-9v18zM116 60l-12-9v18z"/><circle class="titik" cx="60" cy="60" r="13"/></svg><span></span>', { 'aria-hidden': 'true' });
    this.sisaEl = buat('sisa', '<b></b><i><u></u></i>', { 'aria-hidden': 'true' }); this.panduan = new Panduan(this, b); this._sentuh(buat('kemudi', '<div class="papan" aria-label="Tuas gerak"><i></i></div><button data-y="1" aria-label="Naik">naik</button><button data-y="-1" aria-label="Turun">turun</button>'));
  }
  // isi tombol dan daftar mengikuti cara yang dipilih: satu segel per jurus, atau rangkaian
  tulisDaftar() {
    const cara = this.G.simpan.atur.segel === 'rangkai' ? 'rangkai' : 'satu', urut = j => j.urut.map(s => gambarSegel(s)).join(''); aturCara(cara); document.body.dataset.segel = cara;
    $('bilah').innerHTML = JURUS.map((j, i) => `<button data-i="${i}" class="${j.besar ? 'agung' : ''}" style="--w:${j.warna}" title="${j.arti}" aria-label="${j.nama}, ${j.arti}, tombol ${TOMBOL[i]}"><kbd>${TOMBOL[i]}</kbd><b lang="ja">${j.cap}</b><span>${j.nama}</span><em>${urut(j)}</em></button>`).join(''); this.tombolEl = [...$('bilah').children];
    this.daftarEl.innerHTML = JURUS.map(j => `<li class="${j.besar ? 'agung' : ''}" style="--w:${j.warna}"><b><i lang="ja-Latn">${j.nama}</i>${cara === 'satu' ? `<small>${NAMA[j.satu].nama}</small>` : ''}</b><span>${urut(j)}</span></li>`).join(''); this.barisEl = [...this.daftarEl.children];
  }
  gantiCara() { this.kosong(); this.tulisDaftar(); this._tutup(); }
  _tutup() { JURUS.forEach((j, i) => { const t = !!this.izin && !this.izin.includes(j.id); this.barisEl[i].classList.toggle('tutup', t); this.tombolEl[i].classList.toggle('tutup', t); }); }

  // layar sentuh: papan bundar untuk maju, mundur, dan menoleh; dua tombol untuk naik dan turun
  _sentuh(e) {
    const T = this.terbang, p = e.querySelector('.papan'), i = p.firstElementChild, q = { x: 0, y: 0, z: 0, t: 0 }, aktif = () => { T.sentuh = q.y || q.z || q.t ? q : null; }; if (!matchMedia('(pointer:coarse)').matches) e.hidden = true;
    const gerak = ev => { const r = p.getBoundingClientRect(), R = r.width / 2, x = jepit((ev.clientX - r.left - R) / R, -1, 1), y = jepit((ev.clientY - r.top - R) / R, -1, 1); i.style.transform = `translate(${x * R * 0.6}px,${y * R * 0.6}px)`; q.z = Math.abs(y) > 0.18 ? -y : 0; q.t = Math.abs(x) > 0.25 ? -x : 0; aktif(); }, lepas = () => { q.z = q.t = 0; i.style.transform = ''; aktif(); };
    p.addEventListener('pointerdown', ev => { ev.preventDefault(); ev.stopPropagation(); p.setPointerCapture(ev.pointerId); gerak(ev); }); p.addEventListener('pointermove', ev => { if (p.hasPointerCapture(ev.pointerId)) gerak(ev); }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) p.addEventListener(n, lepas);
    for (const b of e.querySelectorAll('[data-y]')) { b.addEventListener('pointerdown', ev => { ev.preventDefault(); b.setPointerCapture(ev.pointerId); q.y = +b.dataset.y; aktif(); }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(n, () => { q.y = 0; aktif(); }); }
  }

  // ------------------------------------------------------------------ alur permainan
  daftarHangat() { const h = this.P.tangan.kanan; return JURUS.map(j => [() => { this.sisaJeda = {}; this.siap = { j, h, t: 0, isi: 1, cepat: false }; h.isi = 1; h.hadir = 1; }, () => this._lepas(h), j.besar ? 3.2 : 2]); }
  mulai(izin) { this.izin = izin; this.hitungan = {}; this.sisaJeda = {}; this.bareng = 0; this.dipakai = new Set(); this.segelLatih = new Set(); this.terakhir = null; this.kosong(); this.terbang.ulang(); this._tutup(); document.activeElement?.blur?.(); }
  boleh1(j) { return (!this.izin || this.izin.includes(j.id)) && !(this.sisaJeda[j.id] > 0); }
  kosong() { this.urut = []; this.siap = null; this.antre = null; this.contohSegel = []; this.lepasNanti = false; this.tSegel = 0; this.buka = 0; this.tampil.mau = 0; this.P.tikus.tahan = null; for (const h of Object.values(this.P.tangan)) h.isi = 0; this._gambarRangkai(); }
  batal() { if (this.mode) return this.mode.berhenti?.(); if (!this.urut.length && !this.siap && !this.antre) return; this.kosong(); for (const h of Object.values(this.P.tangan)) h.segel = null; this.S.main('batal'); }
  bersih() {
    const M = this.m; this.S.diam(); this.hentikanAktif(); this.mode = this.sorot = null; this._tadi = false; this.m.pandang = this.G.simpan.atur.pandang; this.kosong(); this.tampil.k = 0; this.tampil.id = null; this.P.dua = null; for (const o of this.bola) o.visible = false; for (const k of this.kembar) { M.scene.remove(k.o); k.o.mt.dispose(); } this.kembar = []; this.nyalaApi = []; this.aksara.bersih(); this.terbang.ulang();
    M.lensa = []; M.gelapMau = 0; M.lambatSisa = 0; M.dunia.terangkan(); Object.assign(M.bahuK, this.terbang.bahu); for (const s of M.dunia.u.uSedot.value) s.w = 0; this.G.kunciHal = null; this.panduan.langkah(0, null);
  }
  lupaLatih() { this.kosong(); this.sisaJeda = {}; }

  // ------------------------------------------------------------------ masukan
  kunci(e, turun) {
    if (this.G.keadaan !== 'main') { if (!turun) this.terbang.kunci(e.code, false); return false; } const i = KODE.indexOf(e.code);
    if (i >= 0) { if (turun) { this.S.mulai(); this.mainkan(i); } return true; } if (this.terbang.kunci(e.code, turun)) { e.preventDefault(); return true; }
    if (e.code === 'Enter' || e.code === 'NumpadEnter') { e.preventDefault(); if (turun) this.tekan(true); return true; } return e.code === 'KeyR' && turun && this.G.permainanMode !== 'bebas';   // R mudah tersentuh saat menekan E, jadi di dalam babak tidak mengulang
  }
  tombol() { /* angka ditangani kunci() */ }
  // papan ketik atau ketukan: kedua tangan memainkan segel jurusnya sendiri, satu demi satu
  mainkan(i, lepas = false) {
    const j = JURUS[i]; if (!j || !this.boleh || this.mode) return; if (!this.boleh1(j)) { this.S.main('batal'); this.G.petunjuk(this.sisaJeda[j.id] > 0 ? `${j.nama} siap lagi ${Math.ceil(this.sisaJeda[j.id])} detik lagi` : `${j.nama} tidak dipakai di babak ini`, 1.6); return; }
    if (this.siap?.j === j) return; this.kosong(); this.antre = { j, n: 0, t: 0 }; this.lepasNanti = lepas; this._gambarRangkai();
  }
  tekan(turun) {
    if (!turun || !this.boleh) return; if (this.mode) return this.mode.tekan?.(); if (this.siap) return this._lepas(this.P.tangan.kanan); if (this.antre) { this.lepasNanti = true; return; }
    if (this.terakhir !== null && this.boleh1(JURUS[this.terakhir])) return this.mainkan(this.terakhir, true); this.S.main('batal'); this.G.petunjuk(this.terakhir === null ? 'Pilih jurusnya dulu: tekan 1 sampai =' : `${JURUS[this.terakhir].nama} belum siap. Pilih jurus lain.`, 2);
  }
  seretPandang(dx, dy) { this.terbang.seret(dx, dy); }

  // titik sasaran dari arah mana pun pemain melihat: bangunan di arah bidik, atau tanah
  sasaran(h) {
    const s = this.m.sinar(h.bidik.x, h.bidik.y), b = this.K.bidik(s.asal, s.arah), P = this.m.pihak; if (!b) { const p = this.m.titikTanah(s.asal, s.arah, 110); if (p.y > tinggi(p.x, p.z) + 4) p.copy(s.asal).addScaledVector(s.arah, 70); return { b: null, p, arah: s.arah }; }
    const d = V().subVectors(b.pusat, s.asal).dot(s.arah), p = s.asal.clone().addScaledVector(s.arah, d), l = V(P.x - b.pusat.x, 0, P.z - b.pusat.z), J = b.jari; if (l.lengthSq() > 0.01) l.normalize();
    p.x = jepit(p.x, b.pusat.x - J * 0.5, b.pusat.x + J * 0.5) + l.x * J * 0.3; p.z = jepit(p.z, b.pusat.z - J * 0.5, b.pusat.z + J * 0.5) + l.z * J * 0.3; p.y = jepit(p.y, tinggi(b.x, b.z) + 1.6, b.pos.y + b.tinggi * 0.8); return { b, p, arah: s.arah };
  }
  utama() { return this.P.tangan.kanan; }
  tampilBidik(h) { return h.sisi === 'kanan' && (this.P.sumber === 'tikus' || h.ada && !this.rapat && !(h.datang && h.rendah)); }
  tanganAda() { return this.rapat; }

  // ------------------------------------------------------------------ rangkaian segel
  // ekor rangkaian dicocokkan dengan awal jurus, jadi segel yang salah di depan tidak merusak rangkaian berikutnya
  _cocok(u) { for (let n = Math.min(4, u.length); n > 0; n--) { const e = u.slice(-n), J = JURUS.filter(j => this.boleh1(j) && e.every((s, i) => j.urut[i] === s)); if (J.length) return { e, penuh: J.find(j => j.urut.length === n) || null }; } return { e: [], penuh: null }; }
  tambahSegel(s, oto = false) {
    if (this.urut[this.urut.length - 1] === s && !oto) return; const c = oto ? { e: this.antre.j.urut.slice(0, this.antre.n), penuh: this.antre.n === this.antre.j.urut.length ? this.antre.j : null } : this._cocok([...this.urut, s]), lama = this.urut.length; if (!lama || c.e.length <= 1) this.tMulai = this.m.nyata;
    this.S.main('segel', { i: NOMOR[s] % 6 }); this.bentuk(s); this.segelLatih?.add(s); this._cap(s); this.tSegel = 0; this.m.fovDorong = Math.max(this.m.fovDorong, 1.6); this.urut = c.e; this.siap = null; const h = this.P.tangan.kanan, k = this.P.tangan.kiri;
    if (c.penuh) { const j = c.penuh, cepat = !oto && j.urut.length > 1 && this.m.nyata - this.tMulai < j.urut.length * 0.95; this.siap = { j, h, t: 0, isi: cepat ? 1 : 0.6, cepat }; h.isi = this.siap.isi; h.warna.set(j.warna); k.warna.set(j.warna); this.S.main('jurusSiap'); this.m.getar(0.14); if (this.P.sumber !== 'tikus') this.G.petunjuk(`${j.nama} siap. Pisahkan tangan, lalu buka telapak kanan ke arah sasaran.`, 3.5); }
    else { h.warna.set(KERTAS); k.warna.set(KERTAS); h.isi = k.isi = 0.14 * this.urut.length; if (!c.e.length || lama >= 2 && c.e.length <= 1) this.S.main('gagal'); } this._gambarRangkai();
  }
  _antre(dtN) {
    const A = this.antre; if (!A) return; if (!this.boleh) { this.kosong(); return; } A.t -= dtN; if (A.t > 0) return; if (A.n < A.j.urut.length) { A.n++; A.t = A.n === A.j.urut.length ? 0.2 : LAMA_SEGEL; this.tampil.mau = 1; this.tambahSegel(A.j.urut[A.n - 1], true); if (A.n === A.j.urut.length) this.siap.t = -0.2; return; }
    this.antre = null; this.tampil.mau = 0; this.P.tikus.tahan = 'genggam'; if (this.lepasNanti) { this.lepasNanti = false; this._lepas(this.P.tangan.kanan); }
  }
  // tangan 3D beralih ke segel berikutnya: sedikit merenggang di tengah jalan, lalu bertemu
  bentuk(id) { const A = this.tampil, B = poseSegel(id), salin = P => ({ kanan: { titik: P.kanan.titik.map(p => [...p]), pos: [...P.kanan.pos] }, kiri: { titik: P.kiri.titik.map(p => [...p]), pos: [...P.kiri.pos] } }); if (A.id && A.k > 0.15) { A.awal = salin(A.kini); A.t = 0; } else { A.awal = salin(B); A.kini = salin(B); A.t = 9; } A.id = id; for (const h of Object.values(this.P.tangan)) h.model.u.uKilap.value = 1; }
  _tangan(dtN) {
    const A = this.tampil; A.k += (A.mau - A.k) * (1 - Math.exp(-dtN * (A.mau ? 22 : 8))); if (!A.id || !A.mau && A.k < 0.02) { A.id = null; A.k = 0; this.P.dua = null; return; }
    A.t += dtN; const f = halus(0, 0.12, A.t), B = poseSegel(A.id), renggang = 1 + 0.55 * Math.sin(Math.min(1, A.t / 0.12) * Math.PI) - 0.05 * Math.exp(-Math.max(0, A.t - 0.12) * 14); for (const s of ['kanan', 'kiri']) { const K = A.kini[s], a = A.awal[s], b = B[s]; for (let i = 0; i < 21; i++) for (let q = 0; q < 3; q++) K.titik[i][q] = a.titik[i][q] + (b.titik[i][q] - a.titik[i][q]) * f; for (let q = 0; q < 3; q++) K.pos[q] = (a.pos[q] + (b.pos[q] - a.pos[q]) * f) * renggang; }
    this.P.dua = { kanan: A.kini.kanan, kiri: A.kini.kiri, k: A.k, x: this.G.keadaan === 'menu' ? 0.20 : 0, y: -0.055 };
  }
  // cap merah di antara kedua telapak setiap kali segel jadi
  _cap() { const o = cakram(this.m, 'cap', MERAH), cam = this.m.kamera, { kanan: a, kiri: b } = this.P.tangan, tpv = 1 + this.m._campur * 0.9, p = V(); o.renderOrder = 10; this.E.putar(o, 0.42, k => { p.addVectors(a.telapak, b.telapak).multiplyScalar(0.5); o.u.k.value = k; o.position.copy(p); o.quaternion.copy(cam.quaternion).multiply(_q.setFromAxisAngle(_z, k * 1.4)); o.scale.setScalar((0.085 + 0.095 * (1 - Math.pow(1 - k, 3))) * tpv); }); this.E.percik(p.addVectors(a.telapak, b.telapak).multiplyScalar(0.5), 9, 0.9, '#ffb37a', { ukuran: 0.008, umur: 0.35, grav: 0 }); }
  _gambarRangkai() {
    const s = this.siap, A = this.antre, n = A ? A.j.urut : s ? s.j.urut : this.urut, sudah = A ? A.n : n.length, w = s ? s.j.warna : A ? A.j.warna : KERTAS; this.rangkaiEl.innerHTML = n.map((x, i) => `<i class="${s ? 'jadi' : i < sudah ? 'sudah' : 'nanti'}">${gambarSegel(x)}<b lang="ja">${NAMA[x].kanji}</b><span>${NAMA[x].nama}</span></i>`).join('') + (s || A ? `<strong><b lang="ja">${(s || A).j.kanji}</b><span lang="ja-Latn">${(s || A).j.nama}</span></strong>` : ''); this.rangkaiEl.style.setProperty('--w', w); this.rangkaiEl.classList.toggle('ada', n.length > 0); const mulai = u => this.urut.every((x, k) => u[k] === x);
    JURUS.forEach((j, i) => { const cocok = A ? A.j === j : s ? s.j === j : this.urut.length > 0 && this.boleh1(j) && mulai(j.urut), e = this.barisEl[i], t = this.tombolEl[i]; for (const x of [e, t]) { x.classList.toggle('jalan', !!cocok); x.classList.toggle('redup', (this.urut.length > 0 || !!s || !!A) && !cocok); } [...e.lastElementChild.children].forEach((x, k) => { x.classList.toggle('sudah', !!cocok && (!!s || k < this.urut.length)); x.classList.toggle('berikut', !!cocok && !s && k === this.urut.length); }); });
  }

  // ------------------------------------------------------------------ tiap frame
  langkah(dt, dtN) {
    const { kanan, kiri } = this.P.tangan, boleh = this.boleh, tikus = this.P.sumber === 'tikus'; if (this._tikus !== tikus) this._sisihkan(this._tikus = tikus); for (const k in this.sisaJeda) this.sisaJeda[k] = Math.max(0, this.sisaJeda[k] - dt); if (!boleh && (this.urut.length || this.siap) && !this.antre) this.kosong(); this._antre(dtN); if (!tikus) this._kamera(dtN, boleh); else { this.rapat = false; this.terbang.tuas = null; }
    this.tSegel += dtN; if (this.siap) { const s = this.siap; s.t += dtN; s.isi = Math.min(1, s.isi + dtN / 1.6); s.h.isi = s.isi; if (s.t > 14) { this.G.petunjuk('Tenaganya padam. Ulangi segelnya.', 2); this.batal(); } } else if (this.urut.length && !this.antre && this.tSegel > 5) this.kosong(); if (!this.siap && !this.urut.length && !this.mode) for (const h of [kanan, kiri]) h.isi = Math.max(0, h.isi - dtN * 4); if (this.siap || !this.urut.length) kiri.isi = Math.max(0, kiri.isi - dtN * 5);
    this.terbang.langkah(dt, dtN, boleh); this._tangan(dtN); this._bola(this.siap, dtN); this.mode?.langkah(dt, dtN); const u = this.utama(); this.G.kunciHal = boleh && !this.rapat && (u.ada || tikus) && !this.mode?.tanpaKunci ? this.sasaran(u).b : null;
    this.jalankanAktif(dt); this.kampung.langkah(dt); this._kembar(dt); this._bara(dt); this.aksara.langkah(dtN); this.S.setGemuruh(this.gemuruh || 0); this.gemuruh = Math.max(0, (this.gemuruh || 0) - dtN * 1.5); this._papan(tikus);
  }
  _papan(tikus) {
    const H = this.terbang.ketinggian, B = document.body, s = tikus ? 'tikus' : 'kamera'; if (B.dataset.sumber !== s) B.dataset.sumber = s; if (this._tandaSiap !== !!this.siap) { this._tandaSiap = !!this.siap; B.toggleAttribute('data-siap', this._tandaSiap); } const h = Math.round(H); if (this._h !== h) { this._h = h; this.tinggiEl.firstElementChild.firstElementChild.style.transform = `scaleY(${Math.min(1, H / 70).toFixed(3)})`; this.tinggiEl.lastElementChild.textContent = `${h} m`; this.tinggiEl.classList.toggle('ada', h > 0); }
    JURUS.forEach((j, i) => { const k = (this.sisaJeda[j.id] || 0) / j.jeda, v = k > 0 ? Math.ceil(k * 40) / 40 : 0; if (this.tombolEl[i]._k === v) return; this.tombolEl[i]._k = v; for (const e of [this.tombolEl[i], this.barisEl[i]]) { e.classList.toggle('tunggu', v > 0); e.style.setProperty('--d', v); } });
    const M = this.mode, se = this.sisaEl, ada = !!M?.nama && M.sisa > 0; se.classList.toggle('ada', ada); if (ada) { if (this._sn !== M.nama) { this._sn = M.nama; se.firstElementChild.textContent = M.nama; se.style.setProperty('--w', M.warna); } const v = Math.ceil(M.sisa * 80) / 80; if (this._sv !== v) { this._sv = v; se.lastElementChild.firstElementChild.style.transform = `scaleX(${v})`; se.classList.toggle('habis', v < 0.2); } }
    const T = this.terbang.tuas, tl = this.tuasEl; tl.classList.toggle('ada', !!T); if (T) { tl.querySelector('.titik').setAttribute('transform', `translate(${(-T.t * 34).toFixed(1)} ${(-T.y * 34).toFixed(1)}) scale(${(1 + T.z * 0.45).toFixed(2)})`); tl.querySelector('.titik').style.transformOrigin = '60px 60px'; const n = [T.y > 0.05 ? 'naik' : T.y < -0.05 ? 'turun' : '', T.z > 0.05 ? 'maju' : T.z < -0.05 ? 'mundur' : ''].filter(Boolean).join(', ') || 'melayang'; if (this._nt !== n) { this._nt = n; tl.lastElementChild.textContent = n; } }
    if (tikus) this.panduan.langkah(0, null);
  }
  pandangan(dt, main) { const h = this.P.tangan.kanan, tikus = this.P.sumber === 'tikus'; this.terbang.pandangan(dt, main, h, tikus ? true : h.ada && !this.rapat && !h.datang && !h.rendah, this.G.kunciHal && this.siap ? 0.35 : 1); if (main) this.m.pihak.copy(this.terbang.p); this._sorot(dt); }
  // sorot = letak kamera sementara { x, y, z } dari pemain, dipakai jurus yang membungkus badan pemain; null = kembali ke pilihan pemain
  _sorot(dt) { const M = this.m, s = this.sorot, dekat = this.terbang.bahu, mau = s && M._campur > 0.8 ? s : dekat, k = 1 - Math.exp(-dt * (s ? 5 : 3.4)); if (!s && !this._tadi) return; for (const a of ['x', 'y', 'z']) M.bahuK[a] += (mau[a] - M.bahuK[a]) * k; M.pandang = s || M.bahuK.z - dekat.z > 1.6 ? 2 : this.G.simpan.atur.pandang;   /* badan dan tangan hanya boleh berganti sudut pandang saat kamera dekat; kalau tidak, lengannya terentang sejauh kamera */ this._tadi = !!s || Math.abs(M.bahuK.z - mau.z) > 0.02; if (!this._tadi) Object.assign(M.bahuK, mau); }

  // ------------------------------------------------------------------ kamera
  async siapkanKamera(maju) { if (this.mata) return; const { MataSegel } = await import('./kamera_segel.js'); const M = new MataSegel(); try { await M.siapkan(maju); this.mata = M; } catch (e) { console.warn('Pengenal segel tidak bisa dipakai:', e.message || e); setTimeout(() => this.G.petunjuk('Pengenal segel gagal dimuat. Pilih jurus dengan tombol 1 sampai =, lalu buka telapak kanan ke arah sasaran.', 9), 5200); } }
  // selama kamera menyala, kartu grafis disisakan untuk pengenal segel: resolusinya dibatasi
  _sisihkan(tikus) { const M = this.m; M.pikselMaks = tikus ? 1 : 0.82; if (!tikus && (M.scalaPiksel || 1) > 0.82) { M.scalaPiksel = 0.82; M.ukur(); } }
  bingkai(video, now) { this.mata?.bingkai(video, now, this.G.pelacak.tangan); }
  pratinjau(x, w, h) { this.mata?.gambar(x, w, h, this.segelKini && NAMA[this.segelKini]); this.panduan.lukis(this.G.video); }
  _kamera(dtN, boleh) {
    const { kanan } = this.P.tangan, M = this.mata, s = this.siap; if (M) { const calon = this.urut.length ? JURUS.filter(j => this.boleh1(j) && this.urut.every((x, k) => j.urut[k] === x)).map(j => j.urut[this.urut.length]) : JURUS.map(j => j.urut[0]); const latih = this.G.babak?.latihan?.[this.G.langkahLatih]?.segel, r = M.langkah(dtN, latih ? [latih] : calon, latih ? undefined : this.urut[this.urut.length - 1], !!s && !latih); this.rapat = r.rapat; if (r.id !== this.segelKini) { this.segelKini = r.id; if (r.id && !this.antre && r.id !== this.tampil.id) this.bentuk(r.id); } if (!this.antre) this.tampil.mau = r.rapat && r.id && !latih ? 1 : 0;
      const ajar = this.panduan.langkah(dtN, r), jadi = ajar || r.jadi; if (jadi && boleh && !latih && !this.mode && !this.antre) { if (!ajar) this.contohSegel.push([jadi, M.contohJadi]); this.tambahSegel(jadi); } if (M.saran && boleh && !this.panduan.id) this.G.petunjuk(M.saran, 5); }
    if (this.rapat) for (const h of Object.values(this.P.tangan)) { h.datang = true; h.tDatang = h.tTenang = 0; }   // sesudah segel, titik nol bidikan dipasang ulang di tempat tangan berhenti
    const terbuka = kanan.ada && !this.rapat && kanan.mentah === 'telapak' && kanan.tenang > 0.05 && !kanan.rendah; this.buka = s && boleh && terbuka && s.t > 0.12 ? this.buka + dtN : 0; if (s && boleh && !this.rapat && !this.antre && s.t > 0.12 && (kanan.lepas || this.buka > 0.22)) this._lepas(kanan); if (this.mode?.kamera) this.mode.kamera(dtN); this._tuas(dtN, boleh);
  }
  // telapak kiri terbuka = tuas. Tempatnya saat pertama tenang menjadi titik nol; diangkat = naik, didekatkan ke kamera = maju, digeser = menoleh. Mengepal atau menurunkan tangan = melayang di tempat
  _tuas(dtN, boleh) {
    const h = this.P.tangan.kiri, T = this.terbang, ya = boleh && h.ada && !this.rapat && !h.rendah && h.hilang < 0.2 && (h.mentah === 'telapak' || this.nolTuas && h.mentah !== 'kepal'); if (!ya) { this.nolTuas = null; this.tTuas = 0; T.tuas = null; return; }
    if (!this.nolTuas) { this.tTuas = h.tenang > 0.05 ? (this.tTuas || 0) + dtN : 0; if (this.tTuas < 0.14) return; this.nolTuas = { x: h.px, y: h.py, u: h.ukuran }; } const N = this.nolTuas, f = (v, mati, penuh) => Math.sign(v) * jepit((Math.abs(v) - mati) / (penuh - mati), 0, 1);
    T.tuas = { x: 0, y: f((N.y - h.py) / N.u, 0.22, 1.0), z: f(Math.log(h.ukuran / N.u), 0.09, 0.36), t: -f((h.px - N.x) / N.u, 0.30, 1.1) * 0.9 };
  }

  // tenaga di telapak kanan saat jurus siap
  _bola(s, dtN) {
    for (const h of Object.values(this.P.tangan)) this.S.setIsi(h.sisi, s && s.h === h ? 0.2 + s.isi * 0.6 : 0, s ? s.j.dasar : 60, s ? s.j.desis : 0); const pisah = 1 - halus(0.15, 0.6, this.tampil.k); this.bola.forEach((o, i) => { o.visible = !!s && JURUS[i] === s.j && s.h.hadir > 0.3 && pisah > 0.02; }); if (!s) return;
    const o = this.bola[URUT[s.j.id]], cam = this.m.kamera, tpv = 1 + this.m._campur * 0.8, m = pisah * Math.min(1, Math.max(0, s.t + 0.2) * 5), p = o.position.copy(s.h.telapak).add(_v.set(0, 0.115 * tpv, -0.03).applyQuaternion(cam.quaternion)); o.quaternion.copy(cam.quaternion); o.scale.setScalar((0.075 + 0.08 * s.isi) * tpv * (1 + (1 - m) * 1.4) * (1 + Math.sin(this.m.nyata * 21) * 0.03)); o.u.uA.value = m; if (m < 0.05) return;
    if (Math.random() < 34 * dtN) this.E.serap(p, 1, 0.24, s.j.warna, { ukuran: 0.005, umur: 0.5, ekor: 1.4 }); if ((s.j.id === 'cakar' || s.j.id === 'macan') && Math.random() < 9 * dtN) { this.S.main('kicau'); this.E.petir(p, p.clone().add(V(Math.random() - 0.5, Math.random() - 0.3, Math.random() - 0.5).multiplyScalar(0.34 * tpv)), { warna: s.j.warna, lebar: 0.006 * tpv, umur: 0.12 }); } if (s.isi > 0.9) this.m.getar(0.09);
  }

  // ------------------------------------------------------------------ pelepasan
  _lepas(h) {
    const s = this.siap; if (!s) return; if (this.P.sumber === 'kamera' && this.mata) for (const [id, L] of this.contohSegel) this.mata.ingatan.tambah(id, L.filter(v => !Object.entries(this.mata.ingatan.tanya(v)).some(([k, n]) => k !== id && n > 0.6)));   // jurusnya jadi dilepas: segelnya memang yang dimaksud, jadi bentuknya ikut diingat
    const j = s.j, T = this.sasaran(h), asal = h.telapak.clone(), sebab = { n: 0, id: j.id }, K = this.kembar.filter(k => !k.pergi); this.hitungan[j.id] = (this.hitungan[j.id] || 0) + 1; this.dipakai.add(j.id); this.terakhir = URUT[j.id]; if (KECIL.has(j.id) && K.length) this.bareng++; this.sisaJeda[j.id] = j.jeda; this.kosong(); h.segelLepas = 'telapak'; h.segel = null; h.vUlur = 7; h.tunda = 0.3; h.model.u.uKilap.value = 1; h.isi = s.isi;
    this.G._tP = 0.01; this.S.ucap(j.id); this.aksara.seru(j, s.cepat); if (s.cepat) this.G.skor += 150; this.m.fovDorong = j.besar ? 10 : 7; this.m.getar(0.3); if (j.besar) { this.m.lambat(0.22, 0.45); this.m.garis = 0.7; } const c = { j, asal, T, isi: s.isi, sebab, h, kali: 1 }; this._jurus(c);
    if (KECIL.has(j.id)) K.forEach((k, i) => this.tambahAktif({ langkah: (dt, t) => {
      if (t < 0.22 + i * 0.17) return; if (k.pergi || !this.boleh) return false; const o = k.o.position, B = this.K.bangunan.filter(b => !b.runtuh && !b.lindungi && b !== T.b).sort((a, b) => Math.hypot(a.x - T.p.x, a.z - T.p.z) - Math.hypot(b.x - T.p.x, b.z - T.p.z)), b = B[i % Math.max(1, Math.min(B.length, K.length))], a = o.clone().add(V(0, 1.4, 0)), p = b ? V(b.pusat.x, Math.min(b.pusat.y, tinggi(b.x, b.z) + b.tinggi * 0.4), b.pusat.z) : V(T.p.x + (i - 1) * 9, T.p.y, T.p.z); k.tinju = 1; const ar = V().subVectors(p, a).normalize(); if (b) p.addScaledVector(ar, -b.jari * 0.3); k.o.rotation.y = Math.atan2(-ar.x, -ar.z); this._jurus({ j, asal: a, T: { b, p, arah: ar }, isi: s.isi * 0.55, sebab, h: null, kali: 0.62 }); return false;
    } }));
  }
  _jurus(c) { if (AGUNG[c.j.id]) AGUNG[c.j.id](this, c); else this['_' + c.j.id](c); }
  // tiruan bunyi muncul saat bangunan runtuh; bunyinya mengikuti jurus yang merobohkannya
  saatRuntuh(b, p) { const j = JURUS[URUT[b.sebab?.id]], L = ['ドォン', 'ガラガラ', 'ズシン', 'バキバキ']; this.aksara.bunyi(j && Math.random() < 0.55 ? j.bunyi[j.bunyi.length - 1] : L[Math.floor(Math.random() * L.length)], p, j ? j.warna : '#ffd23a', { ukuran: 0.85 + Math.min(0.5, b.tinggi / 40) }); }

  // layar menu: tangan memperagakan rangkaian segel satu demi satu, lalu tenaganya menyala
  demo(dt, dtN, keadaan) {
    const P = this.P; P.sembunyiKiri = false; this.S.setIsi('kanan', 0); this.S.setIsi('kiri', 0); this.S.setGemuruh(0); if (keadaan !== 'menu') { P.tikus.tahan = null; return; } if (this._dK !== keadaan) { this._dK = keadaan; }
    this._dm = (this._dm || 0) + dtN; const L = [6, 0, 7, 9, 4, 11], N = LAMA_DEMO, i = L[Math.floor(this._dm / 5.2) % L.length], j = JURUS[i], t = this._dm % 5.2, n = Math.floor(t / N), h = P.tangan.kanan, rangkai = n < j.urut.length; P.tikus.x = 0.68 + Math.sin(this._dm * 0.7) * 0.03; P.tikus.y = 0.42 + Math.sin(this._dm * 0.9) * 0.04;
    if (rangkai && this._dn !== i * 10 + n) { this._dn = i * 10 + n; h.warna.set(KERTAS); P.tangan.kiri.warna.set(KERTAS); this.bentuk(j.urut[n]); this._cap(); } const siap = !rangkai && t < 4.4; this.tampil.mau = rangkai ? 1 : 0; P.tikus.tahan = siap ? 'genggam' : null; if (siap) h.warna.set(j.warna); h.isi += ((siap ? 0.8 : 0) - h.isi) * (1 - Math.exp(-dtN * 6)); this._tangan(dtN); this._bola(siap ? { j, h, t: t - j.urut.length * N, isi: 0.8 } : null, dtN); this.S.setIsi('kanan', 0);
  }
}
const LAMA_DEMO = 0.62, _v = V(), _q = new THREE.Quaternion(), _z = V(0, 0, 1);
export { SEGEL, JURUS };
