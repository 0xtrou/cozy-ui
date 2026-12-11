var e=`// SpatialList: the rows of a list in a window that scrolls (SpatialScroller), with only the rows the window
// shows mounted, as a 2D virtual list mounts only what is in view. A list of any length costs what its window
// shows. The rows stand where they would if all of them were there, and the window is told how far they go as a
// whole, so that its scrollbar and its wheel are right. The keyboard reaches rows that are not mounted: a step
// off the rows the window shows mounts the row it goes to and brings the focus to the first control in it.
//
// A row is a control (a SpatialButton, an option, a menu item): the control's mirror node is what the keyboard
// and a screen reader reach, and the list marks it with the row it is in and how many rows there are.
import * as React from "react";
import { useOptionalSpatialContext } from "./input";
import { SpatialListRowContext, type SpatialListRow } from "./list-context";
import {
  layoutList,
  listLength,
  listRowPlace,
  listRows,
  listStep,
  uniformList,
  SPATIAL_LIST_OVERSCAN,
  type SpatialListLayout,
  type SpatialListStep,
} from "./list-state";
import { SpatialViewportContext } from "./scroller";
import type { SpatialBox } from "./surface";

export type SpatialListProps<T> = {
  /** The rows, in the order the list shows them. */
  items: readonly T[];
  /**
   * How long a row is along the axis the window scrolls on, in design px: one length for all of them, or what
   * the function gives a row.
   */
  itemSize: number | ((item: T, index: number) => number);
  /** How far a row reaches across that axis, in design px. Default: all the window gives a row. */
  itemAcross?: number;
  /**
   * Rows more than the window shows that stay mounted at each end, so that a row is already drawn when it
   * comes into the window. Default: SPATIAL_LIST_OVERSCAN.
   */
  overscan?: number;
  /** Says of a row that it cannot take the focus, so that the arrows of the keyboard pass over it. */
  isDisabled?: (item: T, index: number) => boolean;
  /** Tells one row from another when the rows change place. Default: the row's index. */
  keyOf?: (item: T, index: number) => React.Key;
  /** Draws one row where it stands in the content: \`box\`, in design px, is the row's place. */
  children: (item: T, index: number, box: SpatialBox) => React.ReactNode;
};

/**
 * The rows of a list in a SpatialScroller, with only the rows the window shows mounted. Outside a window every
 * row is mounted, where it would stand in one. See the top of this file.
 */
function SpatialList<T>({ items, itemSize, itemAcross, overscan = SPATIAL_LIST_OVERSCAN, isDisabled, keyOf, children }: SpatialListProps<T>) {
  const viewport = React.useContext(SpatialViewportContext);
  const spatial = useOptionalSpatialContext();
  const id = \`spatial-list-\${React.useId()}\`;
  const count = items.length;
  const horizontal = viewport?.axis === "x";

  // Where each row starts: worked out for the rows as they are, whatever the scroll does to the window.
  const layout = React.useMemo<SpatialListLayout>(
    () => (typeof itemSize === "number" ? uniformList(count, itemSize) : layoutList(count, (index) => itemSize(items[index], index))),
    [count, itemSize, items],
  );
  const layoutNow = React.useRef(layout);
  layoutNow.current = layout;

  // ---- the keyboard

  /** The row the keyboard is on: a step may start from a row whose control the window has let go. */
  const keyboard = React.useRef(0);
  /** The row the keyboard is going to and the controls of it have not taken the focus yet. */
  const going = React.useRef<number | null>(null);
  const [goingTo, setGoingTo] = React.useState<number | null>(null);
  /** The row each control of the list seen so far stands in, in the order they came. */
  const rowsOf = React.useRef(new Map<string, number>());
  const blocked = React.useRef(isDisabled);
  blocked.current = isDisabled;
  const itemsNow = React.useRef(items);
  itemsNow.current = items;

  const show = viewport?.show;
  const goTo = React.useCallback(
    (row: number) => {
      keyboard.current = row;
      going.current = row;
      setGoingTo(row);
      // The window shows the row, whether or not a control in it takes the focus.
      const place = listRowPlace(layoutNow.current, row);
      show?.(place.start, place.start + place.size);
    },
    [show],
  );
  const step = React.useCallback(
    (how: SpatialListStep, wrap: boolean): number | null => {
      const to = listStep(count, keyboard.current, how, wrap, (row) => blocked.current?.(itemsNow.current[row], row) === true);
      return to === keyboard.current ? null : to;
    },
    [count],
  );
  React.useEffect(() => spatial?.registerList({ id, step, goTo }), [spatial, id, step, goTo]);

  const focusNow = spatial?.focusMirror;
  const arrive = React.useCallback(
    (control: string) => {
      going.current = null;
      setGoingTo(null);
      focusNow?.(control);
    },
    [focusNow],
  );
  // Listened before any row has said it is there: the rows are mounted under the list, and say so after it.
  React.useLayoutEffect(() => {
    if (!spatial?.subscribeRowControls) return;
    return spatial.subscribeRowControls((list, row, control) => {
      if (list !== id) return;
      rowsOf.current.set(control, row);
      if (going.current === row) arrive(control);
    });
  }, [spatial, id, arrive]);
  React.useLayoutEffect(() => {
    if (goingTo === null) return;
    // The row may have been mounted already: its controls said so when they came.
    for (const [control, row] of rowsOf.current) {
      if (row === goingTo) {
        arrive(control);
        break;
      }
    }
  }, [goingTo, arrive]);

  // ---- what the window is told, and what it shows

  const length = listLength(layout);
  const across = itemAcross ?? viewport?.across ?? 0;
  const width = horizontal ? length : across;
  const height = horizontal ? across : length;
  const setContent = viewport?.setContent;
  React.useLayoutEffect(() => {
    if (!setContent) return;
    setContent(id, { width, height });
    return () => setContent(id, null);
  }, [setContent, id, width, height]);

  const scroll = viewport?.scroll ?? 0;
  const along = viewport?.along ?? 0;
  const rows = React.useMemo(
    () => (viewport ? listRows(layout, scroll, along, overscan, goingTo) : { first: 0, last: count }),
    [viewport, layout, scroll, along, overscan, goingTo, count],
  );

  // ---- the rows

  /** What a control in a row reads of the row it is in. Made once for a row, so that a row is not redrawn for the list being drawn. */
  const tags = React.useRef(new Map<number, SpatialListRow>());
  const tagOf = (row: number) => {
    let tag = tags.current.get(row);
    if (!tag || tag.count !== count) {
      tag = { list: id, row, count };
      tags.current.set(row, tag);
    }
    return tag;
  };

  // The same elements for the same rows: a scroll that shows the same rows redraws none of them.
  const shown = React.useMemo(() => {
    const out: React.ReactNode[] = [];
    for (let index = rows.first; index < rows.last; index++) {
      const place = listRowPlace(layout, index);
      const box: SpatialBox = horizontal ? { x: place.start, y: 0, width: place.size, height: across } : { x: 0, y: place.start, width: across, height: place.size };
      out.push(
        <SpatialListRowContext.Provider key={keyOf ? keyOf(items[index], index) : index} value={tagOf(index)}>
          {children(items[index], index, box)}
        </SpatialListRowContext.Provider>,
      );
    }
    return out;
  }, [rows, layout, items, children, keyOf, horizontal, across, count]);

  return <>{shown}</>;
}

export { SpatialList };
`;export{e as default};