import test from 'node:test';
import assert from 'node:assert';
import { scorecard, highlights, points } from './logic.js';
const ball = o => ({ innings: 1, team: 'India', batter: 'A', bowler: 'B', off: 0, ballRuns: 0, extra: null, wicket: false, runs: 5, wickets: 1, overs: '0.2', ...o });
const card = scorecard([ball({ off: 4, ballRuns: 4 }), ball({ extra: 'wide', ballRuns: 1 }), ball({ wicket: true })])[0];
test('a wide is not a ball faced or bowled', () => {
  assert.equal(card.batters[0].balls, 2);
  assert.equal(card.bowlers[0].balls, 2);
  assert.equal(card.bowlers[0].runs, 5);
});
test('wickets and highlights', () => {
  assert.equal(card.bowlers[0].wickets, 1);
  assert.equal(highlights(card).length, 3);
});
test('prediction points', () => {
  assert.equal(points(5, '0-5'), 10);
  assert.equal(points(6, '0-5'), 3);
  assert.equal(points(11, '0-5'), 0);
});
