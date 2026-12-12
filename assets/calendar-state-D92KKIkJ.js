var e=`// The arithmetic of the kit's calendar (.cz-calendar in components.css, drawn in 2D by
// src/components/ui/calendar.tsx): the month grid, the choice of a day in single and range modes, the states
// one day stands in, and the keyboard step of the 2D grid. Pure state, as tooltip-state.ts: SpatialCalendar
// reads it, and the tests hold it against the 2D component and the .cz-calendar rules. The words of the rules
// the board and its days paint themselves from are kept here once, as strings, and read through the theme
// (cssPx, cssColor, cssBackground) by the component — nothing is retyped by hand.
// Dependency-free: the PR workflow runs the tests without node_modules.

/** No date library: plain Date in local time, as the 2D component is. */
export type CalendarMode = "single" | "range";

/** What \`mode: "range"\` selects: the 2D component's DateRange. */
export type CalendarDateRange = { from?: Date; to?: Date };

/** The selection: a day in single mode, a range in range mode, or nothing. */
export type CalendarSelection = Date | CalendarDateRange | undefined;

/** --cz-space-4, the padding of .cz-calendar: the room the board keeps round its head and its grid. */
export const CALENDAR_PADDING = "var(--cz-space-4)" as const;
/** --cz-space-3, the gap of .cz-calendar: the room between the head and the grid. */
export const CALENDAR_HEAD_GAP = "var(--cz-space-3)" as const;
/** --cz-space-2, the gap of .cz-calendar__head: the room between the two nav buttons and the title. */
export const CALENDAR_HEAD_ITEM_GAP = "var(--cz-space-2)" as const;

/** The board itself, .cz-calendar, as its rule paints it in plastic; under Liquid Glass glass.css takes the background away. */
export const CALENDAR_BOARD = {
  /** .cz-calendar background: --cz-surface-top over --cz-surface (40%) over --cz-surface-bottom. */
  background: "linear-gradient(180deg, var(--cz-surface-top) 0%, var(--cz-surface) 40%, var(--cz-surface-bottom) 100%)",
  /** .cz-calendar box-shadow, the inset light along its top edge. */
  topLight: "inset 0 3px 0 color-mix(in srgb, var(--cz-surface-top) 80%, transparent)",
} as const;

/** The lengths and colours of .cz-calendar and its days, each the rule's own word. */
export const CALENDAR = {
  /** .cz-calendar__grid gap. */
  gridGap: "4px",
  /** .cz-calendar__row: seven columns of 40px (36px at most 380px, which a 3D board has no viewport for). */
  column: "40px",
  /** .cz-calendar__weekday height. */
  weekdayHeight: "28px",
  /** .cz-calendar__cell height — --cz-size-touch. */
  cellHeight: "44px",
  /** .cz-calendar__nav: a 36px square — --cz-size-control-sm. */
  navSize: "36px",
  /** .cz-calendar__nav margin-bottom, the room its 3px drop takes; glass.css sets it to 0. */
  navMargin: "3px",
  /** .cz-calendar__nav svg. */
  navGlyph: "16px",
  /** .cz-calendar__day: a 36px square — --cz-size-control-sm. */
  daySize: "36px",
  /** .cz-calendar__day border-radius. */
  dayRadius: "10px",
  /** .cz-calendar__cell[data-range-start]: 12px 0 0 12px — --cz-radius-md on the corners that face into the range. */
  cellRadius: "12px",
  /** .cz-calendar__day:hover:not(:disabled) background: the satin dome over --cz-surface-top. */
  dayHoverBackground: "var(--cz-shadow-plastic), var(--cz-surface-top)",
  /** .cz-calendar__day:active:not(:disabled) box-shadow, where the hover one leaves off. */
  dayWell: "var(--cz-shadow-well)",
  /** .cz-calendar__day:hover:not(:disabled) box-shadow, the rim alone; the drop is the block's wall. */
  dayRim: "var(--cz-shadow-rim)",
  /** .cz-calendar__day:hover:not(:disabled), the drop the block stands on. */
  dayDrop: "0 3px 0 var(--cz-outline)",
  /** .cz-calendar__day:hover:not(:disabled), how far the day rises (translate: 0 -2px). */
  dayHoverRise: 2,
  /** .cz-calendar__day:active:not(:disabled), the squash (scale: 1.04 0.94). */
  dayPressScale: { x: 1.04, y: 0.94 },
  /** .cz-calendar__day[data-today] box-shadow, the ring just inside its border. */
  dayTodayRing: "inset 0 0 0 2px var(--cz-surface-top)",
  /** .cz-calendar__day[data-today] under Liquid Glass: a border half washed out, and no ring. */
  dayGlassTodayBorder: "color-mix(in srgb, var(--cz-outline) 45%, transparent)",
  /** .cz-calendar__day[data-selected] under Liquid Glass: the reward kept at 62% (.cz-glass-sheen over it). */
  dayGlassSelectedAlpha: 0.62,
  /** .cz-calendar__day[data-selected] under Liquid Glass, the drop under the clear drop of reward. */
  dayGlassSelectedShadow: "0 4px 10px -3px color-mix(in srgb, var(--cz-reward) 60%, transparent)",
  /** .cz-calendar__day[data-outside] color: --cz-text-muted at 70%; a disabled day keeps 55% (DISABLED.control). */
  outsideAlpha: 0.7,
  /** .cz-calendar__cell[data-in-range]: --cz-reward at 28%; under Liquid Glass at 22% (glass.css). */
  cellInRange: "color-mix(in srgb, var(--cz-reward) 28%, transparent)",
  cellGlassInRange: "color-mix(in srgb, var(--cz-reward) 22%, transparent)",
  /** .cz-calendar__nav box-shadow, the drop the button stands on; hovered 0 4px, pressed none (well). */
  navDrop: "0 3px 0 var(--cz-outline)",
  navHoverDrop: "0 4px 0 var(--cz-outline)",
  /** .cz-calendar__nav:hover, how far the button rises (translate: 0 -1px). */
  navHoverRise: 1,
  /** .cz-calendar__nav:active, how far the button sinks (translate: 0 3px). */
  navPressSink: 3,
  /** .cz-calendar__nav under Liquid Glass, the drop under the clear button. */
  navGlassShadow: "0 3px 8px -3px rgb(0 0 0 / 0.25)",
  /** .cz-calendar__day[data-marked]::after: a 6px dot 3px up from the bottom edge, on a 1.5px ring of the face it sits on. */
  markDot: "6px",
  markBottom: "3px",
  markRing: "1.5px",
  /** The dot in --cz-success, on a ring of the face it sits on; chosen, the ring is --cz-reward. */
  markColour: "var(--cz-success)",
  markRingColour: "var(--cz-surface)",
  markSelectedRingColour: "var(--cz-reward)",
} as const;

/** The animation a day plays as it is chosen, .cz-calendar__day[data-selected], as its rule writes it. */
export const CALENDAR_ANIMATION = {
  select: "cz-jelly 420ms var(--cz-motion-ease-out)",
} as const;

/** How many rows a month is always laid out as, as the 2D grid is: six weeks, whatever a month needs. */
export const CALENDAR_WEEKS = 6;
/** Seven days to a week. */
export const CALENDAR_COLUMNS = 7;

/** The day as the 2D component draws it, its time run to midnight. */
export function calendarDay0(day: Date): Date {
  return new Date(day.getFullYear(), day.getMonth(), day.getDate());
}

/** Whether two days are the same day. */
export function sameCalendarDay(a: Date | undefined, b: Date | undefined): boolean {
  return !!a && !!b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

/** The day \`n\` days from \`day\`. */
export function addCalendarDays(day: Date, n: number): Date {
  return new Date(day.getFullYear(), day.getMonth(), day.getDate() + n);
}

/**
 * The month \`n\` months from \`day\`, its day clamped into it (the 31st of January is the 28th or 29th of
 * February), as the 2D component's addMonths is.
 */
export function addCalendarMonths(day: Date, n: number): Date {
  const moved = new Date(day.getFullYear(), day.getMonth() + n, 1);
  return new Date(moved.getFullYear(), moved.getMonth(), Math.min(day.getDate(), new Date(moved.getFullYear(), moved.getMonth() + 1, 0).getDate()));
}

/** The stable name of a day, as the 2D component's data-day is. */
export function calendarKey(day: Date): string {
  return \`\${day.getFullYear()}-\${day.getMonth()}-\${day.getDate()}\`;
}

/** The first day of the month \`day\` stands in. */
export function calendarMonthOf(day: Date): Date {
  return new Date(day.getFullYear(), day.getMonth(), 1);
}

/**
 * The six weeks the month is shown as: its first week begins \`weekStartsOn\` days before the 1st (0 = Sunday,
 * 1 = Monday), and six weeks are always shown, outside days and all, as the 2D grid is. The first week is the
 * row of weekday headers.
 */
export function monthWeeks(month: Date, weekStartsOn: 0 | 1): Date[][] {
  const start = addCalendarDays(calendarMonthOf(month), -((calendarMonthOf(month).getDay() - weekStartsOn + 7) % 7));
  const days = Array.from({ length: CALENDAR_WEEKS * CALENDAR_COLUMNS }, (_, i) => addCalendarDays(start, i));
  return Array.from({ length: CALENDAR_WEEKS }, (_, w) => days.slice(w * CALENDAR_COLUMNS, w * CALENDAR_COLUMNS + CALENDAR_COLUMNS));
}

/**
 * What choosing a day selects, as the 2D component's choose is:
 * - a disabled day changes nothing;
 * - single: the chosen day again clears the choice;
 * - range: the first tap sets the start, the second the end (the start again clears both, and an end before
 *   its start turns the two over).
 */
export function chooseCalendarDay(mode: CalendarMode, selected: CalendarSelection, day: Date, disabled: boolean): CalendarSelection {
  if (disabled) return selected;
  if (mode === "range") {
    const range = selected && !(selected instanceof Date) ? selected : {};
    if (!range.from || range.to !== undefined) return { from: day, to: undefined };
    if (sameCalendarDay(day, range.from)) return { from: undefined, to: undefined };
    return day < range.from ? { from: day, to: range.from } : { from: range.from, to: day };
  }
  const chosen = selected instanceof Date ? selected : undefined;
  return sameCalendarDay(day, chosen) ? undefined : day;
}

/** The states one day stands in, as the 2D component marks them on the cell and the button. */
export type CalendarDayFlags = {
  /** data-outside: the day is shown for the weeks round the month, not of it. */
  outside: boolean;
  /** data-selected on the button: the day is an end of the selection. */
  selected: boolean;
  /** data-in-range on the cell: between the two ends, the end to come previewed by the hover. */
  inRange: boolean;
  /** data-range-start on the cell, with an end to round it against. */
  rangeStart: boolean;
  /** data-range-end on the cell, with a start to round it against. */
  rangeEnd: boolean;
};

/**
 * The states of \`day\` in the month shown, as the 2D component marks them: the ends of a range (the end
 * previewed by the day the pointer rests on while only the start is set) are selected, the days between them
 * are in range, and a day of another month is outside it.
 */
export function calendarDayFlags(day: Date, month: Date, selection: CalendarSelection, preview?: Date | undefined): CalendarDayFlags {
  const outside = day.getMonth() !== month.getMonth() || day.getFullYear() !== month.getFullYear();
  if (selection === undefined || selection instanceof Date) {
    return { outside, selected: sameCalendarDay(day, selection), inRange: false, rangeStart: false, rangeEnd: false };
  }
  const { from, to } = selection;
  const end = to ?? preview;
  const rangeStart = sameCalendarDay(day, from);
  const rangeEnd = sameCalendarDay(day, end);
  const inRange = !!(from && end && day > (from <= end ? from : end) && day < (from <= end ? end : from));
  return {
    outside,
    // data-selected: an end of the range; the previewed end too, as data-range-end marks it.
    selected: rangeStart || sameCalendarDay(day, to),
    inRange,
    // data-range-start and data-range-end are set only when there is another end to round the cell against.
    rangeStart: rangeStart && !!end,
    rangeEnd: rangeEnd && !!from && !sameCalendarDay(from, end),
  };
}

/** The keys the 2D grid answers, as its onKeyDown map is. */
export type CalendarFocusKey = "ArrowLeft" | "ArrowRight" | "ArrowUp" | "ArrowDown" | "Home" | "End" | "PageUp" | "PageDown";

/**
 * The day the 2D grid moves the focus to, as its onKeyDown map is: an arrow a day or a week, Home and End the
 * first and the last of the focus's week, PageUp and PageDown a month back and on (with Shift a year). The
 * Spatial mirror steps the weeks of the grid as a list's rows; this is the whole map, held here against the
 * 2D component, for whoever wires the rest of it.
 */
export function calendarFocusStep(day: Date, key: CalendarFocusKey, weekStartsOn: 0 | 1, shift = false): Date {
  const dow = (day.getDay() - weekStartsOn + 7) % 7;
  switch (key) {
    case "ArrowLeft":
      return addCalendarDays(day, -1);
    case "ArrowRight":
      return addCalendarDays(day, 1);
    case "ArrowUp":
      return addCalendarDays(day, -7);
    case "ArrowDown":
      return addCalendarDays(day, 7);
    case "Home":
      return addCalendarDays(day, -dow);
    case "End":
      return addCalendarDays(day, 6 - dow);
    case "PageUp":
      return addCalendarMonths(day, shift ? -12 : -1);
    case "PageDown":
      return addCalendarMonths(day, shift ? 12 : 1);
  }
}
`;export{e as default};