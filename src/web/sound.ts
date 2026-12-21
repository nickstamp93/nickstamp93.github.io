/** Plucked silk, tuned to a Hijaz scale on D. Off until someone asks for it. */
const SCALE = [146.83, 155.56, 185.0, 196.0, 220.0, 233.08, 261.63, 293.66, 311.13, 369.99, 392.0, 440.0, 466.16, 523.25, 587.33];

export class Sound {
  on = false;
  private ctx: AudioContext | null = null;
  private last = 0;

  toggle() {
    this.on = !this.on;
    if (this.on) {
      this.ctx ??= new AudioContext();
      void this.ctx.resume();
      [0, 4, 7].forEach((n, i) => this.pluck(n, 0.5, i * 0.09));
    }
    return this.on;
  }

  /** `step` 0 is the lowest string, out at the rim. */
  pluck(step: number, force = 0.5, delay = 0) {
    if (!this.on || !this.ctx) return;
    const at = this.ctx.currentTime + delay;
    if (!delay && at - this.last < 0.05) return;
    this.last = at;
    const freq = SCALE[Math.max(0, Math.min(SCALE.length - 1, step))];
    const out = this.ctx.createGain(), tone = this.ctx.createBiquadFilter();
    tone.type = 'lowpass';
    tone.frequency.setValueAtTime(freq * 9, at);
    tone.frequency.exponentialRampToValueAtTime(freq * 1.4, at + 0.5);
    out.gain.setValueAtTime(0.0001, at);
    out.gain.exponentialRampToValueAtTime(0.11 * Math.min(1, force), at + 0.006);
    out.gain.exponentialRampToValueAtTime(0.0001, at + 1.3);
    for (const [ratio, type] of [[1, 'triangle'], [2.003, 'sine']] as const) {
      const osc = this.ctx.createOscillator();
      osc.type = type; osc.frequency.value = freq * ratio;
      osc.connect(tone); osc.start(at); osc.stop(at + 1.35);
    }
    tone.connect(out).connect(this.ctx.destination);
  }
}

export const sound = new Sound();
