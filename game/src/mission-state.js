// Mission state: one object every renderer reads. Sortie phases, rings,
// checklist, mail, score, damage, career and the flight recorder trace.

import { AIRCRAFT, aircraftById } from './data-aircraft.js';
import { SORTIES, sortieByIndex, seasonTotals } from './data-sorties.js';
import { REFITS } from './data-refits.js';
import { frontById } from './data-weather-fronts.js';
import { rankForProgress, nextRank, RADIO_LINES, SEASON_LOG_SEED } from './data-career.js';
import { createFlightState, effectivePlaneStats, airframeHealth } from './flight-model.js';
import { clamp } from './render-common.js';

export const SCENES = ['cover', 'approach', 'codex', 'ledger'];

export function createMissionState(scene = 'cover') {
  const sortieIndex = scene === 'ledger' ? 5 : scene === 'codex' ? 5 : 5;
  const sortie = sortieByIndex(sortieIndex);
  const plane = aircraftById('elang');
  const ownedRefits = ['r01', 'r03', 'r04', 'r07', 'r08', 'r13', 'r14', 'r19', 'r20', 'r22'];
  const stats = effectivePlaneStats(plane, ownedRefits, REFITS);
  const flight = createFlightState(plane, sortie);
  const state = {
    scene,
    timeSec: 0,
    paused: false,
    sortieIndex,
    sortie,
    plane,
    planeIndex: AIRCRAFT.findIndex((entry) => entry.id === plane.id),
    front: frontById(sortie.front),
    ownedRefits,
    refitCatalog: REFITS,
    stats,
    flight,
    phase: 'enroute',
    mailWindowMin: 41,
    mailDelivered: 47,
    mailTotal: seasonTotals().mailSacks,
    score: 9840,
    seasonPoints: 1260,
    ringsPassed: 4,
    ringsTotal: 6,
    ringAltitudeFt: sortie.elevationFt + 2800,
    checklist: [
      { label: 'Fuel planner: bingo dihitung', done: true },
      { label: 'Ring panduan 4/6 dilewati', done: true },
      { label: 'Front clock dibaca menara', done: true },
      { label: 'Keputusan bingo fuel', done: false },
      { label: 'Checklist pendaratan', done: false },
      { label: 'Karung disegel & diikat', done: true },
    ],
    damage: { wingL: 0.08, wingR: 0.05, engine: 0.12, gear: 0.18, tail: 0.04, prop: 0.09 },
    radioLine: RADIO_LINES.bingo,
    radioFrom: sortie.radio,
    decisionMade: null,
    message: '',
    messageUntil: 0,
    seasonLog: SEASON_LOG_SEED.map((row) => ({ ...row })),
    recorder: [],
    selectedRefitIndex: 18,
    goArounds: 1,
    landings: 5,
    diverted: 1,
  };
  applyScenePreset(state, scene);
  seedRecorder(state);
  return state;
}

export function applyScenePreset(state, scene) {
  state.scene = scene;
  const { flight, sortie, stats } = state;
  if (scene === 'cover') {
    state.phase = 'enroute';
    flight.airspeedKt = 112;
    flight.altitudeFt = sortie.elevationFt + 2650;
    flight.headingDeg = sortie.headingDeg;
    flight.verticalSpeedFpm = -140;
    flight.pitchDeg = 1;
    flight.rollDeg = -7;
    flight.throttle = 0.74;
    flight.fuelGal = 21.4;
    flight.distanceToGoNm = 34;
    flight.groundSpeedKt = 94;
    flight.windKt = 21;
    flight.windFromDeg = sortie.headingDeg + 126;
    flight.flaps = 1;
    flight.gearDown = false;
    state.mailWindowMin = 41;
    state.radioLine = RADIO_LINES.bingo;
    state.checklist[3].done = false;
    state.checklist[4].done = false;
  }
  if (scene === 'approach') {
    state.phase = 'approach';
    flight.airspeedKt = 71;
    flight.altitudeFt = sortie.elevationFt + 640;
    flight.headingDeg = sortie.headingDeg + 4;
    flight.verticalSpeedFpm = -620;
    flight.pitchDeg = -4;
    flight.rollDeg = 11;
    flight.throttle = 0.42;
    flight.fuelGal = 13.8;
    flight.distanceToGoNm = 3.2;
    flight.groundSpeedKt = 58;
    flight.windKt = 24;
    flight.windFromDeg = sortie.headingDeg + 96;
    flight.flaps = 2;
    flight.gearDown = true;
    state.mailWindowMin = 12;
    state.ringsPassed = 6;
    state.ringAltitudeFt = sortie.elevationFt + 640;
    state.radioLine = RADIO_LINES.crosswind;
    state.checklist = [
      { label: 'Gear turun & terkunci', done: true },
      { label: 'Flap penuh 2/2', done: true },
      { label: 'Speed final 71 kt (target 69)', done: true },
      { label: 'Crosswind 24 kt > limit 19', done: false },
      { label: 'Downdraught 780 fpm di final', done: false },
      { label: 'Keputusan go-around', done: false },
    ];
  }
  if (scene === 'codex') {
    state.phase = 'garage';
    flight.throttle = 0;
    flight.airspeedKt = 0;
    state.radioLine = 'Garasi Senja: refit berikutnya mengubah angka keputusanmu.';
    state.radioFrom = 'Kepala Mekanik Wati';
  }
  if (scene === 'ledger') {
    state.phase = 'ledger';
    flight.airspeedKt = 112;
    flight.altitudeFt = sortie.elevationFt + 2650;
    flight.fuelGal = 21.4;
    state.radioLine = 'Buku musim dibuka. Sortie berikut menunggu muatanmu.';
    state.radioFrom = 'Senja Raya Tower';
  }
  state.stats = stats;
  return state;
}

export function seedRecorder(state) {
  state.recorder = [];
  for (let i = 0; i < 90; i += 1) {
    const t = i / 89;
    state.recorder.push({
      t,
      altitudeFt: state.sortie.elevationFt + 900 + Math.sin(t * 5.2) * 720 + t * 1500,
      speedKt: 82 + Math.sin(t * 7.1 + 1) * 16 + t * 22,
      fuelGal: 44 - t * 22.6,
    });
  }
}

export function recordFlightSample(state) {
  state.recorder.push({
    t: state.timeSec,
    altitudeFt: state.flight.altitudeFt,
    speedKt: state.flight.airspeedKt,
    fuelGal: state.flight.fuelGal,
  });
  if (state.recorder.length > 240) state.recorder.shift();
}

export function careerSummary(state) {
  const rank = rankForProgress(state.mailDelivered, state.score);
  const next = nextRank(state.mailDelivered, state.score);
  return { rank, next };
}

export function healthSummary(state) {
  return {
    airframe: airframeHealth(state.damage),
    engine: 1 - state.damage.engine,
    fuel: clamp(state.flight.fuelGal / state.stats.fuelGallons, 0, 1),
  };
}

export function flashMessage(state, text, seconds = 4) {
  state.message = text;
  state.messageUntil = state.timeSec + seconds;
}

export function advanceSortie(state, resultLabel, scoreDelta) {
  state.seasonLog[state.sortieIndex] = {
    sortie: 'S' + String(state.sortieIndex + 1).padStart(2, '0'),
    result: resultLabel,
    score: Math.max(0, Math.round(scoreDelta)),
    note: resultLabel === 'TERKIRIM' ? 'Pos tiba, bonus dicatat' : 'Pesawat utuh, pos terlambat',
  };
  state.score += Math.round(scoreDelta * state.stats.scoreMultiplier);
  state.seasonPoints += Math.max(60, Math.round(scoreDelta / 6));
  if (resultLabel === 'TERKIRIM') state.mailDelivered += state.sortie.mailSacks;
  state.sortieIndex = Math.min(SORTIES.length - 1, state.sortieIndex + 1);
  state.sortie = sortieByIndex(state.sortieIndex);
  state.front = frontById(state.sortie.front);
  state.flight = createFlightState(state.plane, state.sortie);
  state.ringsPassed = 0;
  state.mailWindowMin = state.sortie.windowMin;
  state.decisionMade = null;
  applyScenePreset(state, 'cover');
  seedRecorder(state);
}

export function switchAircraft(state, planeIndex) {
  const rank = careerSummary(state).rank;
  const plane = AIRCRAFT[clamp(planeIndex, 0, AIRCRAFT.length - 1)];
  if (plane.unlockRank > rank.level) {
    flashMessage(state, `${plane.name} terkunci sampai rank ${plane.unlockRank}.`);
    return false;
  }
  state.plane = plane;
  state.planeIndex = AIRCRAFT.findIndex((entry) => entry.id === plane.id);
  state.stats = effectivePlaneStats(plane, state.ownedRefits, REFITS);
  state.flight.fuelGal = Math.min(state.flight.fuelGal, state.stats.fuelGallons);
  flashMessage(state, `Pesawat diganti: ${plane.name} — ${plane.role}.`);
  return true;
}

export function buyRefit(state, refitId) {
  const refit = REFITS.find((entry) => entry.id === refitId);
  if (!refit || state.ownedRefits.includes(refitId)) return false;
  if (state.seasonPoints < refit.cost) {
    flashMessage(state, `Poin kurang: ${refit.name} butuh ${refit.cost}, kamu punya ${state.seasonPoints}.`);
    return false;
  }
  state.seasonPoints -= refit.cost;
  state.ownedRefits.push(refitId);
  state.stats = effectivePlaneStats(state.plane, state.ownedRefits, REFITS);
  flashMessage(state, `Refit terpasang: ${refit.name} (${refit.effect}).`);
  return true;
}
