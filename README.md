# FiveSix

Guess the five-letter word in six tries.

![FiveSix](screenshot.webp)

## Put it on your site

Unzip the [latest release](https://github.com/dbulk/fivesix/releases/latest) into a folder on your site and frame it:

```html
<iframe src="/fivesix/" title="FiveSix" width="100%" height="700"></iframe>
```

It fits whatever size the frame is and follows the light or dark setting. The game in progress and stats are kept in `localStorage` under `fivesix:`.

## Development

`npm install`, then `npm start` to play it, `npm test` and `npm run lint` to check it, and `npm run build` to write it to `dist/`. Pushing a version tag publishes a release.

## License

[MIT](LICENSE), except for the word lists. They are made by `scripts/words.mjs` from Alan Beale's [12dicts](https://wordlist.aspell.net/12dicts/) and Kevin Atkinson's [SCOWL](https://wordlist.aspell.net/), under [their own terms](LICENSE-words). Keep that file with the game.
