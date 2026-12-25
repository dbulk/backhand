const styles = `
/* Always dark */
:host {
  --bg: #0c1a33;
  --fg: #f2f2f2;
  --line: #3d4043;
  --key: #45494d;
  background: #17181a;
}
/* As wide as its height leaves room for */
.page { width: min(100%, max(calc(320 * var(--px)), calc((100cqh - calc(74 * var(--px))) * 4 / 3))); margin: 0 auto; padding: calc(10 * var(--px)); }
/* Or stood on end, to the edges */
.turned.page { width: min(100%, max(calc(240 * var(--px)), (100cqh - calc(58 * var(--px))) * 3 / 4)); padding: calc(10 * var(--px)) 0 0; }
.turned header { padding: 0 calc(10 * var(--px)); }
header { margin-bottom: calc(10 * var(--px)); }

/* While the game holds the mouse, nothing can be clicked, so this takes the place of the buttons */
.held { display: none; margin: 0; min-height: calc(38 * var(--px)); align-content: center; font-size: calc(14 * var(--px)); text-align: right; }
.holding .held { display: block; }
.holding header button { display: none; }
kbd { padding: 1px calc(6 * var(--px)); border: 1px solid currentcolor; border-radius: calc(4 * var(--px)); font: 600 calc(12 * var(--px)) system-ui, sans-serif; }

canvas {
  display: block;
  width: 100%;
  border: 1px solid var(--line);
  touch-action: none;
  user-select: none;
  -webkit-user-select: none;
}
.playing canvas { cursor: none; }

/* In a wide box the name and buttons go beside the play, which gets the whole height */
@container (min-aspect-ratio: 17/10) {
  .page { width: calc(100cqh * 4 / 3); padding: 0; }
  header {
    position: absolute;
    inset: calc(12 * var(--px)) calc(12 * var(--px)) auto;
    display: grid;
    grid-template-columns: 1fr auto;
    align-items: start;
    margin: 0;
    pointer-events: none;
  }
  header h1 { grid-row: 1 / 9; }
  header button { grid-column: 2; pointer-events: auto; }
  .held { grid-column: 2; width: min-content; min-width: calc(100 * var(--px)); }
  canvas { border-block: 0; }
}

.start { --go: #5fe3c0; --on-go: #06251d; --veil: rgb(8 18 40 / .8); }
.start canvas { border: 0; }
.start button { background: #33507f; }
.start .play, .start [aria-pressed=true] { background: var(--go); color: var(--on-go); }
.start h1 svg { width: min(80cqw, 104cqh); filter: drop-shadow(0 .8cqh 0 #2f6fbd); }
`;
export default styles;
