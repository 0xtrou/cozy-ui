var e=`import * as React from "react";

/**
 * The list a control is a row of (SpatialList): the list's id, which row the control is in, and how many rows
 * there are. A control reads it so that the mirror tells a screen reader where its row stands in the set, and
 * so that the arrows of the keyboard step on through the rows the list does not mount.
 */
export type SpatialListRow = { list: string; row: number; count: number };

export const SpatialListRowContext = React.createContext<SpatialListRow | null>(null);
`;export{e as default};