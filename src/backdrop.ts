import { Scene } from '@dbulk/game-shell';
import { Computer } from './computer.ts';
import { Game, HEIGHT, LEFT, PADDLE_SPEED, WIDTH } from './game.ts';
import { Renderer } from './renderer.ts';

const STILL = 3; // seconds in, with the ball in play
const STEP = 1 / 240;
const PACE = 0.6; // of a real game's, to stay in the background
const REACH = 28; // how far from the middle of the left paddle the ball lands, so that rallies vary

/** The computer playing itself behind the start screen */
export function makeRally (): Scene {
  const renderer = new Renderer();
  const computer = new Computer();
  let game = new Game();
  let played = 0;

  const step = (): void => {
    const target = game.ball.vx < 0 ? game.ball.y + Math.sin(played * 1.3) * REACH : HEIGHT / 2;
    const left = (target - game.paddles[LEFT]) / (PADDLE_SPEED * STEP);
    game.step(STEP, [left, computer.control(game, STEP)]);
    if (game.winner !== null) {
      game = new Game();
    }
  };

  return new Scene(STILL, (context, width, height, time) => {
    for (; played < time * PACE; played += STEP) {
      step();
    }
    renderer.draw(game, false);
    const scale = Math.max(width / WIDTH, height / HEIGHT); // covers the box
    const [across, down] = [WIDTH * scale, HEIGHT * scale];
    context.drawImage(renderer.canvas, (width - across) / 2, (height - down) / 2, across, down);
    context.fillStyle = 'rgb(8 18 40 / .5)'; // so the text stands out
    context.fillRect(0, 0, width, height);
  });
}
