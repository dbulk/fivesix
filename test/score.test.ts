import assert from 'node:assert/strict';
import { test } from 'node:test';
import { decode, encode, KEY_COUNT, scoreGuess } from '../src/score.ts';

const score = (guess: string, word: string): string =>
  scoreGuess(guess, word).map((hint) => ({ absent: '-', present: 'y', correct: 'G' })[hint]).join('');

const cases = [
  // guess, word, hints
  ['cigar', 'cigar', 'GGGGG'],
  ['crane', 'moist', '-----'],
  ['dense', 'equal', '-y---'], // second e has nothing left to match
  ['local', 'badly', 'y--y-'], // likewise the second l
  ['trees', 'abbey', '---G-'], // the exact match uses up the only e
  ['eerie', 'geese', 'yG--G'],
  ['speed', 'erase', 'y-yy-']
];

test('scores guesses, including repeated letters', () => {
  for (const [guess, word, expected] of cases) {
    assert.equal(score(guess, word), expected, `${guess} for ${word}`);
  }
});

test('every key round trips and leaves scores unchanged', () => {
  for (let key = 0; key < KEY_COUNT; key++) {
    for (const [guess, word, expected] of cases) {
      const code = encode(word, key);
      assert.notEqual(code, word);
      assert.equal(decode(code, key), word);
      assert.equal(score(encode(guess, key), code), expected);
    }
  }
});
