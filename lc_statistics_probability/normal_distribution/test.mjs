import assert from 'node:assert/strict';
import {
  table,
  tableArea,
  left,
  right,
  interval,
  inverse,
  twoTail,
  lessons,
  machineSettings,
  literacyCount,
  literacyQuestion,
  question,
  zScore,
  pageOf,
  cdf,
  oneMinusQuestion,
  roundZ,
  pText,
} from './normal.mjs';
import { exercise, engagement } from './tasks.mjs';

assert.equal(table.length, 310);
for (const [i, p] of [
  [0, 5000],
  [37, 6443],
  [109, 8621],
  [110, 8643],
  [120, 8849],
  [152, 9357],
  [196, 9750],
  [201, 9778],
  [205, 9798],
  [210, 9821],
  [308, 9990],
  [309, 9990],
]) {
  assert.equal(table[i], p);
}
assert.equal(left(-2.05), 202);
assert.equal(right(2.05), 202);
assert.equal(left(-1.52), 643);
assert.equal(right(1.52), 643);
assert.equal(right(-1.52), 9357);
assert.equal(interval(-1.52, 1.52), 8714);
assert.equal(twoTail(1.96), 500);
assert.equal(inverse(643).z, -1.52);
assert.equal(inverse(9357).z, 1.52);
assert.equal(zScore(95, 80, 10), 1.5);
assert.equal(lessons[0].id, 'curves');
assert.deepEqual(machineSettings.map(({ mu, sd }) => [mu - sd, mu, mu + sd]), [
  [-10, -8, -6],
  [-1, 0, 1],
  [5, 8, 11],
]);
for (const [i, { mu, sd }] of machineSettings.entries()) {
  assert.equal(zScore([-4, 2, 14][i], mu, sd), 2);
  assert.equal(zScore(mu, mu, sd), 0);
  assert.equal(zScore(mu - 3 * sd, mu, sd), -3);
}
assert.equal(roundZ(zScore(79.75, 80, 2)), -0.13);
assert.equal(roundZ(2.005), 2.01);
assert.equal(pageOf(1.09), 36);
assert.equal(pageOf(1.1), 37);
assert.deepEqual(inverse(9500).matches, [164, 165]);
assert.deepEqual(inverse(9990).matches, [308, 309]);
assert.equal(inverse(9990, 308).z, 3.08);
assert.equal(inverse(9990).z, 3.09);
assert.equal(inverse(10).z, -3.09);
assert.ok(Math.abs(inverse(9990).exact - 3.090232306) < 1e-8);
assert.throws(() => inverse(10000), RangeError);
assert.throws(() => inverse(0), RangeError);
for (let i = 0; i < 310; i++) {
  const z = i / 100;
  assert.equal(left(z) + left(-z), 10000);
  assert.equal(left(z) + right(z), 10000);
  assert.ok(tableArea(z) >= 5000);
  assert.equal(inverse(table[i], i).index, i);
  if (i) assert.ok(table[i] >= table[i - 1]);
}
for (let p = 10; p <= 9990; p++) {
  const v = inverse(p);
  assert.ok(Math.abs(cdf(v.exact) - p / 10000) < 1e-10);
  assert.equal(v.z, roundZ(v.exact));
  assert.equal(v.distance, Math.abs(left(v.z) - p));
  assert.ok(v.matches.includes(v.index));
}
for (let p = 1; p < 10000; p++) {
  const q = oneMinusQuestion(p);
  assert.equal(q.answer, pText(10000 - p));
  assert.equal(new Set(q.options).size, 4);
}
for (const l of lessons)
  for (let i = 0; i < 1000; i++) {
    const q = question(l.id);
    assert.equal(new Set(q.options).size, 4);
    assert.ok(q.options.includes(q.answer));
    assert.ok(q.prompt && q.why);
    if (l.id === 'curves') {
      assert.equal(q.tableHint, false);
      assert.equal(q.category, 'Compare curves');
      const inputs = q.prompt.replaceAll('−', '-').match(/-?\d+(?= ml)/g)?.map(Number);
      if (q.prompt.includes('What is the z-score')) {
        const [mu, sd, x] = inputs;
        assert.equal(Number(q.answer.replace('−', '-')), zScore(x, mu, sd));
      }
    }
    if (engagement[l.id]) {
      const [prompt, answer, solution, dp] = exercise(l.id);
      assert.ok(prompt && solution && Number.isFinite(Number(answer)));
      assert.equal(answer.split('.')[1].length, dp);
      if (l.id === 'inverse')
        assert.equal(left(Number(answer)), Math.round(Number(prompt.match(/0\.\d{4}/)[0]) * 10000));
    }
  }
assert.equal(
  new Set(Array.from({ length: literacyCount }, (_, i) => literacyQuestion(i).prompt)).size,
  literacyCount,
);
console.log(
  'PASS: 310 printed cells, 9981 inverse inputs, 9999 complements, ' +
    lessons.length * 1000 +
    ' random questions and ' +
    literacyCount +
    ' literacy prompts.',
);
