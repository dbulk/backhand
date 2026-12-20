import { HEIGHT, LEFT, RIGHT, type Game, type Side } from './game.ts';

// By position on the keyboard, so that W and S work on any layout
const W_AND_S = { up: 'KeyW', down: 'KeyS' };
const ARROWS = { up: 'ArrowUp', down: 'ArrowDown' };

/** Keys for both paddles, plus the mouse (one player) or touch */
export class Input {
  private readonly held = new Set<string>();

  press (code: string): void { this.held.add(code); }
  release (code: string): void { this.held.delete(code); }
  releaseAll (): void { this.held.clear(); }

  control (side: Side, players: number): number {
    const own = side === LEFT ? W_AND_S : ARROWS;
    const keys = players === 1 ? [W_AND_S, ARROWS] : [own];
    const isHeld = (way: 'up' | 'down'): boolean => keys.some((pair) => this.held.has(pair[way]));
    return Number(isHeld('down')) - Number(isHeld('up'));
  }

  /** Puts a paddle level with the pointer. With two players, each touches their own half. */
  point (event: PointerEvent, field: DOMRect, game: Game, players: number): void {
    if (players === 2 && event.pointerType === 'mouse') {
      return; // Both are on the keyboard, and a nudged mouse shouldn't move a paddle
    }
    const onRight = event.clientX > field.left + field.width / 2;
    const side = players === 2 && onRight ? RIGHT : LEFT;
    game.placePaddle(side, (event.clientY - field.top) / field.height * HEIGHT);
  }
}
