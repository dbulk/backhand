import { HEIGHT, LEFT, RIGHT, type Game, type Side } from './game.ts';

// By position on the keyboard, so that W and S work on any layout
const W_AND_S = { up: 'KeyW', down: 'KeyS' };
const ARROWS = { up: 'ArrowUp', down: 'ArrowDown' };

// On a turned court, up and down are left and right
const TURNED: Partial<Record<string, string>> = { ArrowLeft: 'ArrowUp', ArrowRight: 'ArrowDown', KeyA: 'KeyW', KeyD: 'KeyS' };

/** Keys for both paddles, plus the mouse (one player) or touch */
export class Input {
  private readonly held = new Set<string>();

  press (code: string, turned = false): void { this.held.add(turned ? TURNED[code] ?? code : code); }
  release (code: string): void {
    this.held.delete(code);
    this.held.delete(TURNED[code] ?? code);
  }
  releaseAll (): void { this.held.clear(); }

  control (side: Side, players: number): number {
    const own = side === LEFT ? W_AND_S : ARROWS;
    const keys = players === 1 ? [W_AND_S, ARROWS] : [own];
    const isHeld = (way: 'up' | 'down'): boolean => keys.some((pair) => this.held.has(pair[way]));
    return Number(isHeld('down')) - Number(isHeld('up'));
  }

  /** Puts a paddle level with the pointer. With two players, each touches their own half. On a turned court, the left one is at the bottom. */
  point (event: PointerEvent, field: DOMRect, game: Game, players: number, turned = false): void {
    if (players === 2 && event.pointerType === 'mouse') {
      return; // Both are on the keyboard, and a nudged mouse shouldn't move a paddle
    }
    const onRight = turned ? event.clientY < field.top + field.height / 2 : event.clientX > field.left + field.width / 2;
    const side = players === 2 && onRight ? RIGHT : LEFT;
    game.placePaddle(side, (turned ? (event.clientX - field.left) / field.width : (event.clientY - field.top) / field.height) * HEIGHT);
  }
}
