# Enam Segel

Game ninja 3D di browser yang dimainkan dengan bentuk tangan di depan kamera. Rangkai dua atau tiga segel jari, lalu buka telapak ke arah sasaran. Urutan yang berbeda memanggil jurus yang berbeda: api, petir, angin, air, tanah, dan kembaran.

**[Main sekarang](https://samdepaull.github.io/enam-segel/)** (tanpa install, bisa juga tanpa kamera)

![Lidah Bara membakar pagoda](gambar/sampul.jpg)

| ![Ombak Mengamuk](gambar/ombak.jpg) | ![Palu Petir](gambar/petir.jpg) |
|---|---|
| Ombak Mengamuk | Palu Petir |

## Cara main

1. Klik **Main dengan tangan**, lalu izinkan kamera.
2. Duduk di tempat terang, dengan satu tangan terlihat utuh di kamera.
3. Rangkai segel sesuai urutan jurusnya.
4. **Buka telapak** ke arah bangunan untuk melepas jurus.

**Enam segel**

| Tombol | Segel | Bentuk tangan |
|---|---|---|
| `1` | Batu | Kepal |
| `2` | Jarum | Telunjuk saja |
| `3` | Bilah | Telunjuk + jari tengah renggang (V) |
| `4` | Tanduk | Telunjuk + kelingking |
| `5` | Simpul | Telunjuk + jari tengah disilangkan |
| `6` | Tetes | Ujung jempol bertemu telunjuk |

**Enam jurus**

| Urutan | Jurus | Seruan |
|---|---|---|
| Jarum, Bilah (`2 3`) | **Lidah Bara**: semburan api mengikuti arah tangan, bisa disapukan | 紅蓮の舌, Guren no Shita |
| Bilah, Jarum (`3 2`) | **Palu Petir**: langit menghantam sasaran lalu merambat ke bangunan terdekat | 雷槌, Raitsui |
| Tanduk, Bilah (`4 3`) | **Sabit Angin**: bangunan terpotong, bagian atasnya meluncur jatuh | 烈風鎌, Reppūgama |
| Tetes, Simpul, Bilah (`6 5 3`) | **Ombak Mengamuk**: ombak setinggi rumah menyapu padang | 怒濤大波, Dotō Ōnami |
| Batu, Tanduk, Batu (`1 4 1`) | **Tinju Bumi**: tinju batu raksasa dari bawah tanah | 大地の拳, Daichi no Kobushi |
| Simpul, Batu, Simpul (`5 1 5`) | **Kembar Bayangan**: kembaranmu menirukan jurus berikutnya selama 14 detik | 双影陣, Sōeijin |

Rangkaian yang cepat langsung bertenaga penuh. Saat dilepas, nama jurusnya diserukan dalam bahasa Jepang. Seruannya bisa dimatikan di Pengaturan, bagian **Suara nama jurus**.

**Menoleh:** telapak terbuka untuk menoleh, bentuk segel untuk jurus. Buka telapak, berhenti sebentar sampai muncul dua panah, lalu geser ke kiri atau kanan. Tarik kembali untuk berhenti. Selama tangan membentuk segel, pandangan tidak berputar. Kalau tidak ada lagi bangunan di layar, pandangan mencari sendiri. Dengan tetikus, dekatkan penunjuk ke tepi layar.

**Tanpa kamera:** tekan angka sesuai urutan, lalu klik sasaran.

| Tombol | Fungsi |
|---|---|
| `A` `D` atau panah kiri kanan | Menoleh (bisa juga menyeret dengan tombol kanan tetikus) |
| `X` | Batalkan rangkaian |
| `V` | Ganti sudut pandang: dari mata atau dari belakang bahu |
| `M` | Suara nyala atau mati |
| `F` | Layar penuh |
| `R` | Ulang babak, atau ganti tata letak di mode bebas |
| `Esc` | Jeda |

Ada dua mode: **Tantangan** (latihan dan 8 babak dengan waktu dan bintang) dan **Bebas** (bangunan tumbuh lagi setelah hancur).

## Jalankan di laptop sendiri

Butuh Python 3.7 ke atas dan internet. Pustaka 3D dan pelacak tangan diunduh dari CDN saat game dibuka.

```bash
git clone https://github.com/SamDePaull/enam-segel.git
cd enam-segel
python3 jalan.py      # Windows: py jalan.py
```

Browser terbuka sendiri di `http://localhost:8780/`. Membuka `index.html` langsung dengan klik dua kali tidak bisa, karena browser memblokir modul dan kamera untuk berkas lokal.

## Kalau kamera tidak muncul

- Klik ikon di sebelah kiri alamat situs, lalu pastikan kamera diizinkan.
- Di Mac, buka System Settings → Privacy & Security → Camera, dan nyalakan browsermu.
- Tutup aplikasi lain yang sedang memakai kamera, seperti Zoom atau OBS.
- Mulai ulang browser, terutama kalau browser baru saja diperbarui. Di Chrome, buka `chrome://restart`.

Kalau game terasa berat, pilih grafis **Sedang** atau **Hemat** di Pengaturan.

Gambar kamera diproses di perangkatmu sendiri dan tidak dikirim ke mana pun.

## Isi folder

```
index.html          halaman game
style.css           tampilan khusus game ini
js/                 aturan game ini: jurus, babak, dan teks
jurus/              mesin bersama: dunia 3D, fisika bangunan, efek, suara, pelacak tangan
suara/              rekaman efek dan seruan jurus game ini
model/              model pelacak tangan
jalan.py            server kecil untuk main di laptop
```

Folder `jurus/` sama persis dengan yang ada di [Tangan Kosmik](https://github.com/SamDePaull/tangan-kosmik). Kalau mengubah mesinnya, salin juga ke sana.

## Dibuat dengan

- [three.js](https://threejs.org) untuk grafis 3D (MIT)
- [Rapier](https://rapier.rs) untuk fisika bangunan (Apache 2.0)
- [MediaPipe Hand Landmarker](https://ai.google.dev/edge/mediapipe/solutions/vision/hand_landmarker) dari Google untuk melacak tangan, termasuk berkas di `model/` (Apache 2.0)
- [ElevenLabs](https://elevenlabs.io) untuk seruan berbahasa Jepang dan rekaman efek di `suara/` dan `jurus/suara/` (suara buatan AI)

Musiknya dibuat langsung di browser, dan rekaman efek ditumpuk dengan suara buatan supaya ledakannya bertenaga.
