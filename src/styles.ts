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
.page { width: min(100%, max(320px, calc((100cqh - 74px) * 4 / 3))); margin: 0 auto; padding: 10px; }
header { margin-bottom: 10px; }

/* While the game holds the mouse, nothing can be clicked, so this takes the place of the buttons */
.held { display: none; margin: 0; min-height: 38px; align-content: center; font-size: 14px; text-align: right; }
.holding .held { display: block; }
.holding header button { display: none; }
kbd { padding: 1px 6px; border: 1px solid currentcolor; border-radius: 4px; font: 600 12px system-ui, sans-serif; }

canvas {
  display: block;
  width: 100%;
  border: 1px solid var(--line);
  touch-action: none;
  user-select: none;
  -webkit-user-select: none;
}
.playing canvas { cursor: none; }

.start { --go: #5fe3c0; --on-go: #06251d; --veil: rgb(8 18 40 / .8); }
.start canvas { border: 0; }
.start button { background: #33507f; }
.start .play, .start [aria-pressed=true] { background: var(--go); color: var(--on-go); }
.start h1 svg { width: min(80cqw, 104cqh); filter: drop-shadow(0 .8cqh 0 #2f6fbd); }
`;
export default styles;
