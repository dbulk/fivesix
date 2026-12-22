// Writes src/words.json and src/guesses.json from two open word lists. Only
// needed to change the lists: node scripts/words.mjs (uses curl, tar and unzip)
//   12dicts: https://wordlist.aspell.net/12dicts/
//   SCOWL:   https://wordlist.aspell.net/
/* global console, URL */
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

const DICTS = 'https://downloads.sourceforge.net/wordlist/12dicts-6.0.2.zip';
const SCOWL = 'https://downloads.sourceforge.net/wordlist/scowl-2020.12.07.tar.gz';

// SCOWL grades words from 10, the most common, to 95
const ANSWER_LEVEL = 35;
const GUESS_LEVEL = 80;

// Fine as guesses, but not as answers
const exclude = new Set(`
  bitch booby bosom buxom chink enema erect fagot feces harem horny kinky lynch
  moron nymph paddy penis prick pussy queer semen sperm spunk whore
  genii gimme gonna kinda maria sorta uteri wanna
`.trim().split(/\s+/));

const dir = mkdtempSync(path.join(tmpdir(), 'words-'));
const read = (file) => readFileSync(path.join(dir, file), 'latin1').split(/\s+/);
const fiveLetters = (words) => words.filter((w) => /^[a-z]{5}$/.test(w));

try {
  execFileSync('curl', ['-fsSL', '-o', `${dir}/12dicts.zip`, DICTS]);
  execFileSync('curl', ['-fsSL', '-o', `${dir}/scowl.tar.gz`, SCOWL]);
  execFileSync('unzip', ['-q', `${dir}/12dicts.zip`, '-d', `${dir}/12dicts`]);
  execFileSync('tar', ['-xzf', `${dir}/scowl.tar.gz`, '-C', dir]);

  const scowlDir = 'scowl-2020.12.07/final';
  const scowl = (level) => new Set(readdirSync(path.join(dir, scowlDir))
    .filter((f) => /^(english|american)-words\.\d+$/.test(f) && Number(f.split('.')[1]) <= level)
    .flatMap((f) => fiveLetters(read(`${scowlDir}/${f}`))));

  // 2of12 has the words in at least 2 of 12 dictionaries, mostly without plurals
  const dictionary = new Set(read('12dicts/American/2of12.txt'));
  const common = scowl(ANSWER_LEVEL);
  const isPlural = (w) => /[^s]s$/.test(w) &&
    (dictionary.has(w.slice(0, -1)) || dictionary.has(w.replace(/ies$/, 'y')) && w.endsWith('ies'));
  const answers = fiveLetters([...dictionary])
    .filter((w) => common.has(w) && !isPlural(w) && !exclude.has(w))
    .sort();

  // 2of12inf adds plurals and other endings, and marks some words with a %
  const inflected = fiveLetters(read('12dicts/American/2of12inf.txt').map((w) => w.replace('%', '')));
  const answerSet = new Set(answers);
  const guesses = [...new Set([...scowl(GUESS_LEVEL), ...dictionary, ...inflected])]
    .filter((w) => /^[a-z]{5}$/.test(w) && !answerSet.has(w))
    .sort();

  const write = (name, words) => {
    writeFileSync(new URL(`../src/${name}.json`, import.meta.url), JSON.stringify(words) + '\n');
    console.log(`${name}: ${words.length}`);
  };
  write('words', answers);
  write('guesses', guesses);
  // SCOWL's notice has to go wherever its words do
  writeFileSync(
    new URL('../LICENSE-words', import.meta.url),
    readFileSync(path.join(dir, 'scowl-2020.12.07/Copyright'))
  );
} finally {
  rmSync(dir, { recursive: true });
}
