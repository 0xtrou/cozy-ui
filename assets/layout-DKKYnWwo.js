var e=`// Single-line layout for Cozy Spatial faces: rows and columns measured in design px, the unit the tokens use.
// Dependency-free: the PR workflow runs the tests without node_modules.

export type LayoutItem = {
  /** Fixed size in design px, or "fill" to share the space the fixed items leave over. */
  width: number | "fill";
  height: number | "fill";
};

/** A placed item: px from the top-left corner of the frame, y pointing down like a canvas. */
export type LayoutBox = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export type LayoutAlign = "start" | "center" | "end";
export type LayoutJustify = "start" | "center" | "end" | "between";
export type LayoutPadding = number | { x?: number; y?: number; top?: number; left?: number };

export type LayoutOptions = {
  /** Space between neighbours. */
  gap?: number;
  /** Space around the content; a number sets all four sides. */
  padding?: LayoutPadding;
  /** Where items without a cross size of their own ("fill") that keep a fixed one sit on the cross axis. */
  align?: LayoutAlign;
  /** What happens to space no item claims. */
  justify?: LayoutJustify;
};

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

/**
 * Places \`items\` on one line. "fill" splits the leftover main axis equally; on the cross axis it takes the
 * whole inner height. Fixed cross sizes are kept and moved by \`align\`. Overflow is not shrunk: items that do
 * not fit simply extend past the frame, so callers can detect it and scale the content.
 */
export function layoutLine(
  axis: "row" | "column",
  frame: { width: number; height: number },
  items: LayoutItem[],
  { gap = 0, padding = 0, align = "center", justify = "start" }: LayoutOptions = {},
): LayoutBox[] {
  const pad = typeof padding === "number" ? { x: padding, y: padding, top: padding, left: padding } : padding;
  const left = pad.left ?? pad.x ?? 0;
  const top = pad.top ?? pad.y ?? 0;
  const right = pad.x ?? 0;
  const bottom = pad.y ?? 0;
  const innerW = Math.max(0, frame.width - left - right);
  const innerH = Math.max(0, frame.height - top - bottom);
  const main = axis === "row" ? innerW : innerH;
  const cross = axis === "row" ? innerH : innerW;
  const size = (item: LayoutItem, dim: "main" | "cross") =>
    axis === "row"
      ? dim === "main"
        ? item.width
        : item.height
      : dim === "main"
        ? item.height
        : item.width;

  const fills = items.filter((item) => size(item, "main") === "fill").length;
  const fixed = items.reduce((sum, item) => sum + (size(item, "main") === "fill" ? 0 : (size(item, "main") as number)), 0);
  const free = main - fixed - gap * Math.max(0, items.length - 1);
  const fillMain = fills ? Math.max(0, free / fills) : 0;
  const used = fixed + fillMain * fills + gap * Math.max(0, items.length - 1);
  const slack = Math.max(0, main - used);
  const lead = justify === "center" ? slack / 2 : justify === "end" ? slack : 0;
  const betweenGap = justify === "between" && items.length > 1 ? gap + slack / (items.length - 1) : gap;

  let cursor = lead;
  return items.map((item) => {
    const mainSize = size(item, "main") === "fill" ? fillMain : (size(item, "main") as number);
    const wantsCross = size(item, "cross") === "fill";
    const crossSize = wantsCross ? cross : (size(item, "cross") as number);
    const crossLead = wantsCross ? 0 : align === "center" ? (cross - crossSize) / 2 : align === "end" ? cross - crossSize : 0;
    const box =
      axis === "row"
        ? { x: left + cursor, y: top + crossLead, width: mainSize, height: crossSize }
        : { x: left + crossLead, y: top + cursor, width: crossSize, height: mainSize };
    cursor += mainSize + betweenGap;
    return box;
  });
}

/** Shorthand: items side by side. */
export function layoutRow(frame: { width: number; height: number }, items: LayoutItem[], options: LayoutOptions = {}) {
  return layoutLine("row", frame, items, options);
}

/** Shorthand: items stacked top to bottom. */
export function layoutColumn(frame: { width: number; height: number }, items: LayoutItem[], options: LayoutOptions = {}) {
  return layoutLine("column", frame, items, options);
}

/** Inner box of \`box\` after \`padding\`, in the same coordinate space. */
export function inset(box: LayoutBox, padding: number): LayoutBox {
  return { x: box.x + padding, y: box.y + padding, width: Math.max(0, box.width - padding * 2), height: Math.max(0, box.height - padding * 2) };
}

/**
 * How far a line of text must shrink, by the same factor in both directions, to fit a box \`width\` by
 * \`height\` design px: 1 when it already fits, because text is never stretched. A line is never squeezed in
 * one direction only: that is not the font any more.
 */
export function fitText(text: { width: number; height: number }, box: { width: number; height: number }): number {
  if (text.width <= 0 || text.height <= 0) return 1;
  return Math.max(0, Math.min(1, box.width / text.width, box.height / text.height));
}

/* ------------------------------------------------------------------ cards */

export type CardRole = "title" | "small";
export type CardRow = { label: string; value: string };

export type CardMetrics = {
  /** Size of a text in a role, in design px, as it will be drawn. */
  measure: (text: string, role: CardRole) => { width: number; height: number };
  /** Space around the content (.cz-card padding). */
  padding: number;
  /** Space between the title and its description (the card header's gap). */
  headerGap: number;
  /** Space between the header, the divider and the block of rows (.cz-card gap). */
  gap: number;
  /** Space between two rows (.cz-iteminfo__stats gap). */
  rowGap: number;
  /** Space between a label and its value (.cz-iteminfo__stat gap). */
  labelGap: number;
  /** Space inside the block of rows, across and down (.cz-iteminfo__stats padding). */
  statsPadding: { x: number; y: number };
  /** Thickness of the header divider (.cz-separator). */
  divider: number;
  /** Side of the square control set in the top right corner of the header. The header is never shorter than it. */
  reserve: number;
};

/** A row: a muted label at the left, its value at the right (.cz-iteminfo__stat). */
export type CardRowLayout = { label: LayoutBox; value: LayoutBox };

export type CardLayout = {
  /** Everything above the padding, from the top-left corner of the card: the content starts at its y. */
  content: LayoutBox;
  title: LayoutBox;
  subtitle: LayoutBox | null;
  divider: LayoutBox | null;
  /** The sunken block that holds every row (.cz-iteminfo__stats). */
  stats: LayoutBox | null;
  /** Each row, measured from the top-left corner of the card. */
  rows: CardRowLayout[];
  /**
   * How far the texts of the header and each label may run, in design px. A text is laid out at its natural
   * width; one wider than its room is scaled down in both directions alike (fitText), never squeezed.
   */
  rooms: { title: number; subtitle: number; labels: number[] };
};

/**
 * Lays out a card of \`cardWidth\` design px at kit sizes: a title, an optional description, a divider and one
 * sunken block of rows, each a label with its value at the right. Text keeps its natural width: the header
 * keeps clear of the corner control and a label of its value, and \`rooms\` says how far each text may run.
 * Nothing is squeezed to fit a height either: \`content.height\` is what the card needs, and \`fitCard\` says
 * how it meets the height it is given.
 */
export function layoutCard(
  cardWidth: number,
  spec: { title: string; subtitle?: string; rows: CardRow[] },
  m: CardMetrics,
): CardLayout {
  const inner = cardWidth - 2 * m.padding;
  let y = m.padding;

  // A header text stops a card gap short of the corner control.
  const titleRoom = Math.max(0, inner - m.reserve - (m.reserve > 0 ? m.gap : 0));
  const titleText = m.measure(spec.title, "title");
  const title: LayoutBox = { x: m.padding, y, width: titleText.width, height: titleText.height };
  y += title.height;

  let subtitle: LayoutBox | null = null;
  if (spec.subtitle) {
    const text = m.measure(spec.subtitle, "small");
    y += m.headerGap;
    subtitle = { x: m.padding, y, width: text.width, height: text.height };
    y += text.height;
  }

  // A control in the corner of the header must fit above whatever comes next.
  y = Math.max(y, m.padding + m.reserve);

  let divider: LayoutBox | null = null;
  let stats: LayoutBox | null = null;
  let rows: CardRowLayout[] = [];
  let labels: number[] = [];
  if (spec.rows.length) {
    y += m.gap;
    divider = { x: m.padding, y, width: inner, height: m.divider };
    y += m.divider + m.gap;

    // A row is one line as tall as its text. A label never runs into its value: it gives way first, and
    // keeps the row's gap from it.
    const texts = spec.rows.map((row) => ({ label: m.measure(row.label, "small"), value: m.measure(row.value, "small") }));
    const lineHeight = Math.max(...texts.map((text) => Math.max(text.label.height, text.value.height)));
    const left = m.padding + m.statsPadding.x;
    const right = m.padding + inner - m.statsPadding.x;
    stats = {
      x: m.padding,
      y,
      width: inner,
      height: 2 * m.statsPadding.y + spec.rows.length * lineHeight + (spec.rows.length - 1) * m.rowGap,
    };
    rows = texts.map((text, i) => {
      const top = y + m.statsPadding.y + i * (lineHeight + m.rowGap);
      return {
        label: { x: left, y: top + (lineHeight - text.label.height) / 2, width: text.label.width, height: text.label.height },
        value: { x: right - text.value.width, y: top + (lineHeight - text.value.height) / 2, width: text.value.width, height: text.value.height },
      };
    });
    y += stats.height;
    labels = texts.map((text) => Math.max(0, right - text.value.width - m.labelGap - left));
  }

  return {
    content: { x: m.padding, y: m.padding, width: inner, height: y - m.padding },
    title,
    subtitle,
    divider,
    stats,
    rows,
    // a label gives way to its value; the corner control costs every header line the same width
    rooms: { title: titleRoom, subtitle: titleRoom, labels },
  };
}

export type CardFit = {
  /** What the type, the heights and the vertical spacing of the content are drawn at; 1 when it already fits. */
  scale: number;
  /** Where the content starts, from the top of the card. */
  top: number;
  /** How far down the divider and the block of rows sit, to share out spare height above and below them. */
  settle: number;
  /** Top of the first box that settles. */
  settleFrom: number;
};

/**
 * How a card layout meets a face \`height\` design px tall whose padding is \`padding\` and which keeps a footer
 * \`footer\` tall. The card keeps its width. When the content is too tall, its type, heights and vertical
 * spacing shrink together; when it is shorter, the divider and the block of rows share out the spare height
 * equally above and below them while the header stays at the top.
 */
export function fitCard(layout: CardLayout, height: number, padding: number, footer = 0): CardFit {
  const available = height - 2 * padding - footer;
  const group = layout.divider ?? layout.stats;
  return {
    scale: layout.content.height > 0 ? clamp(available / layout.content.height, 0, 1) : 1,
    top: layout.content.y,
    settle: group ? Math.max(0, available - layout.content.height) / 2 : 0,
    settleFrom: group?.y ?? Number.POSITIVE_INFINITY,
  };
}

/** A box of a fitted card: as wide and as far left as it was laid out, its height and its place scaled. */
export function squashBox(box: LayoutBox, fit: CardFit): LayoutBox {
  return {
    x: box.x,
    y: fit.top + (box.y - fit.top) * fit.scale + (box.y >= fit.settleFrom ? fit.settle : 0),
    width: box.width,
    height: box.height * fit.scale,
  };
}

/**
 * The rows of a fitted card, measured from the top-left corner of their block. Everything in a row shrinks
 * with the content, but the block keeps the width it was laid out for, so a value keeps its scaled distance
 * from the right edge of the block.
 */
export function scaleRows(layout: CardLayout, scale: number): CardRowLayout[] {
  const stats = layout.stats;
  if (!stats) return [];
  const right = stats.x + stats.width;
  return layout.rows.map(({ label, value }) => ({
    label: { x: (label.x - stats.x) * scale, y: (label.y - stats.y) * scale, width: label.width * scale, height: label.height * scale },
    value: {
      x: stats.width - (right - value.x - value.width) * scale - value.width * scale,
      y: (value.y - stats.y) * scale,
      width: value.width * scale,
      height: value.height * scale,
    },
  }));
}

export type DialClearance = {
  /** Centre of the dial, px from the top-left corner of the face. */
  centre: { x: number; y: number };
  /** Nothing may cross this far from the centre, in px. */
  radius: number;
  /** Space kept between two boxes, in px. */
  margin?: number;
};

const overlaps = (a: LayoutBox, b: LayoutBox, margin = 0) =>
  a.x < b.x + b.width + margin && a.x + a.width > b.x - margin && a.y < b.y + b.height + margin && a.y + a.height > b.y - margin;

const withinCircle = (box: LayoutBox, centre: { x: number; y: number }, radius: number) => {
  const xs = [box.x, box.x + box.width];
  const ys = [box.y, box.y + box.height];
  return xs.every((x) => ys.every((y) => Math.hypot(x - centre.x, y - centre.y) <= radius + 1e-6));
};

/** The first scale from 1 down, in steps of 0.01, at which \`fits\` holds; 0.01 when none does. */
function largestScale(fits: (scale: number) => boolean): number {
  for (let step = 0; step <= 99; step++) {
    const scale = (100 - step) / 100;
    if (fits(scale)) return scale;
  }
  return 0.01;
}

export type DialMark = {
  /** Where the mark is centred, px from the top-left corner of the face. It does not move. */
  at: { x: number; y: number };
  width: number;
  height: number;
};

/**
 * The largest scale, in steps of 0.01, at which marks — scale numbers, symbols — each shrunk about its own
 * centre, stay inside the radius and off each other. Smaller is always safer for marks, so what fits at all
 * fits from the top down.
 */
export function fitDialMarks(marks: DialMark[], { centre, radius, margin = 0 }: DialClearance): number {
  if (!marks.length) return 1;
  const boxes = (scale: number) =>
    marks.map((mark) => ({ x: mark.at.x - (mark.width * scale) / 2, y: mark.at.y - (mark.height * scale) / 2, width: mark.width * scale, height: mark.height * scale }));
  return largestScale(
    (scale) =>
      boxes(scale).every((box, i, all) => withinCircle(box, centre, radius) && all.slice(i + 1).every((other) => !overlaps(box, other, margin))),
  );
}

export type DialRowsOptions = DialClearance & {
  /** The first row starts this far below the centre, in px. */
  top: number;
  /** Space between rows, scaled with them. */
  gap: number;
  /** Boxes that keep their size and place however the rows scale. */
  obstacles: LayoutBox[];
};

/**
 * The largest scale, in steps of 0.01, at which \`rows\` — stacked downwards from the centre of a dial, each
 * centred — stay inside the radius and off the obstacles. Rows are laid out at their own sizes and only
 * shrunk as far as the dial makes necessary, so a wide dial keeps them at 1. What fits is not monotone
 * (a row may sit beside an obstacle when small and under it when tall), so this is a scan from 1 down,
 * not a bisection. A dial with no room for a row at any step returns 0.01.
 */
export function fitDialRows(rows: { width: number; height: number }[], { centre, radius, top, gap, obstacles, margin = 0 }: DialRowsOptions): number {
  if (!rows.length) return 1;
  return largestScale((scale) => {
    let y = centre.y + top;
    for (const row of rows) {
      const box = { x: centre.x - (row.width * scale) / 2, y, width: row.width * scale, height: row.height * scale };
      if (!withinCircle(box, centre, radius) || obstacles.some((obstacle) => overlaps(box, obstacle, margin))) return false;
      y += (row.height + gap) * scale;
    }
    return true;
  });
}
`;export{e as default};