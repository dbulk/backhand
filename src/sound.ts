import type { Volume } from '@dbulk/game-shell';
import type { GameEvent } from './game.ts';

const VOLUME = 0.3;

// Each tone falls in pitch as it fades, like something being struck
const tones: Record<GameEvent, { from: number, to: number, seconds: number }> = {
  paddle: { from: 640, to: 300, seconds: 0.11 },
  wall: { from: 360, to: 200, seconds: 0.08 },
  score: { from: 400, to: 150, seconds: 0.4 }
};

export class Sound {
  private readonly volume: Volume;
  private context: AudioContext | undefined;

  constructor (volume: Volume) {
    this.volume = volume;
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

  play (event: GameEvent): void {
    const volume = this.volume.of('effects');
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
