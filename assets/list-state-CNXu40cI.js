var e=`// A list that mounts only the rows its window shows (SpatialList): where each row starts, which rows a scroll
// shows, and how far the content goes as a whole. Pure and dependency-free: the PR workflow runs the tests
// without node_modules. Everything is in design px, from the start of the content along the axis the window
// scrolls on: y, downwards, in a window that scrolls up and down; x in one that scrolls sideways.

export type SpatialListLayout = {
  /** How many rows there are. */
  count: number;
  /** How long every row is when they are all as long; null when each has a length of its own. */
  size: number | null;
  /** Where each row starts, and where the content ends (\`count + 1\` numbers), when the rows are not all as long; null otherwise. */
  starts: Float64Array | null;
};

/**
 * How many rows more than the window shows a list keeps mounted at each end, so that a row is already drawn
 * when it comes into the window. A number of the interaction, not of a rule: no 2D stylesheet has it.
 */
export const SPATIAL_LIST_OVERSCAN = 3;

const none = (length: number) => (Number.isFinite(length) && length > 0 ? length : 0);

/** The rows of a list \`count\` long, every one of them \`size\` long. */
export function uniformList(count: number, size: number): SpatialListLayout {
  const n = Number.isFinite(count) ? Math.max(0, Math.floor(count)) : 0;
  return { count: n, size: n > 0 ? none(size) : 0, starts: null };
}

/** The rows of a list \`count\` long, the row \`i\` as long as \`sizeOf(i)\` says. Rows that are all as long are laid out as a uniform list. */
export function layoutList(count: number, sizeOf: (index: number) => number): SpatialListLayout {
  const n = Number.isFinite(count) ? Math.max(0, Math.floor(count)) : 0;
  if (n === 0) return { count: 0, size: 0, starts: null };
  const first = none(sizeOf(0));
  let same = true;
  for (let i = 1; i < n && same; i++) same = none(sizeOf(i)) === first;
  if (same) return { count: n, size: first, starts: null };
  const starts = new Float64Array(n + 1);
  for (let i = 0; i < n; i++) starts[i + 1] = starts[i] + none(sizeOf(i));
  return { count: n, size: null, starts };
}

/** How far the content goes along the axis: from the start of the first row to the end of the last. */
export function listLength(layout: SpatialListLayout): number {
  if (layout.starts) return layout.starts[layout.count];
  return (layout.size ?? 0) * layout.count;
}

/** Where row \`index\` stands along the axis: where it starts, and how long it is. */
export function listRowPlace(layout: SpatialListLayout, index: number): { start: number; size: number } {
  if (layout.starts) return { start: layout.starts[index], size: layout.starts[index + 1] - layout.starts[index] };
  return { start: (layout.size ?? 0) * index, size: layout.size ?? 0 };
}

/** The row that lies at \`offset\` into the content: the one that starts at or before it. The first before the start, the last past the end. */
export function listRowAt(layout: SpatialListLayout, offset: number): number {
  const n = layout.count;
  if (n === 0) return 0;
  if (layout.starts === null) {
    const size = layout.size ?? 0;
    return size > 0 ? Math.min(n - 1, Math.max(0, Math.floor(offset / size))) : 0;
  }
  const starts = layout.starts;
  let low = 0;
  let high = n - 1;
  while (low < high) {
    const mid = (low + high + 1) >> 1;
    if (starts[mid] <= offset) low = mid;
    else high = mid - 1;
  }
  return low;
}

/** The first row that starts at \`offset\` or after it: \`count\` when none does. */
function listRowFrom(layout: SpatialListLayout, offset: number): number {
  const n = layout.count;
  if (layout.starts === null) {
    const size = layout.size ?? 0;
    return size > 0 ? Math.min(n, Math.max(0, Math.ceil(offset / size))) : n;
  }
  const starts = layout.starts;
  let low = 0;
  let high = n;
  while (low < high) {
    const mid = (low + high) >> 1;
    if (starts[mid] < offset) low = mid + 1;
    else high = mid;
  }
  return low;
}

export type SpatialListRows = {
  /** The first row that is shown; 0 before the start. */
  first: number;
  /** One past the last row that is shown, as in a slice; \`count\` at the end. */
  last: number;
};

/**
 * The rows a window shows of a list: every row that lies even partly in what it shows of the content, from
 * \`scroll\` on for \`view\` px, and \`overscan\` rows more at each end. \`keep\` is a row that has to be there whatever
 * the window shows: the one the keyboard is going to. A window that shows nothing shows no row.
 */
export function listRows(layout: SpatialListLayout, scroll: number, view: number, overscan: number, keep: number | null = null): SpatialListRows {
  const n = layout.count;
  if (n === 0) return { first: 0, last: 0 };
  const pad = Math.max(0, Math.floor(overscan));
  let first = 0;
  let last = 0;
  if (view > 0) {
    first = Math.max(0, listRowAt(layout, Math.max(0, scroll)) - pad);
    last = Math.min(n, listRowFrom(layout, scroll + view) + pad);
  }
  if (keep !== null && keep >= 0 && keep < n) {
    if (last <= first) {
      // Nothing is shown: the row kept is the one row there is.
      first = keep;
      last = keep + 1;
    } else {
      first = Math.min(first, keep);
      last = Math.max(last, keep + 1);
    }
  }
  return { first, last };
}

/** A step of the keyboard through the rows of a list: one row on, or to the first or the last. */
export type SpatialListStep = 1 | -1 | "first" | "last";

/**
 * The row the keyboard goes to from row \`from\`: \`step\` rows on, around the ends when \`wrap\`, or to the first
 * that can take the focus (\`skip\` says of a row that it cannot). It stays where it is at an end it may not go
 * around, and when no other row can take the focus.
 */
export function listStep(count: number, from: number, step: SpatialListStep, wrap: boolean, skip?: (row: number) => boolean): number {
  const n = Math.max(0, Math.floor(count));
  if (n === 0) return 0;
  const at = Math.min(n - 1, Math.max(0, from));
  if (step === "first" || step === "last") {
    for (let i = 0; i < n; i++) {
      const row = step === "first" ? i : n - 1 - i;
      if (!skip?.(row)) return row;
    }
    return at;
  }
  for (let i = 1; i <= n; i++) {
    let row = at + step * i;
    if (row < 0 || row >= n) {
      if (!wrap) return at;
      row = (row + n) % n;
    }
    if (!skip?.(row)) return row;
  }
  return at;
}
`;export{e as default};