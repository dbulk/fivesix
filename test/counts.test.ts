import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { boardNames, boardOf, everyonesGames, myGames, shares } from '../src/counts.ts';

test('scores.json names every way a game can end', () => {
  const { counts } = JSON.parse(readFileSync(new URL('../src/public/scores.json', import.meta.url), 'utf8'));
  const guesses = ['a', 'b', 'c', 'd', 'e', 'f'];
  const ends = guesses.map((_, i) => boardOf({ won: true, guesses: guesses.slice(0, i + 1) }));
  assert.deepEqual([...ends, boardOf({ won: false, guesses })], counts);
  assert.deepEqual(boardNames, counts);
});

test('own and everyone\'s games are in the same order', () => {
  const own = [0, 1, 5, 6, 4, 2, 2];
  const everyone = Object.fromEntries(boardNames.map((name, i) => [name, { mine: 0, total: own[i], players: 1, behind: 0 }]));
  assert.deepEqual(myGames({ wins: own.slice(0, 6), losses: 2, streak: 0, bestStreak: 0 }), own);
  assert.deepEqual(everyonesGames(everyone), own);
  assert.deepEqual(everyonesGames({}), [0, 0, 0, 0, 0, 0, 0]);
});

test('shares are of all games, lost ones too', () => {
  assert.deepEqual(shares([0, 1, 5, 6, 4, 2, 2]), ['0%', '5%', '25%', '30%', '20%', '10%', '10%']);
  assert.deepEqual(shares([0, 0]), ['–', '–']);
});
