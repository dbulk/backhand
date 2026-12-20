import {
  BALL_SIZE, HEIGHT, LEFT, PADDLE_HEIGHT, PADDLE_INSET, PADDLE_WIDTH, RIGHT, WIDTH, type Game
} from './game.ts';

const RESOLUTION = 2; // canvas pixels per field unit, to stay sharp on dense screens
const DIGIT_PIXEL = 14;
const HOTTEST = 40; // paddle hits, well past the ball's top speed, so that long rallies keep changing

// 3 by 5 pixels, row by row
const DIGITS = [
  '111101101101111', '010010010010010', '111001111100111', '111001111001111', '101101111001001',
  '111100111001111', '111100111101111', '111001001001001', '111101111101111', '111101111001111'
];

/** The ball warms up over a rally, from white through pale orange to red */
export function ballColor (hits: number): string {
  const heat = Math.min(1, hits / HOTTEST);
  return `hsl(${60 - 60 * heat} 100% ${100 - 40 * heat}%)`;
}

export class Renderer {
  readonly canvas = document.createElement('canvas');
  private readonly context: CanvasRenderingContext2D;

  constructor () {
    this.canvas.width = WIDTH * RESOLUTION;
    this.canvas.height = HEIGHT * RESOLUTION;
    const context = this.canvas.getContext('2d');
    if (context === null) {
      throw new Error('This browser has no 2D canvas');
    }
    context.scale(RESOLUTION, RESOLUTION);
    this.context = context;
  }

  draw (game: Game): void {
    const { context } = this;
    context.fillStyle = '#000';
    context.fillRect(0, 0, WIDTH, HEIGHT);

    context.fillStyle = '#777';
    for (let y = 10; y < HEIGHT; y += 30) {
      context.fillRect(WIDTH / 2 - 2, y, 4, 16);
    }
    this.drawScore(game.score[LEFT], WIDTH / 4);
    this.drawScore(game.score[RIGHT], WIDTH * 3 / 4);

    context.fillStyle = '#fff';
    this.drawPaddle(PADDLE_INSET, game.paddles[LEFT]);
    this.drawPaddle(WIDTH - PADDLE_INSET - PADDLE_WIDTH, game.paddles[RIGHT]);
    context.fillStyle = ballColor(game.hits);
    context.fillRect(game.ball.x - BALL_SIZE / 2, game.ball.y - BALL_SIZE / 2, BALL_SIZE, BALL_SIZE);
  }

  private drawPaddle (x: number, y: number): void {
    this.context.fillRect(x, y - PADDLE_HEIGHT / 2, PADDLE_WIDTH, PADDLE_HEIGHT);
  }

  private drawScore (score: number, centerX: number): void {
    const digits = [...String(score)];
    const left = centerX - (digits.length * 4 - 1) * DIGIT_PIXEL / 2;
    digits.forEach((digit, position) => {
      [...DIGITS[Number(digit)]].forEach((pixel, i) => {
        if (pixel === '1') {
          const x = left + (position * 4 + i % 3) * DIGIT_PIXEL;
          const y = 40 + Math.floor(i / 3) * DIGIT_PIXEL;
          this.context.fillRect(x, y, DIGIT_PIXEL, DIGIT_PIXEL);
        }
      });
    });
  }
}
