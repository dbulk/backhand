export const WIDTH = 800;
export const HEIGHT = 600;
export const BALL_SIZE = 12;
export const PADDLE_WIDTH = 12;
export const PADDLE_HEIGHT = 80;
export const PADDLE_INSET = 40;
export const PADDLE_SPEED = 520;
export const WINNING_SCORE = 11;

const START_SPEED = 420;
const MAX_SPEED = 960;
const SPEED_UP = 1.06; // per paddle hit
const MAX_BOUNCE = Math.PI / 3;
const MAX_SERVE = Math.PI / 7;
const SERVE_DELAY = 0.9;

export const LEFT = 0;
export const RIGHT = 1;
export type Side = typeof LEFT | typeof RIGHT;
export type GameEvent = 'paddle' | 'wall' | 'score';

const clamp = (value: number, min: number, max: number): number => Math.min(max, Math.max(min, value));

/** The rules and physics. Positions are centers, in field units; time is in seconds. */
export class Game {
  readonly score: [number, number] = [0, 0];
  readonly paddles: [number, number] = [HEIGHT / 2, HEIGHT / 2];
  ball = { x: WIDTH / 2, y: HEIGHT / 2, vx: 0, vy: 0 };
  hits = 0; // by paddles since the serve
  private serveIn = SERVE_DELAY;
  private readonly random: () => number;

  constructor (random: () => number = Math.random) {
    this.random = random;
    this.serve(random() < 0.5 ? LEFT : RIGHT);
  }

  get winner (): Side | null {
    const side = this.score.findIndex((points) => points >= WINNING_SCORE);
    return side === -1 ? null : side as Side;
  }

  placePaddle (side: Side, y: number): void {
    this.paddles[side] = clamp(y, PADDLE_HEIGHT / 2, HEIGHT - PADDLE_HEIGHT / 2);
  }

  /** Moves everything on by dt. Each control runs from -1 (full speed up) to 1 (full speed down). */
  step (dt: number, controls: readonly [number, number]): GameEvent | null {
    if (this.winner !== null) {
      return null;
    }
    for (const side of [LEFT, RIGHT] as const) {
      this.placePaddle(side, this.paddles[side] + clamp(controls[side], -1, 1) * PADDLE_SPEED * dt);
    }
    if (this.serveIn > 0) {
      this.serveIn -= dt;
      return null;
    }

    const { ball } = this;
    const fromX = ball.x;
    ball.x += ball.vx * dt;
    ball.y += ball.vy * dt;
    const bounced = this.bounceOffWalls();
    if (this.bounceOffPaddle(fromX)) {
      return 'paddle';
    }
    if (ball.x < -BALL_SIZE || ball.x > WIDTH + BALL_SIZE) {
      const scorer = ball.x < 0 ? RIGHT : LEFT;
      this.score[scorer]++;
      this.serve(scorer === LEFT ? RIGHT : LEFT);
      return 'score';
    }
    return bounced ? 'wall' : null;
  }

  private serve (toward: Side): void {
    const angle = (this.random() * 2 - 1) * MAX_SERVE;
    this.ball = { x: WIDTH / 2, y: HEIGHT / 2, vx: 0, vy: 0 };
    this.launch(START_SPEED, angle, toward === LEFT ? -1 : 1);
    this.hits = 0;
    this.serveIn = SERVE_DELAY;
  }

  private launch (speed: number, angle: number, direction: 1 | -1): void {
    this.ball.vx = Math.cos(angle) * speed * direction;
    this.ball.vy = Math.sin(angle) * speed;
  }

  private bounceOffWalls (): boolean {
    const { ball } = this;
    const top = BALL_SIZE / 2;
    const bottom = HEIGHT - BALL_SIZE / 2;
    if (ball.y >= top && ball.y <= bottom) {
      return false;
    }
    const wall = ball.y < top ? top : bottom;
    ball.y = 2 * wall - ball.y;
    ball.vy = -ball.vy;
    return true;
  }

  /** Checks whether the ball crossed the front of a paddle, so that a fast ball can't skip through */
  private bounceOffPaddle (fromX: number): boolean {
    const { ball } = this;
    const side = ball.vx < 0 ? LEFT : RIGHT;
    const reach = PADDLE_INSET + PADDLE_WIDTH + BALL_SIZE / 2;
    const front = side === LEFT ? reach : WIDTH - reach;
    const crossed = side === LEFT ? fromX > front && ball.x <= front : fromX < front && ball.x >= front;
    const offset = (ball.y - this.paddles[side]) / ((PADDLE_HEIGHT + BALL_SIZE) / 2);
    if (!crossed || Math.abs(offset) > 1) {
      return false;
    }
    // Where the ball meets the paddle sets its angle: flat off the middle, steep off the ends
    const speed = Math.min(MAX_SPEED, Math.hypot(ball.vx, ball.vy) * SPEED_UP);
    ball.x = front;
    this.hits++;
    this.launch(speed, offset * MAX_BOUNCE, side === LEFT ? 1 : -1);
    return true;
  }
}
