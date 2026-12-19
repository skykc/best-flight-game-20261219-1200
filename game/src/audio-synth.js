// Synthesised cockpit audio: engine hum tied to throttle, wind tied to
// airspeed, radio blips and decision chimes. No audio files, no network.

export class CockpitAudio {
  constructor() {
    this.ctx = null;
    this.engineOsc = null;
    this.engineGain = null;
    this.windGain = null;
    this.muted = false;
  }

  ensureStarted() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return true;
    }
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return false;
    this.ctx = new AudioCtor();

    this.engineOsc = this.ctx.createOscillator();
    this.engineOsc.type = 'sawtooth';
    this.engineOsc.frequency.value = 72;
    const engineFilter = this.ctx.createBiquadFilter();
    engineFilter.type = 'lowpass';
    engineFilter.frequency.value = 420;
    this.engineGain = this.ctx.createGain();
    this.engineGain.gain.value = 0.0;
    this.engineOsc.connect(engineFilter).connect(this.engineGain).connect(this.ctx.destination);
    this.engineOsc.start();

    const noiseBuffer = this.ctx.createBuffer(1, this.ctx.sampleRate * 2, this.ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
    const windSource = this.ctx.createBufferSource();
    windSource.buffer = noiseBuffer;
    windSource.loop = true;
    const windFilter = this.ctx.createBiquadFilter();
    windFilter.type = 'bandpass';
    windFilter.frequency.value = 900;
    this.windGain = this.ctx.createGain();
    this.windGain.gain.value = 0.0;
    windSource.connect(windFilter).connect(this.windGain).connect(this.ctx.destination);
    windSource.start();
    return true;
  }

  update(flight) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const rpm = 52 + flight.throttle * 88;
    this.engineOsc.frequency.setTargetAtTime(rpm, t, 0.08);
    this.engineGain.gain.setTargetAtTime(0.015 + flight.throttle * 0.05, t, 0.1);
    this.windGain.gain.setTargetAtTime(Math.min(0.06, flight.airspeedKt / 2600), t, 0.15);
  }

  blip(frequency = 880, seconds = 0.09, type = 'sine', volume = 0.05) {
    if (!this.ctx || this.muted) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.value = frequency;
    gain.gain.setValueAtTime(volume, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + seconds);
    osc.connect(gain).connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + seconds + 0.02);
  }

  radioCall() {
    this.blip(1240, 0.07, 'square', 0.025);
    setTimeout(() => this.blip(1560, 0.07, 'square', 0.025), 110);
  }

  decisionChime(good) {
    if (good) {
      this.blip(660, 0.12, 'sine', 0.05);
      setTimeout(() => this.blip(990, 0.16, 'sine', 0.05), 120);
    } else {
      this.blip(330, 0.18, 'triangle', 0.055);
      setTimeout(() => this.blip(247, 0.22, 'triangle', 0.055), 140);
    }
  }

  touchdownThud(quality) {
    this.blip(quality > 65 ? 98 : 64, 0.28, 'sine', 0.11);
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.engineGain) this.engineGain.gain.value = 0;
    if (this.windGain) this.windGain.gain.value = 0;
    return this.muted;
  }
}
