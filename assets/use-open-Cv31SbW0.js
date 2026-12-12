var e=`// The open state of a floating board as Radix's Root holds it, for every board the kit opens from a trigger (a
// dialog, a sheet, a popover, a menu, a select, a tooltip): the app's value when the app holds the board, the
// board's own otherwise. The arithmetic of an ask is open-state.ts's (askedOpen), so that it is run by tests
// without React; this is the state around it.
import * as React from "react";
import { askedOpen } from "./open-state";

/**
 * The board's own open state and the setter every ask of the board goes through: an event of its own state module
 * (a press on its trigger, a row chosen), the layer's onOpenChange (Escape, a press outside), its close control.
 *
 * An ask is played on what the board is now — at what the app holds it, when it does, and at its own state
 * otherwise — and once: it turns the board's own state and the app is told. An ask that changes nothing tells
 * nothing: the app is not told what it already holds. Before, the board's own state was compared with itself
 * after the ask, so a board the app had opened itself was never told to close (read in the browser: the sheet of
 * its page, held open by the demo, stayed open under its close control, under Escape and under a press outside).
 */
export function useOpenState<S extends { open: boolean }>(
  held: boolean | undefined,
  initial: S,
  onOpenChange?: (open: boolean) => void,
): [S, (next: ((state: S) => S) | S) => void] {
  const [wanted, setWanted] = React.useState<S>(initial);
  const now = React.useRef(held ?? wanted.open);
  now.current = held ?? wanted.open;
  const told = React.useRef(onOpenChange);
  told.current = onOpenChange;
  // Registered once, and reading what it needs from the refs, so that a control holding it is not told again.
  const ask = React.useCallback(
    (next: ((state: S) => S) | S) => {
      const after = askedOpen(now.current, next);
      if (after === null) return;
      now.current = after.open;
      setWanted(after);
      told.current?.(after.open);
    },
    [],
  );
  return [wanted, ask];
}
`;export{e as default};