# Wordle

Guess the five-letter word in six tries.

![Wordle](screenshot.webp)

## Put it on your site

Unzip the [latest release](https://github.com/dbulk/wordle/releases/latest) into a folder on your site and frame it:

```html
<iframe src="/wordle/" title="Wordle" width="100%" height="700"></iframe>
```

It fits whatever size the frame is and follows the light or dark setting. The game in progress and stats are kept in `localStorage` under `wordle:`.

## Development

`npm install`, then `npm start` to play it, `npm test` and `npm run lint` to check it, and `npm run build` to write it to `dist/`. Pushing a version tag publishes a release.

## License

[MIT](LICENSE)
