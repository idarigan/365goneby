import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ITEMS } from '../src/logic/items.js';
import { score, RANKS } from '../src/logic/score.js';

const ids = ITEMS.map(([id]) => id);
const read = (p) => JSON.parse(readFileSync(new URL(`../src/content/${p}.json`, import.meta.url)));

test('empty list is 0%, all good things is 100%', () => {
  assert.equal(score([], true).percent, 0);
  const good = ITEMS.filter(([, p]) => p > 0).map(([id]) => id);
  assert.equal(score(good, false).verdict, 'cinema');
  assert.equal(score(good, true).percent, 100);
});

test('18+ items never change the score', () => {
  const base = ['goal', 'job', 'books'];
  assert.equal(score([...base, 'drugs', 'drunk', 'nudes'], true).percent, score(base, true).percent);
});

test('a painful low year is not teased', () => {
  assert.equal(score(['loss'], false).verdict, 'care');
  const r = score(['selfharm'], false);
  assert.equal(r.verdict, 'care');
  assert.equal(r.support, true);
});

test('every language has every item, rank and UI string', () => {
  for (const lang of ['fa', 'en']) {
    const quiz = read(`${lang}/quiz`);
    for (const id of ids) assert.ok(quiz.items[id], `${lang} item ${id}`);
    for (const r of [...RANKS.map((r) => r.id), 'care']) assert.ok(quiz.verdicts[r], `${lang} ${r}`);
  }
  assert.deepEqual(Object.keys(read('fa/ui')), Object.keys(read('en/ui')));
});
