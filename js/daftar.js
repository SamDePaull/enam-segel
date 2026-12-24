// Dua belas jurus. nama = nama Jepangnya dalam huruf latin, arti = maknanya, satu = segelnya di cara mudah, rantai = rangkaian segelnya di cara rangkai (2 sampai 4), urut = yang sedang berlaku, hira = cara baca untuk suara, bunyi = tiruan bunyi yang muncul di layar saat jurus mengenai sesuatu,
// cap = satu kanji khas untuk tombolnya, besar = jurus agung (tulisan memenuhi layar dan waktu melambat), jeda = detik sebelum bisa dipakai lagi, dasar dan desis = nada tenaga di tangan
export const JURUS = [
  { id: 'api', cap: '蓮', nama: 'Guren no Shita', arti: 'Lidah Bara', kanji: '紅蓮の舌', hira: 'ぐれんのした', satu: 'ular', rantai: ['ular', 'macan'], warna: '#ff8a3a', dasar: 62, desis: 0.9, jeda: 1.5, bunyi: ['ゴオオ', 'ボッ'],
    isi: 'Api menyembur dari telapakmu dan mengikuti arah tangan. Sapukan ke beberapa bangunan sekaligus.' },
  { id: 'angin', cap: '鎌', nama: 'Reppūgama', arti: 'Sabit Angin', kanji: '烈風鎌', hira: 'れっぷうがま', satu: 'ayam', rantai: ['ayam', 'kuda'], warna: '#5fd8b4', dasar: 120, desis: 0.8, jeda: 1.5, bunyi: ['ズバッ', 'ヒュン'],
    isi: 'Bilah angin selebar halaman. Bangunan terpotong dan bagian atasnya meluncur jatuh.' },
  { id: 'tanah', cap: '拳', nama: 'Daichi no Kobushi', arti: 'Tinju Bumi', kanji: '大地の拳', hira: 'だいちのこぶし', satu: 'anjing', rantai: ['sapi', 'anjing'], warna: '#d99a58', dasar: 40, desis: 0.3, jeda: 2, bunyi: ['ドゴォ', 'ズン'],
    isi: 'Batu runcing menjalar, lalu tinju raksasa menghantam dari bawah tanah.' },
  { id: 'bayangan', cap: '影', nama: 'Sōeijin', arti: 'Kembar Bayangan', kanji: '双影陣', hira: 'そうえいじん', satu: 'tikus', rantai: ['kambing', 'tikus'], warna: '#a48cf0', dasar: 74, desis: 0.4, jeda: 12, bunyi: ['ボフン'],
    isi: 'Kembaranmu muncul selama 14 detik, ikut terbang, dan menirukan jurus kecilmu ke bangunan lain.' },
  { id: 'cakar', cap: '爪', nama: 'Raisō', arti: 'Cakar Guntur', kanji: '雷爪', hira: 'らいそう', satu: 'monyet', rantai: ['monyet', 'macan'], warna: '#ffe23a', dasar: 150, desis: 1, jeda: 2.5, bunyi: ['バリバリ', 'ザシュッ'],
    isi: 'Tiga cakar petir tumbuh dari jarimu. Kamu melesat menembus sasaran, lalu berbalik melihatnya runtuh.' },
  { id: 'gasing', cap: '風', nama: 'Kazagoma', arti: 'Gasing Angin', kanji: '風独楽', hira: 'かざごま', satu: 'kuda', rantai: ['kuda', 'kambing'], warna: '#58d58a', dasar: 210, desis: 0.9, jeda: 5, bunyi: ['ギュルル', 'ガガガ'],
    isi: 'Gasing raksasa berputar dari telapakmu, mengebor satu bangunan, lalu melompat ke bangunan berikutnya.' },
  { id: 'naga', cap: '龍', nama: 'Tōryūmon', arti: 'Koi Menjadi Naga', kanji: '登龍門', hira: 'とうりゅうもん', satu: 'naga', rantai: ['tikus', 'ular', 'naga'], warna: '#4db4ee', dasar: 54, desis: 0.7, jeda: 7, besar: true, bunyi: ['ザバァ', 'ドドド'],
    isi: 'Koi air raksasa melompati gerbang cahaya, berubah menjadi naga, lalu menukik ke sasaran dan pecah menjadi ombak.' },
  { id: 'macan', cap: '獣', nama: 'Raijū', arti: 'Macan Guntur', kanji: '雷獣', hira: 'らいじゅう', satu: 'sapi', rantai: ['sapi', 'naga', 'macan'], warna: '#ffb02e', dasar: 96, desis: 1, jeda: 8, besar: true, bunyi: ['ゴロゴロ', 'ドガァン'],
    isi: 'Langit menggelap. Macan petir berlari turun dari awan, menerkam sasaran, dan petirnya merambat ke sekeliling.' },
  { id: 'beringin', cap: '樹', nama: 'Senkon Yōju', arti: 'Beringin Seribu Akar', kanji: '千根榕樹', hira: 'せんこんようじゅ', satu: 'kambing', rantai: ['ular', 'kambing', 'babi'], warna: '#8fcf5a', dasar: 48, desis: 0.4, jeda: 10, besar: true, bunyi: ['メキメキ', 'ズズズ'],
    isi: 'Beringin raksasa berwajah penjaga candi tumbuh dalam sekejap. Ratusan tangan akar menghujani kota, lalu satu telapak raksasa menutupnya.' },
  { id: 'purnama', cap: '月', nama: 'Mangetsu Otoshi', arti: 'Purnama Runtuh', kanji: '満月落とし', hira: 'まんげつおとし', satu: 'kelinci', rantai: ['kelinci', 'babi', 'naga', 'kambing'], warna: '#efe0a8', dasar: 36, desis: 0.3, jeda: 16, besar: true, bunyi: ['ゴゴゴ', 'ズドォォン'],
    isi: 'Bulan sabit menyedot kota ke langit. Begitu puingnya menggenapkan purnama, bulan itu jatuh.' },
  { id: 'genta', cap: '鐘', nama: 'Daibonshō', arti: 'Genta Agung', kanji: '大梵鐘', hira: 'だいぼんしょう', satu: 'babi', rantai: ['babi', 'ayam', 'kambing'], warna: '#d8a640', dasar: 66, desis: 0.2, jeda: 8, besar: true, bunyi: ['ゴォォン'],
    isi: 'Genta kuil raksasa mengurungmu lalu dipukul sekali. Semua yang ada di sekelilingmu terlempar. Dari udara, dentangnya turun dan meratakan kota.' },
  { id: 'singa', cap: '獅', nama: 'Benijishi', arti: 'Raksasa Singa Merah', kanji: '紅獅子', hira: 'べにじし', satu: 'macan', rantai: ['macan', 'kuda', 'anjing', 'ayam'], warna: '#f0442c', dasar: 44, desis: 0.8, jeda: 24, besar: true, bunyi: ['グオオオ', 'ザンッ'],
    isi: 'Roh singa panggung kabuki setinggi menara mengangkatmu ke dadanya selama 20 detik, dan langit menjadi malam. Pedangnya mengikuti tangan kananmu, dan setiap serangan keempat surainya berputar menjadi cincin api.' },
];
export const URUT = Object.fromEntries(JURUS.map((j, i) => [j.id, i])), JURUS_ID = Object.fromEntries(JURUS.map(j => [j.id, j]));
export const TOMBOL = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '='], KODE = ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit6', 'Digit7', 'Digit8', 'Digit9', 'Digit0', 'Minus', 'Equal'];

// cara 'satu': satu segel untuk satu jurus. cara 'rangkai': dua sampai empat segel berurutan
export function aturCara(cara) { for (const j of JURUS) j.urut = cara === 'rangkai' ? j.rantai : [j.satu]; }
// di kedua cara, rangkaian tidak boleh menjadi awalan rangkaian lain; diperiksa sekali saat berkas dimuat supaya salah ketik langsung ketahuan
for (const c of ['rangkai', 'satu']) { aturCara(c); for (const a of JURUS) for (const b of JURUS) if (a !== b && a.urut.every((s, i) => b.urut[i] === s)) throw new Error(`Rangkaian ${a.id} adalah awalan ${b.id}`); }

// jurus yang punya rekaman seruan di suara/seru/<id>.mp3. Yang lain diucapkan suara Jepang dari browser; tambahkan id-nya di sini kalau rekamannya sudah ada
export const REKAMAN = ['api', 'angin', 'tanah', 'bayangan'];
