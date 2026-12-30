# Changelog

## v0.5.0 - 2026-12-29

- Credits links to the game's code, its license and what it's made with, each in a new tab
- For sites: your logo goes on the credits page, with `credits-logo` and `credits-logo-dark`. `byline-logo` and `byline-logo-dark` are gone

## v0.4.1 - 2026-12-24

- On a phone held upright, the court stands on end with your paddle at the bottom. Sideways, it takes the whole height
- Menu, on the pause screen, goes back to the start screen, where you can resume
- For sites: the game fires `startopen` and `startclose` as its start screen opens and closes, so your page can make room for the play

## v0.4.0 - 2026-12-24

- Full screen is bigger: the court takes the whole height of a wide screen, with sharper drawing, and the buttons and text are larger to match

## v0.3.1 - 2026-12-23

- The pause screen says how to play, and the sound can be changed from it
- For sites: set `byline` or `byline-logo` to put your name or logo on the start screen. It no longer says who made the game, which is under Credits

## v0.3.0 - 2026-12-22

- After a pause, a 3, 2, 1 shows over the court before play carries on, so you can see where the ball is
- The game opens on a start screen, with a rally going on behind it. Choose 1 or 2 players there, and it remembers. How to play and credits open inside it

## v0.2.0 - 2026-12-22

- Playing by mouse against the computer, the game holds on to the pointer again, so you can't lose it off the edge. It now says so on screen: press Esc to release it and pause, or P to stay in full screen
- For sites: removing the game from the page also stops its audio
- Pausing and resuming very quickly no longer makes the game draw everything twice

## v0.1.2 - 2026-12-21

- The game has its own icon for browser tabs and home screens

## v0.1.1 - 2026-12-21

- Playing by mouse, the pointer is free again. The paddle follows it anywhere on the page, and you can click Pause

## v0.1.0 - 2026-12-20

- Playing by mouse, the pointer stays with the game, so the paddle can't slip away off the edge. Escape lets go and pauses
- For sites: the game is an element, `<backhand-game>`, to put straight into a page, and its volume is set with an attribute

## v0.0.6 - 2026-12-20

- A new look: a tennis court at night, with a round ball that leaves a trail and a color for each player
- Softer sounds
