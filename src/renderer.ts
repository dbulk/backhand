import {
  BALL_SIZE, HEIGHT, LEFT, PADDLE_HEIGHT, PADDLE_INSET, PADDLE_WIDTH, RIGHT, WIDTH, type Game
} from './game.ts';

const MIN_RESOLUTION = 2; // canvas pixels per field unit. It's more where it's shown larger, to stay sharp.
const HOTTEST = 40; // paddle hits, well past the ball's top speed, so that long rallies keep changing

const SIDELINE = 60; // from the top and bottom
const SERVICE_LINE = 210; // from the net
const SCORE_Y = 135;
const TRAIL = 90; // length, in field units
const TRAIL_SPACING = 3;

const COURT = '#17376b';
const ALLEY = '#122c57';
const LINES = 'rgb(255 255 255 / .22)';
const NET = 'rgb(255 255 255 / .5)';
const SCORE = 'rgb(255 255 255 / .3)';
const PADDLES = ['#5fe3c0', '#c9a6ff'] as const; // clear of the ball's white to red

interface Point { x: number, y: number }

/** The ball warms up over a rally, from white through pale orange to red */
export function ballColor (hits: number): string {
  const heat = Math.min(1, hits / HOTTEST);
  return `hsl(${60 - 60 * heat} 100% ${100 - 40 * heat}%)`;
}

const distance = (a: Point, b: Point): number => Math.hypot(a.x - b.x, a.y - b.y);

export class Renderer {
  readonly canvas = document.createElement('canvas');
  private readonly context: CanvasRenderingContext2D;
  private ball: Point | undefined;
  /** Whether the court stands on end, for a box that's taller than wide, with the left paddle at the bottom */
  turned = false;
  private trail: Point[] = []; // where the ball has been, newest first

  constructor () {
    const context = this.canvas.getContext('2d');
    if (context === null) {
      throw new Error('This browser has no 2D canvas');
    }
    this.context = context;
    this.fit();
  }

  private fit (): void {
    const [across, down] = this.turned ? [HEIGHT, WIDTH] : [WIDTH, HEIGHT];
    const resolution = Math.max(MIN_RESOLUTION, this.canvas.clientWidth * window.devicePixelRatio / across);
    const width = Math.round(across * resolution);
    const height = Math.round(down * resolution);
    if (this.canvas.width !== width || this.canvas.height !== height) {
      this.canvas.width = width;
      this.canvas.height = height;
    }
    if (this.turned) {
      this.context.setTransform(0, -resolution, resolution, 0, 0, height);
    } else {
      this.context.setTransform(resolution, 0, 0, resolution, 0, 0);
    }
  }

  draw (game: Game, showScore = true): void {
    this.fit();
    this.drawCourt();
    if (showScore) {
      this.drawScore(game.score[LEFT], WIDTH / 2 - SERVICE_LINE / 2);
      this.drawScore(game.score[RIGHT], WIDTH / 2 + SERVICE_LINE / 2);
    }
    this.drawPaddle(PADDLE_INSET, game.paddles[LEFT], PADDLES[LEFT]);
    this.drawPaddle(WIDTH - PADDLE_INSET - PADDLE_WIDTH, game.paddles[RIGHT], PADDLES[RIGHT]);

    this.context.fillStyle = ballColor(game.hits);
    this.followBall(game.ball);
    this.drawTrail();
    this.drawDot(game.ball, BALL_SIZE / 2);
  }

  private drawCourt (): void {
    const { context } = this;
    context.fillStyle = ALLEY;
    context.fillRect(0, 0, WIDTH, HEIGHT);
    context.fillStyle = COURT;
    context.fillRect(0, SIDELINE, WIDTH, HEIGHT - 2 * SIDELINE);

    context.fillStyle = LINES;
    for (const y of [SIDELINE, HEIGHT - SIDELINE]) {
      context.fillRect(0, y - 1, WIDTH, 2);
    }
    for (const x of [WIDTH / 2 - SERVICE_LINE, WIDTH / 2 + SERVICE_LINE]) {
      context.fillRect(x - 1, SIDELINE + 1, 2, HEIGHT - 2 * SIDELINE - 2);
    }
    context.fillRect(WIDTH / 2 - SERVICE_LINE + 1, HEIGHT / 2 - 1, 2 * SERVICE_LINE - 2, 2);
    context.fillStyle = NET;
    context.fillRect(WIDTH / 2 - 1.5, 0, 3, HEIGHT);
  }

  private drawPaddle (x: number, y: number, color: string): void {
    const { context } = this;
    context.fillStyle = color;
    context.beginPath();
    context.roundRect(x, y - PADDLE_HEIGHT / 2, PADDLE_WIDTH, PADDLE_HEIGHT, PADDLE_WIDTH / 2);
    context.fill();
  }

  private drawScore (score: number, x: number): void {
    const { context } = this;
    context.fillStyle = SCORE;
    context.font = '600 80px system-ui, sans-serif';
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.save();
    context.translate(x, SCORE_Y);
    if (this.turned) {
      context.rotate(Math.PI / 2); // the right way up again
    }
    context.fillText(String(score), 0, 0);
    context.restore();
  }

  /** Each serve is a new ball, which starts a new trail */
  private followBall (ball: Point): void {
    if (ball !== this.ball) {
      this.ball = ball;
      this.trail = [];
    }
    this.trail.unshift({ x: ball.x, y: ball.y });
    let length = 0;
    const end = this.trail.findIndex((point, i) => {
      length += i === 0 ? 0 : distance(this.trail[i - 1], point);
      return length > TRAIL;
    });
    if (end !== -1) {
      this.trail.length = end + 1;
    }
  }

  /** Evenly spaced dots, so that the trail looks the same at any frame rate */
  private drawTrail (): void {
    const { context, trail } = this;
    let travelled = 0; // from the ball to the start of this piece
    let next = TRAIL_SPACING;
    for (let i = 1; i < trail.length; i++) {
      const from = trail[i - 1];
      const to = trail[i];
      const length = distance(from, to);
      for (; next <= travelled + length && next < TRAIL; next += TRAIL_SPACING) {
        const along = (next - travelled) / length;
        const left = 1 - next / TRAIL;
        context.globalAlpha = 0.16 * left;
        this.drawDot({ x: from.x + (to.x - from.x) * along, y: from.y + (to.y - from.y) * along },
          BALL_SIZE / 2 * (0.4 + 0.6 * left));
      }
      travelled += length;
    }
    context.globalAlpha = 1;
  }

  private drawDot ({ x, y }: Point, radius: number): void {
    this.context.beginPath();
    this.context.arc(x, y, radius, 0, 2 * Math.PI);
    this.context.fill();
  }
}
