// Flight model: throttle, pitch, roll, fuel burn, wind, turbulence,
// downdraught, stall and surface damage. Deliberately readable numbers:
// every value here is shown on an instrument or priced in a decision.

import { clamp, wrapDegrees } from './render-common.js';

export function createFlightState(plane, sortie) {
  return {
    airspeedKt: plane.cruiseKnots - 8,
    altitudeFt: sortie.elevationFt + 2600,
    headingDeg: sortie.headingDeg,
    verticalSpeedFpm: 120,
    pitchDeg: 2,
    rollDeg: 0,
    throttle: 0.68,
    fuelGal: plane.fuelGallons * 0.62,
    distanceToGoNm: sortie.distanceNm * 0.46,
    distanceFlownNm: sortie.distanceNm * 0.54,
    groundSpeedKt: plane.cruiseKnots - 14,
    windKt: 16,
    windFromDeg: wrapDegrees(sortie.headingDeg + 118),
    flaps: 1,
    gearDown: false,
    trim: 0,
    turbulence: 0.35,
    downdraughtFpm: 0,
    icing: 0,
    stalled: false,
    onGround: false,
    elapsedSec: 0,
  };
}

export function effectivePlaneStats(plane, ownedRefits, refitCatalog) {
  const stats = {
    cruiseKnots: plane.cruiseKnots,
    stallKnots: plane.stallKnots,
    climbFpm: plane.climbFpm,
    fuelGallons: plane.fuelGallons,
    burnPerHour: plane.burnPerHour,
    cargoKg: plane.cargoKg,
    stripNeedM: plane.stripNeedM,
    roughness: plane.roughness,
    crosswindLimitKt: plane.crosswindLimitKt,
    scoreMultiplier: 1,
    ringMultiplier: 1,
    frontClockMultiplier: 1,
    turbulenceMultiplier: 1,
    damageMultiplier: 1,
  };
  for (const id of ownedRefits) {
    const refit = refitCatalog.find((entry) => entry.id === id);
    if (!refit) continue;
    switch (refit.stat) {
      case 'climb': stats.climbFpm *= 1 + refit.amount; break;
      case 'cruise': stats.cruiseKnots += refit.amount; break;
      case 'burn': stats.burnPerHour *= 1 + refit.amount; break;
      case 'fuel': stats.fuelGallons += refit.amount; break;
      case 'stall': stats.stallKnots += refit.amount; break;
      case 'strip': stats.stripNeedM += refit.amount; break;
      case 'cargo': stats.cargoKg += refit.amount; break;
      case 'roughness': stats.roughness += refit.amount; break;
      case 'score': stats.scoreMultiplier += refit.amount; break;
      case 'ringBonus': stats.ringMultiplier += refit.amount; break;
      case 'frontClock': stats.frontClockMultiplier += refit.amount; break;
      case 'turbulence': stats.turbulenceMultiplier += refit.amount; break;
      case 'engineDamage': case 'gearDamage': case 'propDamage': case 'pilotDamage':
        stats.damageMultiplier += refit.amount * 0.4; break;
      default: break;
    }
  }
  stats.roughness = clamp(stats.roughness, 0.4, 1.15);
  return stats;
}

export function fuelBurnPerHour(flight, stats, inFront) {
  const throttleFactor = 0.45 + flight.throttle * 0.95;
  const climbFactor = flight.verticalSpeedFpm > 200 ? 1.18 : 1;
  const frontFactor = inFront ? 1.32 : 1;
  const gearFactor = flight.gearDown ? 1.07 : 1;
  return stats.burnPerHour * throttleFactor * climbFactor * frontFactor * gearFactor;
}

export function stepFlight(flight, input, stats, environment, dt) {
  const f = flight;
  f.elapsedSec += dt;

  // Throttle answers slowly, like a real cable and a tired engine.
  const throttleTarget = clamp(f.throttle + input.throttleDelta * dt * 0.55, 0, 1);
  f.throttle += (throttleTarget - f.throttle) * Math.min(1, dt * 3.2);

  // Pitch trades speed for altitude; roll turns the nose.
  f.pitchDeg = clamp(f.pitchDeg + input.pitchDelta * dt * 26, -16, 15);
  f.rollDeg = clamp(f.rollDeg + input.rollDelta * dt * 64, -52, 52);
  if (input.rollDelta === 0) f.rollDeg *= Math.pow(0.35, dt);
  if (input.pitchDelta === 0) f.pitchDeg += (1.5 + f.trim * 3 - f.pitchDeg) * Math.min(1, dt * 0.7);

  const targetSpeed = stats.cruiseKnots * (0.52 + f.throttle * 0.78) - f.pitchDeg * 2.1 - f.flaps * 5;
  f.airspeedKt += (targetSpeed - f.airspeedKt) * Math.min(1, dt * 0.55);
  f.airspeedKt = clamp(f.airspeedKt, 28, 185);

  const turnRate = (f.rollDeg / 52) * 13 * clamp(f.airspeedKt / 90, 0.5, 1.3);
  f.headingDeg = wrapDegrees(f.headingDeg + turnRate * dt);

  const climbFromPitch = f.pitchDeg * 95 * clamp(f.airspeedKt / stats.cruiseKnots, 0.4, 1.25);
  const climbFromPower = (f.throttle - 0.55) * stats.climbFpm * 1.15;
  const flapSink = f.flaps * 60;
  f.downdraughtFpm = environment.downdraughtFpm;
  f.verticalSpeedFpm = climbFromPitch + climbFromPower - flapSink - f.downdraughtFpm;
  f.altitudeFt += (f.verticalSpeedFpm / 60) * dt;

  // Stall: nose drops, speed must be bought back with altitude.
  f.stalled = f.airspeedKt < stats.stallKnots + f.flaps * -3;
  if (f.stalled) {
    f.pitchDeg = Math.max(-14, f.pitchDeg - dt * 22);
    f.verticalSpeedFpm -= 650;
    f.altitudeFt -= dt * 11;
  }

  // Wind pushes the ground track away from the heading.
  const windAngle = ((f.windFromDeg - f.headingDeg) * Math.PI) / 180;
  const headwind = f.windKt * Math.cos(windAngle);
  f.groundSpeedKt = Math.max(24, f.airspeedKt - headwind);
  const travelledNm = (f.groundSpeedKt / 3600) * dt;
  f.distanceToGoNm = Math.max(0, f.distanceToGoNm - travelledNm);
  f.distanceFlownNm += travelledNm;

  // Fuel is the clock that prices every decision.
  const burn = fuelBurnPerHour(f, stats, environment.inFront);
  f.fuelGal = Math.max(0, f.fuelGal - (burn / 3600) * dt);
  if (f.fuelGal <= 0) {
    f.throttle = 0;
    f.verticalSpeedFpm -= 900;
    f.altitudeFt -= dt * 15;
  }

  f.turbulence = clamp(environment.turbulence * stats.turbulenceMultiplier, 0, 1.2);
  f.icing = clamp(f.icing + (environment.icingRisk * dt) / 240 - dt / 900, 0, 1);
  f.onGround = f.altitudeFt <= environment.groundFt + 4;
  if (f.onGround) {
    f.altitudeFt = environment.groundFt;
    f.verticalSpeedFpm = 0;
    f.airspeedKt = Math.max(0, f.airspeedKt - dt * 16);
  }
  return f;
}

export function touchdownGrade(flight, stats, sortie, crosswindKt) {
  const sink = Math.abs(Math.min(0, flight.verticalSpeedFpm));
  const speedError = Math.abs(flight.airspeedKt - (stats.stallKnots + 14));
  const stripMargin = sortie.stripM - stats.stripNeedM;
  let score = 100;
  score -= Math.max(0, sink - 180) / 9;
  score -= speedError * 1.1;
  score -= Math.max(0, crosswindKt - stats.crosswindLimitKt) * 4.5;
  score += clamp(stripMargin / 14, -12, 10);
  score -= flight.gearDown ? 0 : 55;
  score = clamp(Math.round(score), 0, 100);
  const label = score >= 85 ? 'MENDARAT HALUS' : score >= 65 ? 'MENDARAT BERSIH'
    : score >= 42 ? 'MENDARAT KERAS' : score >= 20 ? 'NYARIS CELAKA' : 'RUSAK BERAT';
  return { score, label, sinkFpm: Math.round(sink), speedErrorKt: Math.round(speedError), stripMarginM: stripMargin };
}

export function damageFromTouchdown(grade, stats) {
  const severity = clamp((78 - grade.score) / 78, 0, 1);
  const m = stats.damageMultiplier;
  return {
    wingL: severity * 0.22 * m,
    wingR: severity * 0.19 * m,
    engine: severity * 0.1 * m,
    gear: severity * 0.55 * m,
    tail: severity * 0.14 * m,
    prop: severity * 0.3 * m,
  };
}

export function applyDamage(current, added) {
  const next = { ...current };
  for (const key of Object.keys(added)) {
    next[key] = clamp((next[key] ?? 0) + added[key], 0, 1);
  }
  return next;
}

export function airframeHealth(damage) {
  const values = Object.values(damage);
  const worst = Math.max(...values);
  const average = values.reduce((a, b) => a + b, 0) / values.length;
  return clamp(1 - (worst * 0.62 + average * 0.55), 0, 1);
}
