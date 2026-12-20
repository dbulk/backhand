import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ballColor } from '../src/renderer.ts';

test('the ball goes from white to red over a long rally, and stays there', () => {
  assert.equal(ballColor(0), 'hsl(60 100% 100%)');
  assert.equal(ballColor(20), 'hsl(30 100% 80%)');
  assert.equal(ballColor(40), 'hsl(0 100% 60%)');
  assert.equal(ballColor(100), ballColor(40));
});
