import { Computer } from './computer.ts';
import { Game, HEIGHT, LEFT, RIGHT, WINNING_SCORE } from './game.ts';
import { Input } from './input.ts';
import { Renderer } from './renderer.ts';
import { Sound } from './sound.ts';
import styles from './styles.ts';

const STEP = 1 / 240;
const MAX_FRAME = 0.1; // after a hiccup, carry on from where play was instead of catching up

const HELP = `First to ${WINNING_SCORE} wins. P pauses.
1 player: mouse, touch, W/S or ↑/↓
2 players: W/S on the left, ↑/↓ on the right, or touch`;

function el<K extends keyof HTMLElementTagNameMap> (
  tag: K,
  props: Partial<HTMLElementTagNameMap[K]> = {},
  ...children: Array<Node | string>
): HTMLElementTagNameMap[K] {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}

class BackhandGame extends HTMLElement {
  static readonly observedAttributes = ['effects-volume'];
  /** The sounds a page around the game can set the volume of, each with an attribute such as effects-volume */
  readonly channels = ['effects'] as const;

  private game = new Game();
  private pointerType = matchMedia('(pointer: fine)').matches ? 'mouse' : 'touch';
  private computer = new Computer();
  private players = 1;
  private playing = false;
  private lastFrame = 0;
  private unplayed = 0; // seconds of real time not yet stepped through

  private readonly input = new Input();
  private readonly renderer = new Renderer();
  private readonly sound = new Sound();
  private readonly soundButton = this.button('', () => { this.sound.toggle(); this.showSound(); });
  private readonly pauseButton = this.button('Pause', () => { this.pause(); });
  private readonly overlay = el('div', { className: 'overlay' });
  private readonly stage = el('div', { className: 'stage' }, this.renderer.canvas, this.overlay);

  constructor () {
    super();
    this.renderer.canvas.role = 'img';
    this.renderer.canvas.ariaLabel = 'Backhand court';
    this.attachShadow({ mode: 'open' }).append(
      el('style', {}, styles),
      el('div', { className: 'page' },
        el('header', {}, el('h1', {}, 'Backhand'), this.soundButton, this.pauseButton),
        this.stage
      )
    );
    this.showSound();
  }

  connectedCallback (): void {
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('pointerdown', this.onPointer);
    window.addEventListener('pointermove', this.onPointer);
    window.addEventListener('blur', this.pause);
    document.addEventListener('visibilitychange', this.pause);
    document.addEventListener('pointerlockchange', this.onLockChange);
    this.showMenu();
  }

  disconnectedCallback (): void {
    this.setPlaying(false);
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('pointerdown', this.onPointer);
    window.removeEventListener('pointermove', this.onPointer);
    window.removeEventListener('blur', this.pause);
    document.removeEventListener('visibilitychange', this.pause);
    document.removeEventListener('pointerlockchange', this.onLockChange);
  }

  /** A page that sets effects-volume, from 0 to 1, takes over from the game's own sound button */
  attributeChangedCallback (_name: string, _old: string | null, value: string | null): void {
    const volume = value === null ? NaN : Number(value);
    this.sound.hostVolume = Number.isFinite(volume) ? Math.min(1, Math.max(0, volume)) : undefined;
    this.soundButton.hidden = this.sound.hostVolume !== undefined;
  }

  private button (label: string, onClick: () => void, className = ''): HTMLButtonElement {
    const button = el('button', { type: 'button', className }, label);
    button.addEventListener('click', onClick);
    return button;
  }

  /** Keys typed into the page around the game, such as on its controls, are left alone */
  private ownsKey ({ target }: KeyboardEvent): boolean {
    return target === this || target === document.body || target === document.documentElement;
  }

  private get locked (): boolean {
    return document.pointerLockElement === this;
  }

  /** Keeps the mouse to the game while one player plays, so the paddle can't be lost off the edge. Escape lets go. */
  private lockPointer (): void {
    if (this.players !== 1 || this.pointerType !== 'mouse' || this.locked) {
      return;
    }
    try {
      // Refused for a moment after Escape lets go, and in some frames. The paddle still follows the pointer then.
      Promise.resolve(this.requestPointerLock()).catch(() => { });
    } catch { /* as above */ }
  }

  private readonly onLockChange = (): void => {
    if (!this.locked) {
      this.pause();
    }
  };

  private readonly onKeyDown = (event: KeyboardEvent): void => {
    if (!this.playing || event.ctrlKey || event.metaKey || event.altKey || !this.ownsKey(event)) {
      return;
    }
    if (event.key === 'p' || event.key === 'P' || event.key === 'Escape') {
      this.pause();
      return;
    }
    if (event.code === 'ArrowUp' || event.code === 'ArrowDown') {
      event.preventDefault(); // no scrolling
    }
    this.input.press(event.code);
  };

  private readonly onKeyUp = (event: KeyboardEvent): void => {
    this.input.release(event.code);
  };

  // A mouse moves the paddle from anywhere on the page, or by how far it moves once locked. A finger has to start on the game.
  private readonly onPointer = (event: PointerEvent): void => {
    if (event.type === 'pointerdown') {
      this.pointerType = event.pointerType;
    }
    if (!this.playing) {
      return;
    }
    const field = this.renderer.canvas.getBoundingClientRect();
    if (this.locked) {
      this.game.placePaddle(LEFT, this.game.paddles[LEFT] + event.movementY / field.height * HEIGHT);
    } else if (event.pointerType === 'mouse' || event.composedPath().includes(this)) {
      this.input.point(event, field, this.game, this.players);
    }
  };

  private newGame (players: number): void {
    this.players = players;
    this.game = new Game();
    this.computer = new Computer();
    this.play();
  }

  private play (): void {
    this.sound.unlock();
    this.setPlaying(true);
    this.lastFrame = performance.now();
    this.unplayed = 0;
    requestAnimationFrame(this.frame);
    this.lockPointer();
  }

  private readonly pause = (): void => {
    if (!this.playing) {
      return;
    }
    this.setPlaying(false);
    this.showOverlay('Paused', '',
      this.button('Resume', () => { this.play(); }, 'primary'),
      this.button('Menu', () => { this.showMenu(); }));
  };

  private readonly frame = (now: number): void => {
    if (!this.playing) {
      return;
    }
    this.unplayed += Math.min(MAX_FRAME, Math.max(0, (now - this.lastFrame) / 1000));
    this.lastFrame = now;
    for (; this.unplayed >= STEP; this.unplayed -= STEP) {
      const event = this.game.step(STEP, [
        this.input.control(LEFT, this.players),
        this.players === 1 ? this.computer.control(this.game, STEP) : this.input.control(RIGHT, this.players)
      ]);
      if (event !== null) {
        this.sound.play(event);
      }
    }
    this.renderer.draw(this.game);
    if (this.game.winner === null) {
      requestAnimationFrame(this.frame);
    } else {
      this.showWinner();
    }
  };

  private setPlaying (playing: boolean): void {
    this.playing = playing;
    this.input.releaseAll();
    if (!playing && this.locked) {
      document.exitPointerLock();
    }
    this.stage.classList.toggle('playing', playing);
    this.overlay.hidden = playing;
    this.pauseButton.disabled = !playing;
  }

  private showMenu (): void {
    this.setPlaying(false);
    this.game = new Game();
    this.renderer.draw(this.game);
    this.showOverlay('Backhand', HELP,
      this.button('1 Player', () => { this.newGame(1); }, 'primary'),
      this.button('2 Players', () => { this.newGame(2); }, 'primary'));
  }

  private showWinner (): void {
    this.setPlaying(false);
    const leftWon = this.game.winner === LEFT;
    const title = this.players === 1
      ? (leftWon ? 'You win!' : 'Computer wins')
      : `${leftWon ? 'Left' : 'Right'} player wins!`;
    this.showOverlay(title, this.game.score.join(' – '),
      this.button('Play Again', () => { this.newGame(this.players); }, 'primary'),
      this.button('Menu', () => { this.showMenu(); }));
  }

  private showOverlay (title: string, text: string, ...buttons: HTMLButtonElement[]): void {
    this.overlay.replaceChildren(
      el('h2', {}, title),
      ...(text === '' ? [] : [el('p', {}, text)]),
      el('div', { className: 'actions' }, ...buttons)
    );
    buttons[0].focus();
  }

  private showSound (): void {
    this.soundButton.textContent = this.sound.muted ? 'Sound: Off' : 'Sound: On';
  }
}

customElements.define('backhand-game', BackhandGame);
