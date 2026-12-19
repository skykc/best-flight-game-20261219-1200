// Career ladder, radio voices and season-log flavour. Rank gates the
// stronger aircraft, so every delivered sack visibly moves the season.

export const CAREER_RANKS = [
  { level: 0, title: 'Kurir Cadet', sacksNeeded: 0, scoreNeeded: 0, perk: 'KANCIL K-7 tersedia' },
  { level: 1, title: 'Pilot Pos Muda', sacksNeeded: 14, scoreNeeded: 2600, perk: 'ELANG E-12 terbuka' },
  { level: 2, title: 'Kapten Strip Rumput', sacksNeeded: 34, scoreNeeded: 6400, perk: 'KERBAU KB-3 terbuka' },
  { level: 3, title: 'Master Front Cuaca', sacksNeeded: 58, scoreNeeded: 11200, perk: 'CAMAR C-9 terbuka' },
  { level: 4, title: 'Legenda Senja Runway', sacksNeeded: 86, scoreNeeded: 16800, perk: 'Musim emas +25% bonus' },
];

export function rankForProgress(sacksDelivered, score) {
  let current = CAREER_RANKS[0];
  for (const rank of CAREER_RANKS) {
    if (sacksDelivered >= rank.sacksNeeded && score >= rank.scoreNeeded) current = rank;
  }
  return current;
}

export function nextRank(sacksDelivered, score) {
  const current = rankForProgress(sacksDelivered, score);
  return CAREER_RANKS[current.level + 1] ?? null;
}

export const RADIO_VOICES = [
  { callsign: 'Tawang Tower', voice: 'Bu Ratna', style: 'tenang, selalu menyebut angka dua kali' },
  { callsign: 'Selo Relay', voice: 'Pak Darto', style: 'singkat, angin dulu baru salam' },
  { callsign: 'Dieng Info', voice: 'Mbak Sari', style: 'membaca kabut seperti membaca puisi' },
  { callsign: 'Parang Beach', voice: 'Kapten Yos', style: 'nelayan yang hafal setiap awan' },
  { callsign: 'Senja Raya Tower', voice: 'Bu Laksmi', style: 'penutup musim, tidak pernah panik' },
];

export const RADIO_LINES = {
  bingo: 'Bingo fuel mendekat: tembus front atau divert.',
  frontNear: 'Dinding front terlihat dari menara. Jamnya berjalan, Kapten.',
  ringAhead: 'Ring panduan di depanmu, jaga ketinggian gerbang.',
  crosswind: 'Crosswind naik: siapkan go-around.',
  delivered: 'Karung diterima. Desa berterima kasih, musim berlanjut.',
  diverted: 'Divert diterima. Pos terlambat, pesawat pulang utuh.',
  goAround: 'Go-around dicatat bersih. Putaran kedua, napas dulu.',
  damage: 'Ada bunyi tidak enak dari badan pesawat. Periksa panel damage.',
};

export const SEASON_LOG_SEED = [
  { sortie: 'S01', result: 'TERKIRIM', score: 1840, note: 'Tembus hujan, bonus tepat waktu' },
  { sortie: 'S02', result: 'TERKIRIM', score: 2015, note: 'Go-around sekali, mendarat bersih' },
  { sortie: 'S03', result: 'DIVERT', score: 640, note: 'Kabut menang, pesawat utuh' },
  { sortie: 'S04', result: 'TERKIRIM', score: 2260, note: 'Crosswind 16 kt ditaklukkan' },
  { sortie: 'S05', result: 'TERKIRIM', score: 1935, note: 'Ring 5/6, fuel sisa 7,1 gal' },
  { sortie: 'S06', result: 'BERLANGSUNG', score: 0, note: 'Celah Bromo menunggu keputusan' },
];

export const DAMAGE_SURFACES = [
  { id: 'wingL', name: 'Sayap kiri' },
  { id: 'wingR', name: 'Sayap kanan' },
  { id: 'engine', name: 'Mesin' },
  { id: 'gear', name: 'Roda' },
  { id: 'tail', name: 'Ekor' },
  { id: 'prop', name: 'Baling' },
];
