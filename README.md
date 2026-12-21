# FiveSix

Guess the five-letter word in six tries.

![FiveSix](screenshot.webp)

## Put it on your site

Unzip the [latest release](https://github.com/dbulk/fivesix/releases/latest) into a folder on your site, load its script, and put the game where you want it:

```html
<script type="module" src="/fivesix/fivesix.js"></script>
<fivesix-game style="height: 700px"></fivesix-game>
```

It fills the box it's given, so give it a height, and follows the light or dark setting. The `index.html` in the folder plays it on a page of its own. The game in progress and stats are kept in `localStorage` under `fivesix:`.

## Development

`npm install`, then `npm start` to play it, `npm test` and `npm run lint` to check it, and `npm run build` to write it to `dist/`. Pushing a version tag publishes a release.

## License

[MIT](LICENSE), except for the word lists. They are made by `scripts/words.mjs` from Alan Beale's [12dicts](https://wordlist.aspell.net/12dicts/) and Kevin Atkinson's [SCOWL](https://wordlist.aspell.net/), under [their own terms](LICENSE-words). Keep that file with the game.
