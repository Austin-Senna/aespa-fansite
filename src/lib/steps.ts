// Which section an arrow key goes to. Pure: src/scripts/keys.ts measures the page and does the scrolling.
const NEAR = 4; // px: closer than this counts as already there

/**
 * The scroll position of the next section down (`dir` 1) or up (-1) from `y`, or null when there is none that way.
 * `tops` are the scroll positions that bring each section under the top bar, `max` the furthest the page scrolls: sections near the end share that position and count as one stop.
 */
export function nextStop(tops: readonly number[], y: number, dir: 1 | -1, max: number): number | null {
  const stops = [...new Set(tops.map(t => Math.round(Math.min(Math.max(0, t), max))))].sort((a, b) => a - b);
  return (dir > 0 ? stops.find(s => s > y + NEAR) : stops.findLast(s => s < y - NEAR)) ?? null;
}
