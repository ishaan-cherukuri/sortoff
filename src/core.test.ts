import { describe, expect, it } from 'vitest';
import { agreement, maxPicks, parseList, shuffle, step } from './sorter';
import { decode, encode } from './link';

/** Answer every bout with a fixed true order (lower value = better). */
function runWith(values: number[]) {
  const answers: boolean[] = [];
  for (;;) {
    const s = step(values.length, answers);
    if (s.done) return { ranking: s.ranking.map((i) => values[i]), asked: s.asked };
    answers.push(values[s.challenger] < values[s.incumbent]);
  }
}

describe('step', () => {
  it('recovers the true order for many shuffles', () => {
    for (let n = 2; n <= 20; n++) {
      const values = shuffle([...Array(n).keys()]);
      const { ranking, asked } = runWith(values);
      expect(ranking).toEqual([...Array(n).keys()]);
      expect(asked).toBeLessThanOrEqual(maxPicks(n));
    }
  });

  it('undo is replay: dropping the last answer returns the previous question', () => {
    const a = step(6, [true, false]);
    const b = step(6, [true, false, true]);
    expect(step(6, [true, false])).toEqual(a);
    expect(b).not.toEqual(a);
  });

  it('remaining estimate never undercounts', () => {
    const values = [5, 3, 7, 1, 0, 6, 2, 4];
    const answers: boolean[] = [];
    for (;;) {
      const s = step(values.length, answers);
      if (s.done) break;
      const left = runWithFrom(values, answers);
      expect(s.remaining).toBeGreaterThanOrEqual(left);
      answers.push(values[s.challenger] < values[s.incumbent]);
    }
  });

  it('handles tiny lists', () => {
    expect(step(0, [])).toEqual({ done: true, ranking: [], asked: 0 });
    expect(step(1, [])).toEqual({ done: true, ranking: [0], asked: 0 });
  });

  it('pizza preset (8 items) needs at most 17 picks', () => {
    expect(maxPicks(8)).toBe(17);
  });
});

function runWithFrom(values: number[], start: boolean[]) {
  const answers = [...start];
  for (;;) {
    const s = step(values.length, answers);
    if (s.done) return answers.length - start.length;
    answers.push(values[s.challenger] < values[s.incumbent]);
  }
}

describe('agreement', () => {
  it('is 1 for identical, 0 for reversed', () => {
    expect(agreement(['a', 'b', 'c'], ['a', 'b', 'c']).ratio).toBe(1);
    expect(agreement(['a', 'b', 'c'], ['c', 'b', 'a']).ratio).toBe(0);
  });
  it('finds the biggest disagreement', () => {
    const r = agreement(['a', 'b', 'c', 'd'], ['b', 'c', 'd', 'a']);
    expect(r.ratio).toBe(0.5);
    expect(r.biggest).toEqual({ item: 'a', rankA: 1, rankB: 4 });
  });
});

describe('parseList', () => {
  it('trims, strips bullets/numbers, dedupes case-insensitively', () => {
    expect(parseList(' Pepperoni\n- olives\n2. Olives\n\n• Ham\n3) Pineapple ')).toEqual([
      'Pepperoni',
      'olives',
      'Ham',
      'Pineapple',
    ]);
  });
});

describe('link', () => {
  it('round-trips unicode', () => {
    const p = { t: 'Café menu ☕', r: ['Crème brûlée', '抹茶', 'Pão'], n: 'Zoë' };
    expect(decode(encode(p))).toEqual(p);
  });
  it('round-trips compare links', () => {
    const p = { t: 'x', r: ['a', 'b'], c: ['b', 'a'], m: 'Sam' };
    expect(decode(encode(p))).toEqual(p);
  });
  it('rejects garbage and bad shapes', () => {
    expect(decode('%%%')).toBeNull();
    expect(decode(encode({ t: 'x', r: ['a'] }))).toBeNull();
    expect(decode(encode({ t: 'x', r: ['a', 'a'] }))).toBeNull();
    expect(decode(encode({ t: 'x', r: ['a', 'b'], c: ['a', 'z'] }))).toBeNull();
    expect(decode(btoa('null'))).toBeNull();
  });
  it('drops over-long names instead of failing', () => {
    expect(decode(encode({ t: 'x', r: ['a', 'b'], n: 'n'.repeat(99) }))).toEqual({ t: 'x', r: ['a', 'b'] });
  });
});
