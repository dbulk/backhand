# Backhand

Two paddles and a ball, against the computer or a friend.

![Backhand](screenshot.webp)

## Put it on your site

Unzip the [latest release](https://github.com/dbulk/backhand/releases/latest) into a folder on your site, load its script, and put the game where you want it:

```html
<script type="module" src="/backhand/backhand.js"></script>
<backhand-game style="height: 700px"></backhand-game>
```

It fills the box it's given, so give it a height. The `index.html` in the folder plays it on a page of its own. `icon.svg` and `apple-touch-icon.png` are the game's icons, for your pages to use. The sound setting is kept in `localStorage` as `backhand-muted`, and the number of players as `backhand-players`.

While one player plays by mouse, the game holds on to the pointer so the paddle can't be lost off the edge, and shows that Escape releases it, which also pauses. Where the browser won't allow that, as in a frame without `allow="pointer-lock"`, the paddle follows the pointer anywhere on the page.

### Your name or logo

Set `byline` for a text under the game's name, and `credits-logo` for a logo on the credits page. With `credits-logo-dark` too, it shows whichever logo suits its background:

```html
<backhand-game byline="by Us" credits-logo="/logo.svg"></backhand-game>
```

### Sound

By itself the game has its own sound button. Set `effects-volume`, from 0 to 1, and it uses that and hides its button. The element's `channels` property lists the sounds it has, `['effects']` here.

```js
document.querySelector('backhand-game').setAttribute('effects-volume', '0.5');
```

## Development

`npm install`, then `npm start` to play it, `npm test` and `npm run lint` to check it, and `npm run build` to write it to `dist/`. Pushing a version tag publishes a release.

## License

[MIT](LICENSE)

The logo's lettering is from Racing Sans One by Impallari Type, under the SIL Open Font License.
