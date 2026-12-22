import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Game } from '../src/game.ts';
import { seeded } from '../src/random.ts';
import answers from '../src/words.json' with { type: 'json' };

test('the same seed gives the same game', () => {
  const [a, b] = [1, 1].map((seed) => Game.random([], seeded(seed)));
  assert.equal(a.code, b.code);
  assert.equal(a.key, b.key);
});

test('different seeds give different words', () => {
  const words = Array.from({ length: 50 }, (_, seed) => Game.random([], seeded(seed)).reveal());
  assert.ok(new Set(words).size > 40);
});

test('played words are avoided until none are left', () => {
  const [last, ...played] = answers;
  for (let seed = 0; seed < 20; seed++) {
    assert.equal(Game.random(played, seeded(seed)).reveal(), last);
  }
  assert.ok(answers.includes(Game.random(answers, seeded(1)).reveal()));
});
