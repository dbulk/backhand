import { HEIGHT, PADDLE_HEIGHT, PADDLE_SPEED, RIGHT, type Game } from './game.ts';

const TOP_SPEED = 0.65; // of a player's paddle speed, so that steep shots can beat it

/** Plays the right paddle: follows an approaching ball, and drifts back to the middle after a hit */
export class Computer {
  private aim = 0;
  private approaching = false;
  private readonly random: () => number;

  constructor (random: () => number = Math.random) {
    this.random = random;
  }

  control (game: Game, dt: number): number {
    const approaching = game.ball.vx > 0;
    if (approaching && !this.approaching) {
      // A new part of the paddle to hit with each time, so that its returns vary
      this.aim = (this.random() - 0.5) * PADDLE_HEIGHT * 0.9;
    }
    this.approaching = approaching;
    const target = approaching ? game.ball.y + this.aim : HEIGHT / 2;
    const control = (target - game.paddles[RIGHT]) / (PADDLE_SPEED * dt);
    return Math.min(TOP_SPEED, Math.max(-TOP_SPEED, control));
  }
}
