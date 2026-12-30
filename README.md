# FiveSix

Guess the five-letter word in six tries.

![FiveSix](screenshot.webp)

## Put it on your site

Unzip the [latest release](https://github.com/dbulk/fivesix/releases/latest) into a folder on your site, load its script, and put the game where you want it:

```html
<script type="module" src="/fivesix/fivesix.js"></script>
<fivesix-game style="height: 700px"></fivesix-game>
```

It fills the box it's given, so give it a height, and follows the light or dark setting. The `index.html` in the folder plays it on a page of its own. `icon.svg` and `apple-touch-icon.png` are the game's icons, for your pages to use. The game in progress and stats are kept in `localStorage` under `fivesix:`.

### Your name or logo

Set `byline` for a text under the game's name, and `credits-logo` for a logo on the credits page. With `credits-logo-dark` too, it shows whichever logo suits its background:

```html
<fivesix-game byline="by Us" credits-logo="/logo.svg"></fivesix-game>
```

### Everyone's games

By itself the game shows only the player's own stats. To show everyone's beside them, set the element's `counts` property to an object that keeps them:

```js
await customElements.whenDefined('fivesix-game');
const everyone = { 'won-3': { mine: 12, total: 340, players: 25, behind: 20 } }; // and the other boards
document.querySelector('fivesix-game').counts = {
  async add (board) { return everyone; }, // this player has finished a game
  async read () { return everyone; }
};
```

- `board` is how the game ended: `'won-1'` to `'won-6'`, by the number of guesses, or `'lost'`. `scores.json`, beside the script, lists them.
- For each board, `total` is everyone's games added up, which the game shows as a share of all of them. It doesn't use the rest: `mine` is the player's own count, `players` is how many there are, and `behind` is how many have fewer than this one.
- After an error the game shows only the player's own.

## Development

`npm install`, then `npm start` to play it, `npm test` and `npm run lint` to check it, and `npm run build` to write it to `dist/`. Pushing a version tag publishes a release.

## License

[MIT](LICENSE), except for the word lists. They are made by `scripts/words.mjs` from Alan Beale's [12dicts](https://wordlist.aspell.net/12dicts/) and Kevin Atkinson's [SCOWL](https://wordlist.aspell.net/), under [their own terms](LICENSE-words). Keep that file with the game.

The logo's lettering is from Rubik One by Hubert and Fischer, under the SIL Open Font License.
