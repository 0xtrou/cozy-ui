import * as React from "react";
import { SpatialDataTable, type SpatialDataTableColumn } from "@/spatial";
import { CozyConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";
import { plots, type Plot } from "./data-table-plots";

const fmt = new Intl.NumberFormat("en");

/** The columns of the 2D data table demo, as words: ID and Plot, the Status a facet filters by, Area and Yield right-aligned. */
export const columns: SpatialDataTableColumn<Plot>[] = [
  { id: "id", title: "ID", accessor: (plot) => plot.id, width: 90 },
  { id: "name", title: "Plot", accessor: (plot) => plot.name, width: 180 },
  { id: "status", title: "Status", accessor: (plot) => plot.status },
  { id: "area", title: "Area", accessor: (plot) => `${plot.area} tiles`, align: "end", width: 80 },
  { id: "yield", title: "Yield", accessor: (plot) => fmt.format(plot.yield), align: "end" },
];

/** The whole table stands so its foot rests on the console top (0.71 m up), at the scale the demo shows it. */
const DESIGN_PX = 422;
export const SCALE = 0.42;
export const TABLE_TOP = 0.71 + ((DESIGN_PX * 0.00375) / 2) * SCALE;

export default function SpatialDataTableDemo() {
  const [line, setLine] = React.useState("nothing yet");
  return (
    <SpatialDemoFrame
      status={`Last done: ${line} · sort a head, search, filter by Status, select rows for the bulk actions, page under the board`}
      camera={{ position: [0.16, 1.42, 2.6], fov: 38 }}
      target={[0, 1.06, 0]}
      orbit={{ minDistance: 1.0, maxDistance: 5.4 }}
    >
      <CozyConsole />
      <SpatialDataTable<Plot>
        label="Plots"
        width={720}
        bodyHeight={260}
        scale={SCALE}
        position={[0, TABLE_TOP, 0.02]}
        columns={columns}
        data={plots}
        getRowId={(plot) => plot.id}
        facets={[{ column: "status", title: "Status" }]}
        searchPlaceholder="Search plots, statuses…"
        initialSort={{ id: "yield", desc: true }}
        bulkActions={[
          { label: "Water selected", glyph: "drop", onPress: (rows) => setLine(`watered ${rows.length} plots`) },
          { label: "Harvest selected", glyph: "rice", onPress: (rows) => setLine(`harvested ${rows.length} plots`) },
        ]}
        onRowPress={(plot) => setLine(`opened ${plot.id}`)}
      />
    </SpatialDemoFrame>
  );
}
