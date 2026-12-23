import { makeRally } from './backdrop.ts';
import { Computer } from './computer.ts';
import { CountIn } from './countin.ts';
import { el } from './dom.ts';
import { Game, HEIGHT, LEFT, RIGHT, WINNING_SCORE } from './game.ts';
import { Input } from './input.ts';
import { LOGO } from './logo.ts';
import { Mouse } from './mouse.ts';
import { Renderer } from './renderer.ts';
import { Sound } from './sound.ts';
import { StartScreen, choose } from './start.ts';
import styles from './styles.ts';

const STEP = 1 / 240;
const MAX_FRAME = 0.1; // after a hiccup, carry on from where play was instead of catching up

const HELP = `First to ${WINNING_SCORE} wins. P pauses.
1 player: mouse, touch, W/S or ↑/↓
2 players: W/S on the left, ↑/↓ on the right, or touch`;

const CREDITS = `Made by Dave Bulkin
Code under the MIT license
Logo lettering from Racing Sans One by Impallari Type`;

const PLAYERS_KEY = 'backhand-players';

function loadPlayers (): number {
  try {
    return localStorage.getItem(PLAYERS_KEY) === '2' ? 2 : 1;
  } catch {
    return 1; // storage can be blocked
  }
}

function savePlayers (players: number): void {
  try {
    localStorage.setItem(PLAYERS_KEY, String(players));
  } catch { /* As above */ }
}

class BackhandGame extends HTMLElement {
  static readonly observedAttributes = ['effects-volume'];
  /** The sounds a page around the game can set the volume of, each with an attribute such as effects-volume */
  readonly channels = ['effects'] as const;

  private game = new Game();
  private computer = new Computer();
  private players = loadPlayers();
  private playing = false;
  private counting = false; // before play carries on, with the game holding still
  private request = 0; // the next frame, to cancel it
  private lastFrame = 0;
  private unplayed = 0; // seconds of real time not yet stepped through

  private connection = new AbortController(); // ends when the game leaves the page
  private readonly heldLabel = el('p', { className: 'held' });
  private readonly mouse = new Mouse(this, (held) => {
    this.page.classList.toggle('holding', held);
    if (held) { // in full screen, Escape would leave that as well
      const key = document.fullscreenElement === null ? 'Esc' : 'P';
      this.heldLabel.replaceChildren('Press ', el('kbd', {}, key), ' to release the mouse');
    }
    if (!held) {
      this.pause();
    }
  });

  private readonly input = new Input();
  private readonly renderer = new Renderer();
  private readonly sound = new Sound();
  private readonly soundButton = this.button('', () => { this.sound.toggle(); this.showSound(); });
  private readonly pauseButton = this.button('Pause', () => { this.pause(); });
  private readonly countIn = new CountIn();
  private readonly overlay = el('div', { className: 'overlay' });
  private readonly stage = el('div', { className: 'stage' }, this.renderer.canvas, this.countIn.element, this.overlay);
  private readonly page = el('div', { className: 'page' },
    el('header', {}, el('h1', {}, 'Backhand'), this.soundButton, this.pauseButton,
      this.heldLabel),
    this.stage
  );

  private readonly start = new StartScreen({
    name: 'Backhand',
    logo: LOGO,
    backdrop: makeRally(),
    choices: choose('Players', [['1', '1 Player'], ['2', '2 Players']], this.players === 2 ? '2' : '1', (players) => {
      this.players = Number(players);
      savePlayers(this.players);
    }),
    onPlay: () => { this.newGame(); },
    pages: {
      'How to Play': () => [HELP],
      Credits: () => [CREDITS]
    }
  });

  constructor () {
    super();
    this.renderer.canvas.role = 'img';
    this.renderer.canvas.ariaLabel = 'Backhand court';
    this.renderer.canvas.addEventListener('click', () => { this.holdMouse(); });
    this.attachShadow({ mode: 'open' }).append(el('style', {}, styles), this.page, this.start.element);
    this.showSound();
  }

  connectedCallback (): void {
    this.connection = new AbortController();
    this.mouse.listen(this.connection.signal);
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('pointerdown', this.onPointer);
    window.addEventListener('pointermove', this.onPointer);
    window.addEventListener('blur', this.pause);
    document.addEventListener('visibilitychange', this.pause);
    this.showMenu();
  }

  disconnectedCallback (): void {
    this.setPlaying(false);
    this.start.stop();
    this.connection.abort();
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('pointerdown', this.onPointer);
    window.removeEventListener('pointermove', this.onPointer);
    window.removeEventListener('blur', this.pause);
    document.removeEventListener('visibilitychange', this.pause);
    this.sound.close();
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

  private readonly onKeyDown = (event: KeyboardEvent): void => {
    if (this.start.shown && event.key === 'Escape' && this.ownsKey(event)) {
      this.start.back();
      return;
    }
    if (!this.active || event.ctrlKey || event.metaKey || event.altKey || !this.ownsKey(event)) {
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

  private get active (): boolean {
    return this.playing || this.counting;
  }

  /** Two players are both on the keyboard, or touching */
  private holdMouse (): void {
    if (this.active && this.players === 1) {
      this.mouse.hold();
    }
  }

  // A held mouse moves the paddle by how far it goes, and a free one from anywhere on the page. A finger has to start on the game.
  private readonly onPointer = (event: PointerEvent): void => {
    if (!this.playing) {
      return;
    }
    if (this.mouse.held) {
      const { height } = this.renderer.canvas.getBoundingClientRect();
      this.game.placePaddle(LEFT, this.game.paddles[LEFT] + event.movementY / height * HEIGHT);
    } else if (event.pointerType === 'mouse' || event.composedPath().includes(this)) {
      this.input.point(event, this.renderer.canvas.getBoundingClientRect(), this.game, this.players);
    }
  };

  private newGame (): void {
    this.start.hide();
    this.page.hidden = false;
    this.game = new Game();
    this.computer = new Computer();
    this.play();
  }

  private play (): void {
    this.sound.unlock();
    this.setPlaying(true);
    this.lastFrame = performance.now();
    this.unplayed = 0;
    this.holdMouse();
    this.request = requestAnimationFrame(this.frame);
  }

  /** Counts in first, as the ball may be about to arrive */
  private resume (): void {
    this.sound.unlock();
    this.counting = true;
    this.overlay.hidden = true;
    this.pauseButton.disabled = false;
    this.holdMouse(); // the browser wants a click for it, so it can't wait for the count
    this.countIn.start(() => { this.play(); });
  }

  private readonly pause = (): void => {
    if (!this.active) {
      return;
    }
    this.setPlaying(false);
    this.showOverlay('Paused', '',
      this.button('Resume', () => { this.resume(); }, 'primary'),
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
      this.request = requestAnimationFrame(this.frame);
    } else {
      this.showWinner();
    }
  };

  private setPlaying (playing: boolean): void {
    this.playing = playing;
    this.counting = false;
    this.countIn.stop();
    cancelAnimationFrame(this.request); // or resuming before it's due would run two loops
    if (!playing) {
      this.input.releaseAll(); // not when play starts, as keys may be held from the count
      this.mouse.release();
    }
    this.stage.classList.toggle('playing', playing);
    this.overlay.hidden = playing;
    this.pauseButton.disabled = !playing;
  }

  private showMenu (): void {
    this.setPlaying(false);
    this.page.hidden = true;
    this.start.show();
    this.start.focus();
  }

  private showWinner (): void {
    this.setPlaying(false);
    const leftWon = this.game.winner === LEFT;
    const title = this.players === 1
      ? (leftWon ? 'You win!' : 'Computer wins')
      : `${leftWon ? 'Left' : 'Right'} player wins!`;
    this.showOverlay(title, this.game.score.join(' – '),
      this.button('Play Again', () => { this.newGame(); }, 'primary'),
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
