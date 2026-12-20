# Backhand

Two paddles and a ball, against the computer or a friend.

![Backhand](screenshot.webp)

## Put it on your site

Unzip the [latest release](https://github.com/dbulk/backhand/releases/latest) into a folder on your site and frame it:

```html
<iframe src="/backhand/" title="Backhand" width="100%" height="700"></iframe>
```

It fits whatever size the frame is. The sound setting is kept in `localStorage` as `backhand-muted`.

### Volume

By itself the game has its own sound controls. A page that frames it can set the volume instead: the game says so when it starts, and takes a volume from 0 to 1 whenever the page sends one.

```js
const frame = document.querySelector('iframe');
addEventListener('message', ({ source, data }) => {
  if (source === frame.contentWindow && data?.type === 'game:uses' && data.services.includes('volume')) {
    source.postMessage({ type: 'host:volume', volume: 0.5 }, '*');
  }
});
```

## Development

`npm install`, then `npm start` to play it, `npm test` and `npm run lint` to check it, and `npm run build` to write it to `dist/`. Pushing a version tag publishes a release.

## License

[MIT](LICENSE)
