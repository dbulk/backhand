export default `
/* Fills the box it's given, and measures itself by it */
:host {
  --bg: #0c1a33;
  --fg: #f2f2f2;
  display: block;
  position: relative;
  height: 100%;
  min-height: 240px;
  overflow: auto;
  container-type: size;
  background: #17181a;
  color: #f2f2f2;
  font-family: system-ui, sans-serif;
}
* { box-sizing: border-box; }
[hidden] { display: none !important; }

/* As wide as its height leaves room for */
.page { width: min(100%, max(320px, calc((100cqh - 74px) * 4 / 3))); margin: 0 auto; padding: 10px; }
header { display: flex; align-items: center; gap: 8px; margin-bottom: 10px; }
h1 { flex: 1; margin: 0; font-size: 22px; }

button {
  height: 38px;
  padding: 0 14px;
  border: 0;
  border-radius: 6px;
  background: #45494d;
  color: #f2f2f2;
  font: 600 15px system-ui, sans-serif;
  cursor: pointer;
  touch-action: manipulation;
}
button:disabled { opacity: .45; cursor: default; }
button:focus-visible { outline: 3px solid #4b8fe2; outline-offset: 2px; }
@media (hover: hover) { button:enabled:hover { filter: brightness(1.15); } }
.primary { background: #2f6fbd; color: #fff; }

/* While the game holds the mouse, nothing can be clicked, so this takes the place of the buttons */
.held { display: none; margin: 0; min-height: 38px; align-content: center; font-size: 14px; text-align: right; }
.holding .held { display: block; }
.holding header button { display: none; }
kbd { padding: 1px 6px; border: 1px solid currentcolor; border-radius: 4px; font: 600 12px system-ui, sans-serif; }

.stage { position: relative; }
canvas {
  display: block;
  width: 100%;
  border: 1px solid #3d4043;
  touch-action: none;
  user-select: none;
  -webkit-user-select: none;
}
.playing canvas { cursor: none; }

/* The count before play carries on. See-through, so it can't hide the ball. */
.count {
  position: absolute;
  inset: 0;
  z-index: 1;
  display: grid;
  place-items: center;
  color: rgb(255 255 255 / .15);
  font: 400 min(36cqw, 36cqh) system-ui, sans-serif;
  -webkit-text-stroke: 3px #fff;
  opacity: .6;
  filter: drop-shadow(0 0 3px rgb(0 0 0 / .7));
  pointer-events: none;
  user-select: none;
  -webkit-user-select: none;
}

/* The start screen. Every measure is of the box, so Play is in the same place in every game. */
.start {
  position: absolute;
  inset: 0;
  z-index: 2;
  overflow: hidden;
  background: var(--bg);
  color: var(--fg);
  text-align: center;
  user-select: none;
  -webkit-user-select: none;
}
.start canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
.main { position: absolute; inset: 0; }
.main[inert] { visibility: hidden; } /* under a page that's open */
.top {
  position: absolute;
  inset: 0 12px auto;
  height: 50cqh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2.5cqh;
}
.start h1 { flex: none; font-size: min(12cqw, 14cqh); line-height: 1; }
.start h1 svg { display: block; fill: currentColor; }
.top p { margin: 0; font-size: clamp(13px, 2.6cqh, 17px); opacity: .85; }
.play {
  --height: clamp(46px, 10cqh, 60px);
  position: absolute;
  top: 53cqh;
  left: calc(50% - 100px);
  width: 200px;
  height: var(--height);
  background: var(--go, var(--accent));
  color: var(--on-go, #fff);
  font-size: clamp(20px, 4cqh, 26px);
}
/* From Play down to the links */
.under {
  position: absolute;
  inset: calc(53cqh + clamp(46px, 10cqh, 60px)) 8px calc(2.5cqh + 48px);
  display: flex;
  flex-wrap: wrap;
  align-content: flex-start;
  justify-content: center;
  gap: 6px;
  padding-top: 2cqh;
  overflow: auto;
}
.choices { display: contents; }
.under button { min-height: 44px; padding: 0 14px; }
.under [aria-pressed=true] { background: var(--go, var(--accent)); color: var(--on-go, #fff); }
.links { position: absolute; inset: auto 8px 2.5cqh; display: flex; flex-wrap: wrap; justify-content: center; gap: 6px; }
.links button { min-height: 44px; padding: 0 12px; }
.sub {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 5cqh 16px;
  overflow: auto;
  background: var(--veil, var(--bg));
}
/* In the middle, or from the top if it's too long to fit */
.sub h2 { margin: auto 0 12px; font-size: 26px; }
.sub > p { max-width: 420px; margin: 0 0 16px; line-height: 1.5; white-space: pre-line; }
.sub .scores { width: min(288px, 100%); }
.sub > button { flex: none; min-height: 44px; margin-bottom: auto; padding: 0 14px; }
@container (max-height: 400px) {
  .links { bottom: 4px; }
  .links button, .under button { min-height: 36px; }
  .under { bottom: 42px; gap: 4px; padding-top: 4px; }
}
@container (max-width: 340px) {
  .links { gap: 4px; }
  .links button { padding: 0 7px; font-size: 14px; }
}
.start { --go: #5fe3c0; --on-go: #06251d; --veil: rgb(8 18 40 / .8); }
.start canvas { border: 0; }
.start button { background: #33507f; }
.start .play, .start [aria-pressed=true] { background: var(--go); color: var(--on-go); }
.start h1 svg { width: min(80cqw, 104cqh); filter: drop-shadow(0 .8cqh 0 #2f6fbd); }

.overlay {
  position: absolute;
  inset: 0;
  display: grid;
  place-content: center;
  justify-items: center;
  gap: 14px;
  padding: 12px;
  background: rgb(8 18 40 / .82);
  text-align: center;
}
h2 { margin: 0; font-size: 30px; }
.overlay p { margin: 0; color: #b9bdc1; font-size: 15px; line-height: 1.5; white-space: pre-line; }
.actions { display: flex; flex-wrap: wrap; justify-content: center; gap: 10px; }
@media (max-width: 480px) {
  .overlay { gap: 8px; }
  h2 { font-size: 22px; }
  .overlay p { font-size: 13px; }
}
`;
