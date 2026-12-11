import * as React from "react";
import { SpatialDataTable } from "@/spatial";
import { CozyConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";
import { plots } from "./data-table-plots";
import { SCALE, TABLE_TOP, columns } from "./spatial-data-table-demo";

/** The states of the 2D data-table demo: loading draws bars at the real cell sizes; empty and error keep the frame, say what happened and offer the next step. */
export default function SpatialDataTableStates() {
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState(false);
  const [empty, setEmpty] = React.useState(false);
  return (
    <SpatialDemoFrame
      toggles={[
        { id: "loading", label: "Loading", checked: loading, onChange: setLoading },
        { id: "error", label: "Error", checked: error, onChange: setError },
        { id: "empty", label: "Empty", checked: empty, onChange: setEmpty },
      ]}
      status="Loading draws bars at the real cell sizes; empty and error keep the frame, with their next step at hand."
      camera={{ position: [0.16, 1.42, 2.6], fov: 38 }}
      target={[0, 1.06, 0]}
      orbit={{ minDistance: 1.0, maxDistance: 5.4 }}
    >
      <CozyConsole />
      <SpatialDataTable
        label="Plots (states)"
        width={720}
        bodyHeight={260}
        scale={SCALE}
        position={[0, TABLE_TOP, 0.02]}
        columns={columns}
        data={empty ? [] : plots.slice(0, 5)}
        facets={[{ column: "status", title: "Status" }]}
        pageSizes={[5, 10]}
        status={loading ? "loading" : error ? "error" : "ready"}
        errorText="Couldn’t load plots: the village server didn’t answer."
        onRetry={() => setError(false)}
      />
    </SpatialDemoFrame>
  );
}
