import { Store, choose, el, link } from '@dbulk/game-shell';
import { Shell, type Content } from '@dbulk/game-shell/shell';
import { makeRally } from './backdrop.ts';
import { Computer } from './computer.ts';
import { Game, HEIGHT, LEFT, RIGHT, WINNING_SCORE } from './game.ts';
import { Input } from './input.ts';
import { LOGO } from './logo.ts';
import { Mouse } from './mouse.ts';
import { Renderer } from './renderer.ts';
import { Sound } from './sound.ts';
import styles from './styles.ts';

const STEP = 1 / 240;
const MAX_FRAME = 0.1; // after a hiccup, carry on from where play was instead of catching up
const PREFIX = 'backhand-';

const HELP = `First to ${WINNING_SCORE} wins. P pauses.
1 player: mouse, touch, W/S or ↑/↓
2 players: W/S on the left, ↑/↓ on the right, or touch`;

const REPO = 'https://github.com/dbulk/backhand';

const credits = (): Content => [
  el('p', {}, 'Made by ', link('Dave Bulkin', 'https://dave.bulkin.net'),
    '\nCode on ', link('GitHub', REPO), ', under the ', link('MIT license', `${REPO}/blob/main/LICENSE`),
    '\nLogo lettering from ', link('Racing Sans One', 'https://fonts.google.com/specimen/Racing+Sans+One'), ' by Impallari Type')
];

/** Keeps the sound setting from before the game was renamed */
function keepOldSetting (): void {
  const store = new Store(PREFIX);
  if (store.load('muted') === null && new Store('pong-').load('muted') === true) {
    store.save('muted', true);
  }
}
keepOldSetting();

class BackhandGame extends Shell {
  private game = new Game();
  private computer = new Computer();
  private chosen = this.store.load('players') === 2 ? 2 : 1; // players, for the next game
  private players = this.chosen;
  private request = 0; // the next frame, to cancel it
  private lastFrame = 0;
  private unplayed = 0; // seconds of real time not yet stepped through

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
  protected readonly sound = new Sound(this.volume);
  protected readonly logo = LOGO;
  protected readonly backdrop = makeRally();
  protected readonly choices = choose('Players', [['1', '1 Player'], ['2', '2 Players']], this.chosen === 2 ? '2' : '1', (players) => {
    this.chosen = Number(players);
    this.store.save('players', this.chosen);
  });

  constructor () {
    super({ name: 'Backhand', prefix: PREFIX, styles, countIn: true });
    this.renderer.canvas.role = 'img';
    this.renderer.canvas.ariaLabel = 'Backhand court';
    this.renderer.canvas.addEventListener('click', () => { this.holdMouse(); });
    this.page.querySelector('header')?.append(this.heldLabel);
    this.page.append(this.renderer.canvas);
  }

  protected newGame (): void {
    this.players = this.chosen;
    this.game = new Game();
    this.computer = new Computer();
  }

  protected setPlaying (playing: boolean): void {
    cancelAnimationFrame(this.request); // or resuming before it's due would run two loops
    if (playing) {
      this.lastFrame = performance.now();
      this.unplayed = 0;
      this.holdMouse();
      this.request = requestAnimationFrame(this.frame);
    } else {
      this.input.releaseAll(); // not when play starts, as keys may be held from the count
      this.mouse.release();
    }
  }

  protected startCount (): void {
    this.holdMouse(); // the browser wants a click for it, so it can't wait for the count
  }

  protected helpContent (): Content {
    return [HELP];
  }

  protected creditsContent (): Content {
    return credits();
  }

  protected pauseContent (): Content {
    return this.helpContent();
  }

  protected listen (signal: AbortSignal): void {
    this.mouse.listen(signal);
    window.addEventListener('keyup', ({ code }) => { this.input.release(code); }, { signal });
    window.addEventListener('pointerdown', this.onPointer, { signal });
    window.addEventListener('pointermove', this.onPointer, { signal });
    window.addEventListener('blur', this.pause, { signal });
    const resizing = new ResizeObserver(this.turn);
    resizing.observe(this);
    signal.addEventListener('abort', () => { resizing.disconnect(); });
    this.turn();
  }

  protected keyDown (event: KeyboardEvent): void {
    if (event.key === 'p' || event.key === 'P') {
      this.pause();
      return;
    }
    if (event.code.startsWith('Arrow')) {
      event.preventDefault(); // no scrolling
    }
    this.input.press(event.code, this.renderer.turned);
  }

  /** Stands the court on end in a tall box, such as a phone held upright */
  private readonly turn = (): void => {
    const turned = this.clientHeight > this.clientWidth;
    if (turned !== this.renderer.turned) {
      this.pause(); // it's not where it was
      this.renderer.turned = turned;
      this.page.classList.toggle('turned', turned);
      this.renderer.draw(this.game);
    }
  };

  /** Two players are both on the keyboard, or touching */
  private holdMouse (): void {
    if ((this.state === 'playing' || this.state === 'counting') && this.players === 1) {
      this.mouse.hold();
    }
  }

  // A held mouse moves the paddle by how far it goes, and a free one from anywhere on the page. A finger has to start on the game.
  private readonly onPointer = (event: PointerEvent): void => {
    if (this.state !== 'playing') {
      return;
    }
    if (this.mouse.held) {
      const { width, height } = this.renderer.canvas.getBoundingClientRect();
      const moved = this.renderer.turned ? event.movementX / width : event.movementY / height;
      this.game.placePaddle(LEFT, this.game.paddles[LEFT] + moved * HEIGHT);
    } else if (event.pointerType === 'mouse' || event.composedPath().includes(this)) {
      this.input.point(event, this.renderer.canvas.getBoundingClientRect(), this.game, this.players, this.renderer.turned);
    }
  };

  private readonly frame = (now: number): void => {
    if (this.state !== 'playing') {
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

  private showWinner (): void {
    const leftWon = this.game.winner === LEFT;
    const title = this.players === 1
      ? (leftWon ? 'You win!' : 'Computer wins')
      : `${this.renderer.turned ? (leftWon ? 'Bottom' : 'Top') : (leftWon ? 'Left' : 'Right')} player wins!`;
    this.finish(title, { note: this.game.score.join(' – ') });
  }
}

customElements.define('backhand-game', BackhandGame);
