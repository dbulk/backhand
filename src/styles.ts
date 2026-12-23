export default `
/* Fills the box it's given, and measures itself by it */
:host {
  display: block;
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
