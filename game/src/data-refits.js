// Twenty-four garage refits in four families. Refits are bought with
// season points between sorties and each one moves a number the DECISION
// panel prices: fuel, speed, damage, landing or information.

export const REFIT_FAMILIES = [
  { id: 'mesin', name: 'MESIN & BALING', color: '#ffb454' },
  { id: 'sayap', name: 'SAYAP & BADAN', color: '#7fe7ff' },
  { id: 'roda', name: 'RODA & STRIP', color: '#8dff9a' },
  { id: 'kokpit', name: 'KOKPIT & RADIO', color: '#ff9ad5' },
];

export const REFITS = [
  { id: 'r01', family: 'mesin', name: 'Turbocharger Senja', cost: 420, effect: 'Climb +18%', stat: 'climb', amount: 0.18, note: 'Lolos downdraught lebih cepat' },
  { id: 'r02', family: 'mesin', name: 'Baling 3-Bilah Kayu', cost: 360, effect: 'Cruise +6 kt', stat: 'cruise', amount: 6, note: 'Menyusul jendela pos' },
  { id: 'r03', family: 'mesin', name: 'Injeksi Bahan Bakar', cost: 390, effect: 'Burn −12%', stat: 'burn', amount: -0.12, note: 'Bingo fuel lebih jauh' },
  { id: 'r04', family: 'mesin', name: 'Tangki Sayap +8 gal', cost: 450, effect: 'Fuel +8 gal', stat: 'fuel', amount: 8, note: 'Divert tanpa panik' },
  { id: 'r05', family: 'mesin', name: 'Filter Abu', cost: 280, effect: 'Engine dmg −40%', stat: 'engineDamage', amount: -0.4, note: 'Strip abu aman' },
  { id: 'r06', family: 'mesin', name: 'Knalpot Peredam', cost: 240, effect: 'Skor halus +5%', stat: 'score', amount: 0.05, note: 'Desa di bawah strip senang' },
  { id: 'r07', family: 'sayap', name: 'Winglet Terasering', cost: 380, effect: 'Stall −4 kt', stat: 'stall', amount: -4, note: 'Final approach lebih pelan' },
  { id: 'r08', family: 'sayap', name: 'Flap Fowler Lebar', cost: 410, effect: 'Strip need −70 m', stat: 'strip', amount: -70, note: 'Strip 440 m jadi masuk akal' },
  { id: 'r09', family: 'sayap', name: 'Kulit Sayap Anti-Es', cost: 330, effect: 'Icing −60%', stat: 'icing', amount: -0.6, note: 'Kabut fajar tidak menggigit' },
  { id: 'r10', family: 'sayap', name: 'Spar Karbon Ringan', cost: 520, effect: 'Cargo +40 kg', stat: 'cargo', amount: 40, note: 'Dua karung ekstra' },
  { id: 'r11', family: 'sayap', name: 'Lampu Strobo', cost: 210, effect: 'Vis +0,6 km', stat: 'visibility', amount: 0.6, note: 'Dilihat menara lebih awal' },
  { id: 'r12', family: 'sayap', name: 'Spoiler Udara', cost: 350, effect: 'Go-around +12%', stat: 'goAround', amount: 0.12, note: 'Batal mendarat tetap bermartabat' },
  { id: 'r13', family: 'roda', name: 'Ban Tundra Besar', cost: 370, effect: 'Roughness +0,12', stat: 'roughness', amount: 0.12, note: 'Lumpur dan kerikil dimaafkan' },
  { id: 'r14', family: 'roda', name: 'Suspensi Oleo', cost: 340, effect: 'Gear dmg −45%', stat: 'gearDamage', amount: -0.45, note: 'Pendaratan keras tidak fatal' },
  { id: 'r15', family: 'roda', name: 'Rem Cakram Ganda', cost: 300, effect: 'Rollout −18%', stat: 'rollout', amount: -0.18, note: 'Berhenti sebelum sawah' },
  { id: 'r16', family: 'roda', name: 'Ski Air Pesisir', cost: 460, effect: 'Divert air terbuka', stat: 'waterDivert', amount: 1, note: 'Teluk jadi lapangan cadangan' },
  { id: 'r17', family: 'roda', name: 'Pelindung Baling', cost: 260, effect: 'Prop dmg −50%', stat: 'propDamage', amount: -0.5, note: 'Kerikil pass tidak menakutkan' },
  { id: 'r18', family: 'roda', name: 'Kait Karung', cost: 230, effect: 'Turnaround −8 mnt', stat: 'turnaround', amount: -8, note: 'Sortie berikutnya lebih awal' },
  { id: 'r19', family: 'kokpit', name: 'Radar Cuaca Mini', cost: 540, effect: 'Front clock +25%', stat: 'frontClock', amount: 0.25, note: 'Melihat dinding sebelum ia melihatmu' },
  { id: 'r20', family: 'kokpit', name: 'GPS Ring Panduan', cost: 430, effect: 'Ring bonus +15%', stat: 'ringBonus', amount: 0.15, note: 'Gerbang udara membayar lebih' },
  { id: 'r21', family: 'kokpit', name: 'Radio Jauh', cost: 290, effect: 'Divert info +1', stat: 'divertInfo', amount: 1, note: 'Menara membisikkan jalan pulang' },
  { id: 'r22', family: 'kokpit', name: 'Recorder Pro', cost: 320, effect: 'Ledger skor +8%', stat: 'ledger', amount: 0.08, note: 'Setiap keputusan tercatat rapi' },
  { id: 'r23', family: 'kokpit', name: 'Autopilot', cost: 480, effect: 'Turbulence −35%', stat: 'turbulence', amount: -0.35, note: 'Tangan bebas membaca peta' },
  { id: 'r24', family: 'kokpit', name: 'Kursi Harness', cost: 250, effect: 'Damage pilot −50%', stat: 'pilotDamage', amount: -0.5, note: 'Guncangan tidak mengakhiri musim' },
];

export function refitById(id) {
  return REFITS.find((refit) => refit.id === id) ?? REFITS[0];
}

export function refitsByFamily(familyId) {
  return REFITS.filter((refit) => refit.family === familyId);
}

export function totalRefitCost() {
  return REFITS.reduce((sum, refit) => sum + refit.cost, 0);
}
