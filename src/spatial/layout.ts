// Single-line layout for Cozy Spatial faces: rows and columns measured in design px, the unit the tokens use.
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
 * Places `items` on one line. "fill" splits the leftover main axis equally; on the cross axis it takes the
 * whole inner height. Fixed cross sizes are kept and moved by `align`. Overflow is not shrunk: items that do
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

/** Inner box of `box` after `padding`, in the same coordinate space. */
export function inset(box: LayoutBox, padding: number): LayoutBox {
  return { x: box.x + padding, y: box.y + padding, width: Math.max(0, box.width - padding * 2), height: Math.max(0, box.height - padding * 2) };
}

/** The run of boxes shrunk uniformly (about the origin) so it fits `frame`; never scales up. */
export function fitScale(boxes: LayoutBox[], frame: { width: number; height: number }): number {
  const maxX = Math.max(0, ...boxes.map((b) => b.x + b.width));
  const maxY = Math.max(0, ...boxes.map((b) => b.y + b.height));
  if (maxX <= frame.width && maxY <= frame.height) return 1;
  return clamp(Math.min(frame.width / maxX, frame.height / maxY), 0.1, 1);
}
