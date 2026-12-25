import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Game, HEIGHT, LEFT, RIGHT } from '../src/game.ts';
import { Input } from '../src/input.ts';

const field = { left: 100, top: 50, width: 300, height: 400 } as DOMRect;
const touch = (clientX: number, clientY: number): PointerEvent => ({ clientX, clientY, pointerType: 'touch' }) as PointerEvent;

test('on a turned court, each player touches their own end, and across is up and down', () => {
  const game = new Game();
  const input = new Input();
  input.point(touch(250, 440), field, game, 2, true);
  assert.equal(game.paddles[LEFT], HEIGHT / 2);
  input.point(touch(190, 60), field, game, 2, true);
  assert.equal(game.paddles[RIGHT], HEIGHT * 0.3);
  assert.equal(game.paddles[LEFT], HEIGHT / 2);
});

test('on a turned court, left and right move the paddle too, until let go', () => {
  const input = new Input();
  input.press('ArrowRight', true);
  assert.equal(input.control(LEFT, 1), 1);
  input.release('ArrowRight');
  assert.equal(input.control(LEFT, 1), 0);
  input.press('ArrowRight');
  assert.equal(input.control(LEFT, 1), 0);
});
