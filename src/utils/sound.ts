class SoundEngine {
  private ctx: AudioContext | null = null;
  public enabled = true;

  init() {
    try {
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (AudioCtx) this.ctx = new AudioCtx();
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
    } catch {
      // Ignore if browser restricts audio context
    }
  }

  playTone(
    freqStart: number,
    freqEnd: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.12
  ) {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freqStart, now);
      if (freqEnd !== freqStart) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);
      }
      gain.gain.setValueAtTime(volume, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + duration);
    } catch {
      // Ignore playback errors
    }
  }

  click() {
    this.playTone(580, 820, 0.07, 'triangle', 0.08);
  }

  starPickup() {
    this.playTone(523, 659, 0.1, 'sine', 0.12);
    setTimeout(() => this.playTone(659, 1046, 0.16, 'triangle', 0.13), 85);
  }

  correctBoost() {
    this.playTone(440, 880, 0.15, 'triangle', 0.13);
    setTimeout(() => this.playTone(660, 1320, 0.25, 'sawtooth', 0.09), 110);
  }

  wrongAnswer() {
    this.playTone(280, 140, 0.28, 'sawtooth', 0.11);
  }

  asteroidHit() {
    this.playTone(150, 42, 0.26, 'sawtooth', 0.18);
    this.playTone(95, 35, 0.22, 'square', 0.12);
  }

  alienBoost() {
    this.playTone(240, 560, 0.18, 'sawtooth', 0.11);
    setTimeout(() => this.playTone(560, 320, 0.18, 'sawtooth', 0.11), 160);
    setTimeout(() => this.playTone(320, 720, 0.22, 'sawtooth', 0.12), 320);
  }

  alienFail() {
    this.playTone(420, 210, 0.22, 'triangle', 0.1);
  }

  gameOver() {
    this.playTone(320, 90, 0.35, 'sawtooth', 0.15);
    setTimeout(() => this.playTone(210, 55, 0.5, 'square', 0.14), 250);
  }
}

export const SoundFX = new SoundEngine();
