var e=`// SpatialSetMember: a control of a list whose place in the set it is read in is the set's own, not the list's rows. A
// menu's options and items count, and a label or a separator does not (mirror-state.ts, setPlace); a slot of the
// inventory is one of the visible slots, whatever row it stands in. The set is given to the control through the row it
// is in (SpatialListRowContext), and the row keeps the rest of what the list says of it (its list, its row), so the
// keyboard steps through it as before.
import * as React from "react";
import { SpatialListRowContext } from "./list-context";

export function SpatialSetMember({ set, children }: { set: { row: number; count: number }; children: React.ReactNode }) {
  const tag = React.useContext(SpatialListRowContext);
  const value = React.useMemo(() => (tag ? { ...tag, set: { row: set.row, count: set.count } } : null), [tag, set.row, set.count]);
  return <SpatialListRowContext.Provider value={value}>{children}</SpatialListRowContext.Provider>;
}
`;export{e as default};