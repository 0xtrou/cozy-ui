var e=`import { useMemo, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { DataTable, DataTableColumnHeader, facetFilter } from "@/components/ui/data-table";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { plots, statusTone, type Plot } from "./data-table-plots";

type View = "ready" | "loading" | "empty" | "error";

export default function DataTableStates() {
  const [view, setView] = useState<View>("loading");
  const columns = useMemo<ColumnDef<Plot, any>[]>(() => [
    { accessorKey: "id", size: 96, meta: { title: "ID", skeleton: "48px" }, header: ({ column }) => <DataTableColumnHeader column={column} title="ID" /> },
    { accessorKey: "crop", meta: { title: "Crop" }, filterFn: facetFilter as never, header: ({ column }) => <DataTableColumnHeader column={column} title="Crop" /> },
    {
      accessorKey: "status", meta: { title: "Status", skeleton: "64px" }, filterFn: facetFilter as never,
      header: ({ column }) => <DataTableColumnHeader column={column} title="Status" />,
      cell: ({ row }) => <Badge variant={statusTone[row.original.status]}>{row.original.status}</Badge>,
    },
    { accessorKey: "yield", meta: { title: "Yield", align: "end", skeleton: "56px" }, header: ({ column }) => <DataTableColumnHeader column={column} title="Yield" /> },
  ], []);

  return (
    <div className="grid w-full gap-4">
      <ToggleGroup type="single" value={view} onValueChange={(v) => v && setView(v as View)} aria-label="State">
        {(["ready", "loading", "empty", "error"] as const).map((v) => <ToggleGroupItem key={v} value={v} className="capitalize">{v}</ToggleGroupItem>)}
      </ToggleGroup>
      <DataTable
        label="Plots (states)"
        columns={columns}
        data={view === "empty" ? [] : plots.slice(0, 5)}
        pin={{ left: ["id"] }}
        facets={[{ column: "status", title: "Status" }]}
        pageSizes={[5, 10]}
        status={view === "loading" ? "loading" : view === "error" ? "error" : "ready"}
        errorText="Couldn’t load plots: the village server didn’t answer."
        lastGood="today 10:42"
        onRetry={() => setView("ready")}
        empty={<span>No plots yet. Till your first plot from the Build menu.</span>}
      />
    </div>
  );
}
`;export{e as default};