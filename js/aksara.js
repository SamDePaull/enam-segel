// Tulisan Jepang bergaya anime: nama jurus yang dicap kanji demi kanji di atas sapuan tinta, garis fokus, sorot mata pendekar, dan tiruan bunyi yang meletup di tempat kejadian.
const $ = id => document.getElementById(id), rnd = (a, b) => a + Math.random() * (b - a), buat = (tag, kelas, isi = '') => { const e = document.createElement(tag); if (kelas) e.className = kelas; e.innerHTML = isi; return e; };

// garis fokus: baji-baji tipis dari tepi layar ke tengah, jarak dan panjangnya tidak rata seperti goresan pena
function fokus(n, dalam) {
  let d = ''; for (let i = 0; i < n; i++) { const a = (i + rnd(-0.4, 0.4)) / n * 6.2832, l = rnd(0.004, 0.022), r = dalam * rnd(0.82, 1.5), p = (b, j) => `${(50 + Math.cos(b) * j).toFixed(2)} ${(50 + Math.sin(b) * j).toFixed(2)}`; d += `M${p(a, r)}L${p(a - l, 96)}L${p(a + l, 96)}Z`; }
  return `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="${d}"/></svg>`;
}
// sorot mata: kerudung, masker, dan sepasang mata tajam. Warna selaput pelangi mengikuti jurus
function mata() {
  const satu = s => `<g transform="translate(${500 + s * 178} 112) scale(${s} 1)"><path class="putih" d="M-104 20C-70-22-6-46 62-44 88-42 108-34 120-22 104 18 62 46 4 48-44 48-80 38-104 20Z"/><g class="iris"><ellipse cx="14" cy="2" rx="41" ry="45"/><ellipse class="cincin" cx="14" cy="2" rx="28" ry="31"/><ellipse class="pupil" cx="14" cy="3" rx="12" ry="20"/><path class="kilap" d="M-10-22l20-7 4 13-20 7zM32 16l9-3 2 6-9 3z"/></g><path class="bulu" d="M-124 30C-92-14-30-58 58-62 104-62 138-46 158-34L120-20C98-36 60-42 14-38-40-30-78-6-100 22Z"/><path class="bawah" d="M-82 34C-46 52 40 58 104 6 66 62-30 70-82 34Z"/><path class="alis" d="M-140-22C-84-76 20-108 150-88L140-66C40-82-62-54-128-8Z"/></g>`;
  return `<svg viewBox="0 0 1000 230" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect class="kulit" width="1000" height="230"/><path class="teduh" d="M0 0H1000V62C820 26 640 22 500 40 360 22 180 26 0 62Z"/><path class="teduh2" d="M440 40C470 90 474 150 462 200H538C526 150 530 90 560 40Z"/>${satu(-1)}${satu(1)}<path class="kain" d="M0 0H1000V34C780-4 620 6 500 20 380 6 220-4 0 34ZM0 0V230H96C60 160 58 70 104 0ZM1000 0V230H904C940 160 942 70 896 0ZM0 230V196C200 168 380 150 500 166 620 150 800 168 1000 196V230Z"/><path class="lis" d="M96 200C200 172 380 154 500 170 620 154 800 172 904 200"/><path class="lipat" d="M210 226C340 200 430 192 500 202 570 192 660 200 790 226"/><path class="poni" d="M60 0H940C930 26 912 44 884 60 890 40 888 26 880 14 850 40 812 58 770 66 782 46 784 30 778 14 740 44 700 58 652 62 668 44 672 30 668 14 630 46 590 70 540 86 556 56 560 34 554 12 520 34 480 46 436 50 452 36 458 24 456 10 420 40 372 62 322 74 336 52 340 32 334 14 296 38 252 52 206 56 220 40 224 26 220 12 180 38 140 56 98 64 78 44 66 22 60 0Z"/><path class="poni2" d="M150 0C146 14 138 26 126 38 150 28 166 14 172 0ZM392 0C388 18 380 32 368 46 394 34 410 18 416 0ZM610 0C608 20 600 38 586 56 614 42 632 20 636 0ZM830 0C828 14 822 28 812 40 836 28 850 14 854 0Z"/></svg>`;
}

export class Aksara {
  constructor(G) {
    this.G = G; this.m = G.mesin; const S = this.el = buat('div'); S.id = 'seru'; S.setAttribute('aria-live', 'polite'); $('antar').insertBefore(S, $('spanduk')); $('spanduk').hidden = true; const B = this.wadahB = buat('div'); B.id = 'bunyi'; B.setAttribute('aria-hidden', 'true'); $('antar').insertBefore(B, S); this.B = []; this.batas = 0;
  }
  // nama jurus. Yang agung memenuhi layar: garis fokus, sorot mata, lalu kanji dicap satu per satu
  seru(j, cepat, besar = j.besar) {
    const K = [...j.kanji], S = this.el; clearTimeout(this._t); S.className = ''; S.style.setProperty('--w', j.warna); S.style.setProperty('--n', K.length);
    S.innerHTML = `<div class="fokus">${fokus(besar ? 90 : 54, besar ? 25 : 34)}</div>${besar ? `<div class="mata">${mata()}</div>` : ''}<div class="pita"><em></em><strong lang="ja">${K.map((k, i) => `<b style="--i:${i};--r:${rnd(-7, 7).toFixed(1)}deg;--y:${rnd(-0.07, 0.07).toFixed(3)}em">${k}</b>`).join('')}</strong><span class="kana" lang="ja">${j.hira}</span></div><p><i>${j.nama}</i><u>${j.arti}</u>${cepat ? '<s>segel kilat</s>' : ''}</p>`;
    void S.offsetWidth; S.className = 'main ' + (besar ? 'agung' : 'biasa'); this._t = setTimeout(() => { S.className = ''; S.innerHTML = ''; }, besar ? 2700 : 1700);
  }
  // tiruan bunyi di titik dunia p (atau letak layar [x, y])
  bunyi(teks, p, warna = '#ffd23a', { ukuran = 1, lama = 0.95, paksa = false } = {}) {
    const t = this.m.nyata; if (!paksa && t < this.batas) return; this.batas = t + 0.16; if (this.B.length > 7) this.B.shift().e.remove(); const e = buat('div', '', [...teks].map((h, i) => `<b lang="ja" style="--i:${i};--r:${rnd(-13, 13).toFixed(0)}deg;--s:${rnd(0.86, 1.22).toFixed(2)};--y:${rnd(-0.16, 0.16).toFixed(2)}em">${h}</b>`).join('')); e.style.setProperty('--w', warna); this.wadahB.append(e); const b = { e, p: Array.isArray(p) ? null : p.clone(), l: Array.isArray(p) ? p : null, t: 0, lama, u: ukuran, r: rnd(-15, 9), dx: rnd(-0.05, 0.05), dy: rnd(-0.07, 0.01) }; this.B.push(b); this._letak(b);
  }
  _letak(b) {
    let x, y, s = 1; if (b.p) { const q = this.m.layar(b.p); if (!q.depan || q.x < -0.1 || q.x > 1.1 || q.y < -0.15 || q.y > 1.15) { b.e.style.opacity = 0; return; } x = q.x; y = 1 - q.y; s = Math.max(0.62, Math.min(1.5, 46 / Math.max(8, b.p.distanceTo(this.m.kamera.position)))); } else [x, y] = b.l; x = Math.max(0.08, Math.min(0.90, x + b.dx)); y = Math.max(0.12, Math.min(0.80, y + b.dy)); const k = b.t / b.lama, z = b.u * s * (1 + 0.16 * k);
    b.e.style.opacity = k > 0.72 ? Math.max(0, (1 - k) / 0.28) : 1; b.e.style.transform = `translate(${(x * innerWidth).toFixed(1)}px,${(y * innerHeight).toFixed(1)}px) translate(-50%,-50%) rotate(${b.r}deg) scale(${z.toFixed(3)})`;
  }
  langkah(dtN) { for (const b of [...this.B]) { b.t += dtN; if (b.t > b.lama) { b.e.remove(); this.B.splice(this.B.indexOf(b), 1); } else this._letak(b); } }
  bersih() { for (const b of this.B) b.e.remove(); this.B = []; clearTimeout(this._t); this.el.className = ''; this.el.innerHTML = ''; }
}
