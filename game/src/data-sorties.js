// Twelve named mail sorties across the archipelago. Every leg carries a
// distance, a strip, a weather front, a mail window and a divert field, so
// the fuel-versus-front decision is priced differently on each one.

export const SORTIES = [
  {
    id: 's01', name: 'Senja di Sawah Terasering', from: 'Strip Kaliurang', to: 'Strip Terasering Tawang',
    distanceNm: 74, headingDeg: 128, stripM: 520, stripSurface: 'rumput basah', elevationFt: 2400,
    front: 'hujan-tropis', mailSacks: 6, windowMin: 58, divert: 'Lapangan Sleman', divertNm: 19,
    terrain: 'terasering', bonus: 900, radio: 'Tawang Tower', story: 'Surat tanah 40 keluarga menunggu stempel sebelum magrib.',
  },
  {
    id: 's02', name: 'Pos Lereng Merapi', from: 'Strip Terasering Tawang', to: 'Pos Lereng Selo',
    distanceNm: 61, headingDeg: 342, stripM: 460, stripSurface: 'abu vulkanik', elevationFt: 5100,
    front: 'angin-gunung', mailSacks: 5, windowMin: 52, divert: 'Strip Kaliurang', divertNm: 22,
    terrain: 'vulkanik', bonus: 1050, radio: 'Selo Relay', story: 'Obat dan peta evakuasi naik sebelum angin lereng bangun.',
  },
  {
    id: 's03', name: 'Kabut Fajar Dieng', from: 'Pos Lereng Selo', to: 'Strip Dieng Plateau',
    distanceNm: 88, headingDeg: 268, stripM: 580, stripSurface: 'rumput embun', elevationFt: 6900,
    front: 'kabut-fajar', mailSacks: 7, windowMin: 66, divert: 'Lapangan Wonosobo', divertNm: 26,
    terrain: 'dataran-tinggi', bonus: 1200, radio: 'Dieng Info', story: 'Bibit kentang dan surat beasiswa turun bersama kabut.',
  },
  {
    id: 's04', name: 'Pesisir Selatan Berangin', from: 'Strip Dieng Plateau', to: 'Strip Pesisir Parang',
    distanceNm: 96, headingDeg: 196, stripM: 640, stripSurface: 'pasir padat', elevationFt: 60,
    front: 'angin-gunung', mailSacks: 8, windowMin: 70, divert: 'Teluk Tenang (air)', divertNm: 14,
    terrain: 'pesisir', bonus: 1150, radio: 'Parang Beach', story: 'Hasil tangkapan menunggu kapal; posnya tidak boleh telat.',
  },
  {
    id: 's05', name: 'Sungai Bengawan Sore', from: 'Strip Pesisir Parang', to: 'Strip Bengawan Hulu',
    distanceNm: 82, headingDeg: 84, stripM: 500, stripSurface: 'tanah liat', elevationFt: 900,
    front: 'hujan-tropis', mailSacks: 6, windowMin: 60, divert: 'Lapangan Ngawi', divertNm: 18,
    terrain: 'sungai', bonus: 1000, radio: 'Bengawan Radio', story: 'Dokumen bendungan harus tiba sebelum pintu air dibuka.',
  },
  {
    id: 's06', name: 'Celah Bromo Berdebu', from: 'Strip Bengawan Hulu', to: 'Pos Celah Bromo',
    distanceNm: 104, headingDeg: 112, stripM: 470, stripSurface: 'debu vulkanik', elevationFt: 7600,
    front: 'angin-gunung', mailSacks: 5, windowMin: 74, divert: 'Strip Tengger Bawah', divertNm: 31,
    terrain: 'vulkanik', bonus: 1500, radio: 'Bromo Watch', story: 'Radio pos gunung mati; karungmu adalah kabar satu-satunya.',
  },
  {
    id: 's07', name: 'Danau Pagi Toba Kecil', from: 'Pos Celah Bromo', to: 'Strip Danau Biru',
    distanceNm: 79, headingDeg: 24, stripM: 560, stripSurface: 'rumput danau', elevationFt: 3100,
    front: 'kabut-fajar', mailSacks: 7, windowMin: 62, divert: 'Dermaga Danau (air)', divertNm: 11,
    terrain: 'danau', bonus: 1100, radio: 'Danau Biru', story: 'Ikan segar dan surat nelayan berangkat sebelum pasar bubar.',
  },
  {
    id: 's08', name: 'Hutan Hujan Khatulistiwa', from: 'Strip Danau Biru', to: 'Pos Hutan Kapuas',
    distanceNm: 118, headingDeg: 318, stripM: 530, stripSurface: 'lumpur tipis', elevationFt: 450,
    front: 'hujan-tropis', mailSacks: 9, windowMin: 84, divert: 'Lapangan Sintang', divertNm: 34,
    terrain: 'hutan', bonus: 1600, radio: 'Kapuas Relay', story: 'Vaksin rantai dingin: setiap menit di front adalah taruhan.',
  },
  {
    id: 's09', name: 'Angin Pass Puncak Jaya Kecil', from: 'Pos Hutan Kapuas', to: 'Strip Pass Wamena Kecil',
    distanceNm: 92, headingDeg: 66, stripM: 440, stripSurface: 'kerikil gunung', elevationFt: 9200,
    front: 'angin-gunung', mailSacks: 6, windowMin: 68, divert: 'Strip Lembah Bawah', divertNm: 28,
    terrain: 'pegunungan', bonus: 1750, radio: 'Pass Control', story: 'Pass menutup jam enam; pos obat tidak mengenal kata besok.',
  },
  {
    id: 's10', name: 'Senja Selat Sunda', from: 'Strip Pass Wamena Kecil', to: 'Strip Selat Senja',
    distanceNm: 108, headingDeg: 244, stripM: 610, stripSurface: 'aspal retak', elevationFt: 120,
    front: 'hujan-tropis', mailSacks: 10, windowMin: 78, divert: 'Pelabuhan Kecil (air)', divertNm: 16,
    terrain: 'pesisir', bonus: 1450, radio: 'Selat Traffic', story: 'Feri terakhir membawa lanjutan posmu ke seberang selat.',
  },
  {
    id: 's11', name: 'Kabut Kopi Gayo', from: 'Strip Selat Senja', to: 'Strip Kebun Gayo',
    distanceNm: 86, headingDeg: 352, stripM: 490, stripSurface: 'rumput kopi', elevationFt: 4200,
    front: 'kabut-fajar', mailSacks: 8, windowMin: 64, divert: 'Lapangan Takengon', divertNm: 21,
    terrain: 'kebun', bonus: 1300, radio: 'Gayo Tower', story: 'Kontrak kopi ekspor ditandatangani dari karung yang kau bawa.',
  },
  {
    id: 's12', name: 'Runway Terakhir Musim', from: 'Strip Kebun Gayo', to: 'Strip Senja Raya',
    distanceNm: 124, headingDeg: 148, stripM: 700, stripSurface: 'rumput kering', elevationFt: 1800,
    front: 'hujan-tropis', mailSacks: 12, windowMin: 90, divert: 'Lapangan Kota Senja', divertNm: 24,
    terrain: 'terasering', bonus: 2200, radio: 'Senja Raya Tower', story: 'Dua belas karung, satu musim, satu matahari terbenam terakhir.',
  },
];

export function sortieByIndex(index) {
  return SORTIES[Math.max(0, Math.min(SORTIES.length - 1, index))];
}

export function seasonTotals() {
  return {
    sorties: SORTIES.length,
    distanceNm: SORTIES.reduce((sum, s) => sum + s.distanceNm, 0),
    mailSacks: SORTIES.reduce((sum, s) => sum + s.mailSacks, 0),
    bonus: SORTIES.reduce((sum, s) => sum + s.bonus, 0),
  };
}
