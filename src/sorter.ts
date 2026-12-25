// Binary insertion sort driven by a log of answers, so undo = drop the last answer and replay.
// answers[k] === true means the challenger beat the incumbent in bout k.

export type Step =
  | { done: false; challenger: number; incumbent: number; asked: number; remaining: number }
  | { done: true; ranking: number[]; asked: number };

const picksToInsert = (size: number) => Math.ceil(Math.log2(size + 1));

export function step(n: number, answers: readonly boolean[]): Step {
  if (n < 2) return { done: true, ranking: n === 1 ? [0] : [], asked: 0 };
  const sorted = [0]; // item indices, best first
  let k = 0;
  for (let i = 1; i < n; i++) {
    let lo = 0;
    let hi = sorted.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (k >= answers.length) {
        let remaining = picksToInsert(hi - lo);
        for (let j = i + 1; j < n; j++) remaining += picksToInsert(j);
        return { done: false, challenger: i, incumbent: sorted[mid], asked: k, remaining };
      }
      if (answers[k++]) hi = mid;
      else lo = mid + 1;
    }
    sorted.splice(lo, 0, i);
  }
  return { done: true, ranking: sorted, asked: k };
}

/** Upper bound on picks needed to rank n items. */
export function maxPicks(n: number): number {
  let total = 0;
  for (let j = 1; j < n; j++) total += picksToInsert(j);
  return total;
}

/** Share of item pairs that two rankings put in the same order (0..1), plus the item they disagree on most. */
export function agreement(a: readonly string[], b: readonly string[]) {
  const posB = new Map(b.map((item, i) => [item, i]));
  const common = a.filter((item) => posB.has(item));
  let same = 0;
  let pairs = 0;
  for (let i = 0; i < common.length; i++) {
    for (let j = i + 1; j < common.length; j++) {
      pairs++;
      if (posB.get(common[i])! < posB.get(common[j])!) same++;
    }
  }
  let biggest: { item: string; rankA: number; rankB: number } | null = null;
  for (const item of common) {
    const rankA = a.indexOf(item) + 1;
    const rankB = posB.get(item)! + 1;
    if (rankA !== rankB && (!biggest || Math.abs(rankA - rankB) > Math.abs(biggest.rankA - biggest.rankB))) {
      biggest = { item, rankA, rankB };
    }
  }
  return { ratio: pairs ? same / pairs : 1, biggest };
}

export function shuffle<T>(items: readonly T[], rand = Math.random): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Turn pasted text into a clean list: one item per line, trimmed, deduped (case-insensitive). */
export function parseList(text: string, maxLen = 60): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of text.split(/\r?\n/)) {
    const item = raw.replace(/^\s*(?:[-*•]|\d+[.)])\s+/, '').trim().slice(0, maxLen);
    const key = item.toLowerCase();
    if (item && !seen.has(key)) {
      seen.add(key);
      out.push(item);
    }
  }
  return out;
}
