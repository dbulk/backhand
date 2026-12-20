import type { GameEvent } from './game.ts';

const STORAGE_KEY = 'pong-muted';
const VOLUME = 0.08;

const tones: Record<GameEvent, { pitch: number, seconds: number }> = {
  paddle: { pitch: 459, seconds: 0.09 },
  wall: { pitch: 226, seconds: 0.03 },
  score: { pitch: 490, seconds: 0.26 }
};

export class Sound {
  muted = false;
  private context: AudioContext | undefined;

  constructor () {
    try {
      this.muted = localStorage.getItem(STORAGE_KEY) === 'true';
    } catch { /* Storage can be blocked; the setting just won't be kept */ }
  }

  /** Browsers only allow sound after a click or key press, so call this from one */
  unlock (): void {
    this.context ??= new AudioContext();
    void this.context.resume();
  }

  toggle (): void {
    this.muted = !this.muted;
    try {
      localStorage.setItem(STORAGE_KEY, String(this.muted));
    } catch { /* As above */ }
  }

  play (event: GameEvent): void {
    if (this.muted || this.context === undefined) {
      return;
    }
    const { pitch, seconds } = tones[event];
    const oscillator = new OscillatorNode(this.context, { type: 'square', frequency: pitch });
    const gain = new GainNode(this.context, { gain: VOLUME });
    oscillator.connect(gain).connect(this.context.destination);
    oscillator.start();
    oscillator.stop(this.context.currentTime + seconds);
  }
}
