// Three named weather fronts. Each front is a moving wall with a clock:
// cross it for the on-time mail bonus, or divert and lose the window.
// The numbers here feed the DECISION panel directly.

export const WEATHER_FRONTS = [
  {
    id: 'hujan-tropis',
    name: 'FRONT HUJAN TROPIS',
    short: 'HUJAN TROPIS',
    color: '#5b7fa6',
    wallColor: 'rgba(70,95,135,0.55)',
    headwindKt: 18,
    turbulence: 0.75,
    visibilityKm: 2.4,
    rainRate: 0.9,
    icingRisk: 0.08,
    downdraughtFpm: 420,
    closingKnots: 14,
    crossFuelExtraGal: 4.6,
    crossDamageRisk: 0.16,
    description: 'Dinding hujan setinggi awan; mesin minum lebih, sayap diguncang.',
    radioWarning: 'Front hujan menutup strip dalam hitungan menit.',
  },
  {
    id: 'angin-gunung',
    name: 'FRONT ANGIN GUNUNG',
    short: 'ANGIN GUNUNG',
    color: '#c98a4b',
    wallColor: 'rgba(160,110,60,0.4)',
    headwindKt: 24,
    turbulence: 1.0,
    visibilityKm: 9.5,
    rainRate: 0.05,
    icingRisk: 0.22,
    downdraughtFpm: 780,
    closingKnots: 11,
    crossFuelExtraGal: 5.8,
    crossDamageRisk: 0.24,
    description: 'Rotor di lee gunung: downdraught 780 fpm dan crosswind brutal.',
    radioWarning: 'Rotor gunung aktif, downdraught di final approach.',
  },
  {
    id: 'kabut-fajar',
    name: 'FRONT KABUT FAJAR',
    short: 'KABUT FAJAR',
    color: '#a8b8cc',
    wallColor: 'rgba(190,205,225,0.5)',
    headwindKt: 7,
    turbulence: 0.3,
    visibilityKm: 0.8,
    rainRate: 0.15,
    icingRisk: 0.3,
    downdraughtFpm: 180,
    closingKnots: 8,
    crossFuelExtraGal: 2.9,
    crossDamageRisk: 0.1,
    description: 'Kabut menelan strip; ring panduan jadi satu-satunya mata.',
    radioWarning: 'Visibilitas di bawah satu kilometer dan turun.',
  },
];

export function frontById(id) {
  return WEATHER_FRONTS.find((front) => front.id === id) ?? WEATHER_FRONTS[0];
}

export function frontClockSeconds(front, distanceToFrontNm) {
  const hours = Math.max(0, distanceToFrontNm) / Math.max(4, front.closingKnots);
  return hours * 3600;
}

export function crosswindComponent(windKt, windFromDeg, runwayHeadingDeg) {
  const angle = ((windFromDeg - runwayHeadingDeg) * Math.PI) / 180;
  return {
    crosswindKt: Math.abs(windKt * Math.sin(angle)),
    headwindKt: windKt * Math.cos(angle),
    side: Math.sin(angle) >= 0 ? 'KANAN' : 'KIRI',
  };
}
