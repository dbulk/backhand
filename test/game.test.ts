import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Computer } from '../src/computer.ts';
import { Game, HEIGHT, LEFT, PADDLE_HEIGHT, RIGHT, WIDTH, WINNING_SCORE, type GameEvent } from '../src/game.ts';

const STEP = 1 / 240;
const still = [0, 0] as const;

/** A game whose ball is already in play */
function rally (ball: Partial<Game['ball']>): Game {
  const game = new Game(() => 0.5);
  for (let i = 0; i < 240; i++) {
    game.step(STEP, still);
  }
  game.ball = { x: WIDTH / 2, y: HEIGHT / 2, vx: 0, vy: 0, ...ball };
  return game;
}

function nextEvent (game: Game): GameEvent {
  for (let i = 0; i < 10_000; i++) {
    const event = game.step(STEP, still);
    if (event !== null) {
      return event;
    }
  }
  throw new Error('nothing happened');
}

test('the ball waits before a serve', () => {
  const game = new Game();
  game.step(STEP, still);
  assert.equal(game.ball.x, WIDTH / 2);
});

test('paddles stop at the edges', () => {
  const game = new Game();
  for (let i = 0; i < 1000; i++) {
    game.step(STEP, [-1, 1]);
  }
  assert.deepEqual(game.paddles, [PADDLE_HEIGHT / 2, HEIGHT - PADDLE_HEIGHT / 2]);
});

test('the ball bounces off the walls', () => {
  const game = rally({ vy: -400 });
  assert.equal(nextEvent(game), 'wall');
  assert.equal(game.ball.vy, 400);
});

test('both paddles return the ball faster', () => {
  for (const vx of [-400, 400]) {
    const game = rally({ vx });
    assert.equal(nextEvent(game), 'paddle');
    assert.equal(Math.sign(game.ball.vx), -Math.sign(vx));
    assert.ok(Math.abs(game.ball.vx) > 400);
    assert.equal(game.hits, 1);
  }
});

test('the ball leaves at an angle set by where it meets the paddle', () => {
  for (const [paddleY, direction] of [[HEIGHT / 2 + 30, -1], [HEIGHT / 2, 0], [HEIGHT / 2 - 30, 1]]) {
    const game = rally({ vx: -400 });
    game.placePaddle(LEFT, paddleY);
    nextEvent(game);
    assert.equal(Math.sign(game.ball.vy), direction);
  }
});

test('a missed ball scores, and is served to whoever missed', () => {
  const game = rally({ vx: -400 });
  game.hits = 5;
  game.placePaddle(LEFT, 0);
  assert.equal(nextEvent(game), 'score');
  assert.deepEqual(game.score, [0, 1]);
  assert.equal(game.hits, 0);
  assert.ok(game.ball.vx < 0);
});

test('play stops at the winning score', () => {
  const game = rally({ vx: 400 });
  game.placePaddle(RIGHT, 0);
  game.score[LEFT] = WINNING_SCORE - 1;
  nextEvent(game);
  assert.equal(game.winner, LEFT);
  const { x } = game.ball;
  for (let i = 0; i < 1000; i++) {
    game.step(STEP, still);
  }
  assert.equal(game.ball.x, x);
});

test('the computer beats an idle player but loses to steep shots', () => {
  const play = (aim: number | null): Game => {
    const game = new Game();
    const computer = new Computer();
    for (let i = 0; i < 3600 / STEP && game.winner === null; i++) {
      if (aim !== null) {
        game.placePaddle(LEFT, game.ball.y + aim);
      }
      game.step(STEP, [0, computer.control(game, STEP)]);
    }
    return game;
  };
  assert.equal(play(null).winner, RIGHT);
  assert.equal(play(PADDLE_HEIGHT * 0.45).winner, LEFT);
});
