class SoundFX {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === "suspended") this.ctx.resume();
  }

  tone(freq, type = "sine", duration = 0.12, gainVal = 0.14, delay = 0) {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  click() { this.tone(620, "triangle", 0.06, 0.12); }
  step() { this.tone(420, "sine", 0.055, 0.11); }
  jump() {
    this.tone(360, "triangle", 0.12, 0.15, 0);
    this.tone(720, "sine", 0.16, 0.15, 0.07);
  }
  build() {
    this.tone(523.25, "triangle", 0.12, 0.15, 0);
    this.tone(659.25, "triangle", 0.12, 0.15, 0.08);
    this.tone(783.99, "triangle", 0.18, 0.16, 0.16);
  }
  buyout() {
    this.tone(440, "sawtooth", 0.14, 0.14, 0);
    this.tone(587.33, "sawtooth", 0.14, 0.14, 0.1);
    this.tone(880, "sawtooth", 0.25, 0.16, 0.2);
  }
  skill() {
    this.tone(880, "sine", 0.1, 0.14, 0);
    this.tone(1174.66, "sine", 0.2, 0.14, 0.08);
  }
  gachaRoll(rarity) {
    this.tone(330, "sine", 0.2, 0.14, 0);
    this.tone(493.88, "sine", 0.25, 0.15, 0.15);
    if (rarity >= 4) this.tone(739.99, "triangle", 0.35, 0.18, 0.32);
    if (rarity === 5) {
      this.tone(987.77, "triangle", 0.45, 0.22, 0.5);
      this.tone(1318.51, "sine", 0.55, 0.22, 0.68);
    }
  }
  victory() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      this.tone(f, "triangle", 0.22, 0.18, i * 0.12);
    });
  }
}

export const SFX = new SoundFX();