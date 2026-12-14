// Lightweight 8-bit chiptune Web Audio synthesizer (no external assets needed)

class RetroAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  init() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  tone(freq, duration = 0.08, type = 'square', volume = 0.08, slideTo = null, delay = 0) {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + duration);
    }

    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.01);
  }

  pickup() {
    this.tone(420, 0.045, 'square', 0.06, 580);
  }

  place() {
    this.tone(280, 0.05, 'triangle', 0.08, 200);
  }

  wordSuccess() {
    this.tone(523.25, 0.07, 'square', 0.06, null, 0);
    this.tone(659.25, 0.07, 'square', 0.06, null, 0.06);
    this.tone(783.99, 0.11, 'square', 0.07, null, 0.12);
  }

  launchInfect() {
    this.tone(620, 0.16, 'sawtooth', 0.06, 220);
  }

  qteHit(step) {
    const pitches = [587.33, 739.99, 987.77];
    this.tone(pitches[step % pitches.length], 0.07, 'square', 0.07);
  }

  qteMiss() {
    this.tone(180, 0.09, 'sawtooth', 0.07, 120);
  }

  deflect() {
    this.tone(660, 0.06, 'square', 0.07, null, 0);
    this.tone(990, 0.08, 'square', 0.07, null, 0.05);
    this.tone(1320, 0.12, 'triangle', 0.08, null, 0.1);
  }

  infected() {
    this.tone(240, 0.12, 'sawtooth', 0.09, 110, 0);
    this.tone(150, 0.18, 'sawtooth', 0.08, 70, 0.08);
  }

  click() {
    this.tone(720, 0.035, 'square', 0.05);
  }

  win() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.tone(n, 0.14, 'square', 0.08, null, idx * 0.11);
    });
  }
}

export const audio = new RetroAudio();
