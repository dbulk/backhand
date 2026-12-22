import type { GameEvent } from './game.ts';

const STORAGE_KEY = 'backhand-muted';
const OLD_STORAGE_KEY = 'pong-muted'; // from before the game was renamed
const VOLUME = 0.3;

// Each tone falls in pitch as it fades, like something being struck
const tones: Record<GameEvent, { from: number, to: number, seconds: number }> = {
  paddle: { from: 640, to: 300, seconds: 0.11 },
  wall: { from: 360, to: 200, seconds: 0.08 },
  score: { from: 400, to: 150, seconds: 0.4 }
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
    this.context.resume().catch(() => { }); // closed while the browser was still holding sound back
  }

  /** Lets go of the browser's audio when the game leaves the page. The next unlock() starts it again. */
  close (): void {
    void this.context?.close();
    this.context = undefined;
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
    const { from, to, seconds } = tones[event];
    const start = this.context.currentTime;
    const end = start + seconds;
    const oscillator = new OscillatorNode(this.context, { type: 'triangle', frequency: from });
    const gain = new GainNode(this.context, { gain: VOLUME * volume });
    oscillator.frequency.setValueAtTime(from, start);
    oscillator.frequency.exponentialRampToValueAtTime(to, end);
    gain.gain.setValueAtTime(VOLUME * volume, start);
    gain.gain.exponentialRampToValueAtTime(VOLUME * volume / 1000, end);
    oscillator.connect(gain).connect(this.context.destination);
    oscillator.start(start);
    oscillator.stop(end);
  }
}
