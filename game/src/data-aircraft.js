// The four mail planes of SENJA RUNWAY. Each airframe trades speed, fuel,
// cargo and rough-strip manners differently, so the garage choice is a
// real decision before every season leg, not a paint job.

export const AIRCRAFT = [
  {
    id: 'kancil',
    name: 'KANCIL K-7',
    role: 'Kurir strip rumput',
    registration: 'PK-SNJ',
    paint: { body: '#f2e3c2', accent: '#c94f2e', wing: '#e8d3a8', tail: '#c94f2e' },
    cruiseKnots: 96,
    maxKnots: 128,
    stallKnots: 42,
    climbFpm: 720,
    fuelGallons: 38,
    burnPerHour: 8.4,
    cargoKg: 180,
    mailSacks: 6,
    crosswindLimitKt: 14,
    stripNeedM: 420,
    roughness: 0.92,
    engineHp: 180,
    priceNote: 'Strip pendek, boros di tanjakan',
    character: 'Ringan dan sabar di rumput basah; kalah cepat melawan front.',
    strengths: ['Strip 420 m', 'Stall 42 kt', 'Cargo 180 kg'],
    weaknesses: ['Cruise 96 kt', 'Tangki 38 gal'],
    unlockRank: 0,
  },
  {
    id: 'elang',
    name: 'ELANG E-12',
    role: 'Penembus front cuaca',
    registration: 'PK-ELG',
    paint: { body: '#dcebf2', accent: '#16697a', wing: '#b9d6e2', tail: '#16697a' },
    cruiseKnots: 124,
    maxKnots: 158,
    stallKnots: 55,
    climbFpm: 980,
    fuelGallons: 52,
    burnPerHour: 11.6,
    cargoKg: 240,
    mailSacks: 8,
    crosswindLimitKt: 19,
    stripNeedM: 610,
    roughness: 0.74,
    engineHp: 260,
    priceNote: 'Cepat, haus bahan bakar',
    character: 'Menyusul jendela pos sebelum front menutup; mendaratnya galak.',
    strengths: ['Cruise 124 kt', 'Climb 980 fpm', 'X-wind 19 kt'],
    weaknesses: ['Strip 610 m', 'Burn 11,6 gal/j'],
    unlockRank: 1,
  },
  {
    id: 'kerbau',
    name: 'KERBAU KB-3',
    role: 'Pengangkut pos berat',
    registration: 'PK-KRB',
    paint: { body: '#e6d7b8', accent: '#5c7a3a', wing: '#cdbb90', tail: '#5c7a3a' },
    cruiseKnots: 88,
    maxKnots: 112,
    stallKnots: 48,
    climbFpm: 560,
    fuelGallons: 64,
    burnPerHour: 10.2,
    cargoKg: 420,
    mailSacks: 14,
    crosswindLimitKt: 16,
    stripNeedM: 540,
    roughness: 0.85,
    engineHp: 230,
    priceNote: 'Muatan raja, lambat di angin gunung',
    character: 'Empat belas karung sekali jalan; downdraught memakannya hidup-hidup.',
    strengths: ['Cargo 420 kg', 'Tangki 64 gal', '14 karung'],
    weaknesses: ['Cruise 88 kt', 'Climb 560 fpm'],
    unlockRank: 2,
  },
  {
    id: 'camar',
    name: 'CAMAR C-9',
    role: 'Kurir pesisir amfibi',
    registration: 'PK-CMR',
    paint: { body: '#f4f0e4', accent: '#e07a2f', wing: '#e9dfc8', tail: '#e07a2f' },
    cruiseKnots: 108,
    maxKnots: 140,
    stallKnots: 50,
    climbFpm: 840,
    fuelGallons: 46,
    burnPerHour: 9.7,
    cargoKg: 210,
    mailSacks: 7,
    crosswindLimitKt: 22,
    stripNeedM: 480,
    roughness: 0.8,
    engineHp: 215,
    priceNote: 'Divert ke air selalu terbuka',
    character: 'Lambung perahu membuka divert pesisir yang tertutup bagi yang lain.',
    strengths: ['X-wind 22 kt', 'Divert air', 'Cruise 108 kt'],
    weaknesses: ['Cargo 210 kg', 'Drag lambung'],
    unlockRank: 3,
  },
];

export function aircraftById(id) {
  return AIRCRAFT.find((plane) => plane.id === id) ?? AIRCRAFT[0];
}

export function aircraftRangeNm(plane, reserveGallons = 6) {
  const usable = Math.max(0, plane.fuelGallons - reserveGallons);
  return Math.round((usable / plane.burnPerHour) * plane.cruiseKnots);
}

export function aircraftEnduranceHours(plane) {
  return plane.fuelGallons / plane.burnPerHour;
}

export function bingoFuelGallons(plane, distanceNm, headwindKt = 0) {
  const groundSpeed = Math.max(40, plane.cruiseKnots - headwindKt);
  const hours = distanceNm / groundSpeed;
  return hours * plane.burnPerHour + 6;
}
