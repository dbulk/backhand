import type { GameEvent } from './game.ts';

const STORAGE_KEY = 'backhand-muted';
const OLD_STORAGE_KEY = 'pong-muted'; // from before the game was renamed
const VOLUME = 0.08;

const tones: Record<GameEvent, { pitch: number, seconds: number }> = {
  paddle: { pitch: 459, seconds: 0.09 },
  wall: { pitch: 226, seconds: 0.03 },
  score: { pitch: 490, seconds: 0.26 }
};

export class Sound {
  muted = false;
  /** Set from outside the game, from 0 to 1. Once set, it replaces the game's own on/off setting. */
  hostVolume: number | undefined;
  private context: AudioContext | undefined;

  constructor () {
    try {
      this.muted = (localStorage.getItem(STORAGE_KEY) ?? localStorage.getItem(OLD_STORAGE_KEY)) === 'true';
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
    const volume = this.hostVolume ?? (this.muted ? 0 : 1);
    if (volume === 0 || this.context === undefined) {
      return;
    }
    const { pitch, seconds } = tones[event];
    const oscillator = new OscillatorNode(this.context, { type: 'square', frequency: pitch });
    const gain = new GainNode(this.context, { gain: VOLUME * volume });
    oscillator.connect(gain).connect(this.context.destination);
    oscillator.start();
    oscillator.stop(this.context.currentTime + seconds);
  }
}
