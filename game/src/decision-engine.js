// Decision engine: prices the two costly choices on every frame.
// Cross the front for the mail window, or divert and keep the aircraft.
// Go around for another circuit, or commit to the grass strip.

import { clamp, fmtClock } from './render-common.js';
import { frontClockSeconds, crosswindComponent } from './data-weather-fronts.js';

export function priceFrontDecision(state) {
  const { flight, stats, sortie, front, plane } = state;
  const headwind = front.headwindKt;
  const groundSpeed = Math.max(42, stats.cruiseKnots - headwind * 0.7);
  const crossMinutes = (flight.distanceToGoNm / groundSpeed) * 60;
  const crossFuel = (crossMinutes / 60) * stats.burnPerHour * 1.32 + front.crossFuelExtraGal * 0.35;
  const fuelAfterCross = flight.fuelGal - crossFuel;
  const windowLeftMin = state.mailWindowMin - crossMinutes;
  const damageRisk = clamp(front.crossDamageRisk * (1.25 - stats.roughness * 0.4), 0.03, 0.45);
  const onTimeBonus = windowLeftMin >= 0 ? sortie.bonus : Math.round(sortie.bonus * 0.35);

  const divertGroundSpeed = Math.max(46, stats.cruiseKnots - 6);
  const divertMinutes = (sortie.divertNm / divertGroundSpeed) * 60 + 7;
  const divertFuel = (divertMinutes / 60) * stats.burnPerHour;
  const fuelAfterDivert = flight.fuelGal - divertFuel;

  return {
    kind: 'front',
    title: 'DECISION — FUEL vs BADAI',
    clockSeconds: Math.min(state.mailWindowMin * 60, frontClockSeconds(front, Math.max(2, flight.distanceToGoNm * 0.32)) * stats.frontClockMultiplier),
    bingoGal: crossFuel + 6,
    options: [
      {
        key: '1',
        id: 'cross',
        title: 'TEMBUS FRONT',
        subtitle: `ke ${sortie.to}`,
        lines: [
          `Jarak ${flight.distanceToGoNm.toFixed(0)} nm · ${Math.round(crossMinutes)} mnt melawan angin ${headwind} kt`,
          `Fuel tiba ${fuelAfterCross.toFixed(1)} gal (cadangan ${Math.max(0, fuelAfterCross - 6).toFixed(1)})`,
          `Bonus tepat waktu +${onTimeBonus} · jendela sisa ${Math.max(0, Math.round(windowLeftMin))} mnt`,
          `Risiko damage ${Math.round(damageRisk * 100)}% · turbulence ${front.turbulence.toFixed(2)}`,
        ],
        verdict: fuelAfterCross >= 6 ? 'LAYAK — cadangan aman' : fuelAfterCross >= 2 ? 'MEPET — di bawah bingo' : 'BAHAYA — fuel tidak cukup',
        tone: fuelAfterCross >= 6 ? 'green' : fuelAfterCross >= 2 ? 'amber' : 'red',
        scoreDelta: onTimeBonus,
      },
      {
        key: '2',
        id: 'divert',
        title: 'DIVERT CADANGAN',
        subtitle: `ke ${sortie.divert}`,
        lines: [
          `Jarak ${sortie.divertNm} nm · ${Math.round(divertMinutes)} mnt, udara tenang`,
          `Fuel tiba ${fuelAfterDivert.toFixed(1)} gal (cadangan ${Math.max(0, fuelAfterDivert - 6).toFixed(1)})`,
          `Pos terlambat −${Math.round(sortie.bonus * 0.65)} · sortie berikut mundur 1 jam`,
          `Risiko damage 3% · ${plane.name} utuh untuk besok`,
        ],
        verdict: 'AMAN — musim selamat, bonus hilang',
        tone: 'cyan',
        scoreDelta: -Math.round(sortie.bonus * 0.65),
      },
    ],
  };
}

export function priceApproachDecision(state) {
  const { flight, stats, sortie, front } = state;
  const wind = crosswindComponent(flight.windKt, flight.windFromDeg, sortie.headingDeg);
  const overLimit = wind.crosswindKt - stats.crosswindLimitKt;
  const goAroundFuel = 3.4 + front.downdraughtFpm / 420;
  const commitRisk = clamp(
    0.1 + Math.max(0, overLimit) * 0.045 + Math.max(0, 520 - sortie.stripM) / 1400
      + Math.abs(flight.verticalSpeedFpm) / 5200,
    0.04, 0.72,
  );
  return {
    kind: 'approach',
    title: 'DECISION — GO-AROUND?',
    clockSeconds: Math.max(24, (flight.altitudeFt - sortie.elevationFt) / 9),
    bingoGal: goAroundFuel + 4,
    wind,
    options: [
      {
        key: '1',
        id: 'goaround',
        title: 'GO-AROUND',
        subtitle: 'putaran kedua, napas ulang',
        lines: [
          `Biaya fuel ${goAroundFuel.toFixed(1)} gal · sirkuit 6 mnt`,
          `Crosswind ${wind.crosswindKt.toFixed(0)} kt dari ${wind.side} (limit ${stats.crosswindLimitKt} kt)`,
          `Downdraught ${front.downdraughtFpm} fpm di lee bukit`,
          `Skor disiplin +180 · jendela pos −6 mnt`,
        ],
        verdict: overLimit > 0 ? 'DISARANKAN — crosswind di atas limit' : 'AMAN — bayar fuel, beli ketenangan',
        tone: overLimit > 0 ? 'green' : 'amber',
        scoreDelta: 180,
      },
      {
        key: '2',
        id: 'commit',
        title: 'KOMIT MENDARAT',
        subtitle: `${sortie.stripSurface} ${sortie.stripM} m`,
        lines: [
          `Strip perlu ${stats.stripNeedM} m · margin ${sortie.stripM - stats.stripNeedM} m`,
          `Sink ${Math.abs(Math.round(flight.verticalSpeedFpm))} fpm · speed ${Math.round(flight.airspeedKt)} kt`,
          `Risiko damage roda ${Math.round(commitRisk * 100)}% bila sink tidak diredam`,
          `Bonus pos +${sortie.bonus} bila berhenti sebelum ujung strip`,
        ],
        verdict: commitRisk < 0.22 ? 'LAYAK — margin cukup' : commitRisk < 0.4 ? 'MEPET — satu flare menentukan' : 'BAHAYA — strip terlalu pendek',
        tone: commitRisk < 0.22 ? 'green' : commitRisk < 0.4 ? 'amber' : 'red',
        scoreDelta: sortie.bonus,
      },
    ],
  };
}

export function priceGarageDecision(state) {
  const owned = state.ownedRefits.length;
  const next = state.refitCatalog.find((refit) => !state.ownedRefits.includes(refit.id)
    && refit.cost <= state.seasonPoints);
  return {
    kind: 'garage',
    title: 'DECISION — REFIT vs TABUNG',
    clockSeconds: 0,
    options: [
      {
        key: '1',
        id: 'buy',
        title: next ? 'BELI REFIT BERIKUT' : 'SEMUA REFIT TERBELI',
        subtitle: next ? `${next.effect} · ${next.cost} poin` : 'garasi penuh',
        lines: next ? [
          `${next.name} · ${next.cost} poin`,
          `Refit terpasang ${owned}/24 → ${owned + 1}/24`,
          next.note,
          'Berlaku mulai sortie berikutnya',
        ] : ['24/24 refit terpasang', 'Tidak ada lagi yang dibeli', 'Fokus: terbang bersih', 'Bonus musim emas menunggu'],
        verdict: next ? 'INVESTASI — angka keputusan berubah' : 'SELESAI',
        tone: 'green',
        scoreDelta: 0,
      },
      {
        key: '2',
        id: 'save',
        title: 'TABUNG POIN MUSIM',
        subtitle: 'kejar peringkat karier',
        lines: [
          `Poin tetap ${state.seasonPoints} untuk rank`,
          `Refit tetap ${owned}/24, pesawat apa adanya`,
          'Front berikutnya dihadapi tanpa bantuan baru',
          'Rank naik lebih cepat, risiko tetap',
        ],
        verdict: 'SABAR — karier dulu, besi kemudian',
        tone: 'cyan',
        scoreDelta: 0,
      },
    ],
  };
}

export function priceLedgerDecision(state) {
  const sortie = state.sortie;
  return {
    kind: 'ledger',
    title: 'DECISION — MUATAN SORTIE BERIKUTNYA',
    clockSeconds: 0,
    options: [
      {
        key: '1',
        id: 'heavy-mail',
        title: 'MUAT POS PENUH',
        subtitle: `${sortie.mailSacks} karung · bonus +${sortie.bonus}`,
        lines: [
          `Berat ekstra ${(sortie.mailSacks * 18)} kg · climb −9%`,
          `Fuel berangkat 78% tangki, bingo lebih awal`,
          `Skor musim maksimal bila tepat waktu`,
          'Divert tetap terbuka, margin tipis',
        ],
        verdict: 'AMBISIUS — musim ditentukan di sini',
        tone: 'amber',
        scoreDelta: sortie.bonus,
      },
      {
        key: '2',
        id: 'heavy-fuel',
        title: 'MUAT FUEL PENUH',
        subtitle: 'pos dikurangi 2 karung',
        lines: [
          'Tangki 100% · cadangan divert 2x lipat',
          `Bonus turun ke +${Math.round(sortie.bonus * 0.72)}`,
          'Tembus front tanpa menghitung tetes',
          'Dua karung menunggu sortie susulan',
        ],
        verdict: 'BIJAK — pulang utuh lebih penting',
        tone: 'cyan',
        scoreDelta: Math.round(sortie.bonus * 0.72),
      },
    ],
  };
}

export function decisionForScene(state) {
  if (state.scene === 'approach') return priceApproachDecision(state);
  if (state.scene === 'codex') return priceGarageDecision(state);
  if (state.scene === 'ledger') return priceLedgerDecision(state);
  return priceFrontDecision(state);
}

export function clockLabel(decision) {
  return decision.clockSeconds > 0 ? fmtClock(decision.clockSeconds) : '--:--';
}
