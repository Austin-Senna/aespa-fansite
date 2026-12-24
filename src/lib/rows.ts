// Splits photos, in order, into rows that share one height without cropping. `ratios` are width/height, `target` is the
// sum of ratios that fills one row at the wanted height. Returns the row lengths of the most even contiguous split.
export function rowLengths(ratios: number[], target: number): number[] {
  if (!ratios.length) return [];
  const total = ratios.reduce((a, b) => a + b, 0);
  const rows = Math.min(ratios.length, Math.max(1, Math.round(total / target)));
  const goal = total / rows;
  const best = (from: number, left: number): { cost: number; lengths: number[] } => {
    let out = { cost: Infinity, lengths: [] as number[] }, sum = 0;
    for (let end = from; end <= ratios.length - left; end++) {
      sum += ratios[end];
      if (left === 1 && end < ratios.length - 1) continue;
      const tail = left === 1 ? { cost: 0, lengths: [] } : best(end + 1, left - 1);
      const cost = (sum - goal) ** 2 + tail.cost;
      if (cost < out.cost) out = { cost, lengths: [end - from + 1, ...tail.lengths] };
    }
    return out;
  };
  return best(0, rows).lengths;
}
