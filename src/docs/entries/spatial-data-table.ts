import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "spatial-data-table",
  title: "Spatial Data Table",
  file: "spatial-data-table",
  section: "Data display",
  order: 6,
  short: "3D Cozy data table: search and facets, the board with its sticky head and sortable columns, row selection with the bulk-action bar rising in on cz-rise, and the pager.",
  card: {
    what: "The full list screen with real depth: sortable heads, search and facets, row selection with bulk actions, paging, and honest loading, empty and error states.",
    props: "label, columns, data, facets, bulkActions",
  },
  dependencies: ["three", "@react-three/fiber"],
  description:
    "3D Cozy data table, the .cz-dt of the kit with real depth, on plain columns and rows — no TanStack Table, no dependency beyond the kit. The toolbar of .cz-dt__toolbar: the search field of the rule with its 18px glyph, one faceted filter per fixed-value column (the dashed .cz-dt__facet button with its chips, the .cz-dt__pop board of checkboxes and counts), the ghost Reset of a filtered table, the count, and the \"Columns\" menu. The board of .cz-dt__board: the sticky head with the table package's sort buttons on every column, the rows of .cz-table--data one line of 52px each with their checkboxes, hovered and chosen tints and the kit's ring inside a row the keyboard is on. A selection with bulk actions brings the .cz-dt__select-bar in on the rule's own cz-rise. The pager: the range, Rows per page on the kit's select, the page, and the four steps. Loading draws bars at the real cell sizes; empty and error keep the frame, the error live on the mirror.",
  examples: [
    {
      id: "spatial-data-table-demo",
      description: "The village's 32 plots: sortable ID, Plot, Area and Yield, a Status facet with counts, search, row selection with the Water and Harvest bulk actions, and paging.",
    },
    {
      id: "spatial-data-table-states",
      title: "States",
      description: "Loading draws bars at the real cell sizes; empty and error keep the frame, say what happened and offer the next step.",
    },
  ],
  usage: `import { Canvas } from "@react-three/fiber"
import { SpatialProvider, SpatialDataTable } from "@0xtrou/cozy-ui/spatial"

<SpatialProvider>
  <Canvas camera={{ position: [0.1, 1.4, 2.6], fov: 38 }}>
    <SpatialDataTable
      label="Plots"
      width={700}
      columns={[
        { id: "id", title: "ID", accessor: (p) => p.id, width: 90 },
        { id: "name", title: "Plot", accessor: (p) => p.name, width: 170 },
        { id: "yield", title: "Yield", accessor: (p) => String(p.yield), align: "end" },
      ]}
      data={plots}
      getRowId={(p) => p.id}
      facets={[{ column: "status", title: "Status" }]}
      initialSort={{ id: "yield", desc: true }}
      bulkActions={[{ label: "Harvest selected", glyph: "rice", onPress: (rows) => harvest(rows) }]}
      onRowPress={(plot) => open(plot.id)}
    />
  </Canvas>
</SpatialProvider>`,
  props: [
    { name: "label", type: "string", default: "required", description: "The accessible name of the table; the search field and the toolbar are named after it." },
    { name: "columns", type: "SpatialDataTableColumn<T>[]", default: "required", description: "One per column: `id`, `title`, `accessor` (the words of the cell), `width`, `align: \"end\"` (.is-num), `sortable` (default true), `hideable` (default true), `skeleton` (the loading bar's width)." },
    { name: "data / getRowId", type: "T[] / (row: T) => string", default: "index", description: "Plain rows. The id identifies a row for the selection." },
    { name: "facets", type: "{ column, title, options? }[]", default: "[]", description: "One faceted filter per fixed-value column. The options default to the column's own values, counted over what the other filters leave." },
    { name: "searchPlaceholder", type: "string", default: '"Search…"', description: "The search field's placeholder. The search keeps the rows whose words hold the query whole, as the 2D one's includesString does." },
    { name: "bulkActions / enableSelection", type: "{ label, glyph, onPress(rows) }[] / boolean", default: "", description: "The bulk actions of the selection bar; giving any turns selection on, with the select-all and per-row checkboxes." },
    { name: "onRowPress", type: "(row: T) => void", default: "", description: "Opens the row: the rows become controls named by their cells, with the kit's ring inside the row the keyboard is on." },
    { name: "initialSort", type: "{ id, desc } | null", default: "null", description: "The column that sorts when the table arrives. Pressing a sortable head cycles ascending → descending → off." },
    { name: "status", type: '"ready" | "loading" | "error"', default: '"ready"', description: "With `errorText` and `onRetry` for errors, `empty` replacing the empty message." },
    { name: "pageSizes / bodyHeight", type: "number[] / number", default: "[10, 20, 50] / 560", description: "The choices of Rows per page, and how tall the scrolling body stands, in design px — the 2D one's own defaults." },
    { name: "width / material / position / rotation / scale", type: "", default: "", description: "The table's width in design px; the rest as every Spatial control takes them." },
  ],
  notes: [
    "Built from the same numbers as the 2D `.cz-dt__*`: the search field at 320px with its 18px glyph on the 40px field, the facet button 40px tall on 12px of padding with its 16px glyph, the chips on --cz-secondary at 20px of line, the facet board 260px wide with its 38px find field and its 260px list of 40px options, the selection bar 48px tall on the reward tint, the rows-per-page select at 78×38, and the state box at its 160px of min-height.",
    "The rows are the table package's (.cz-table--data): the cells' own face over the board, the hovered --cz-secondary and chosen --cz-reward tints, the 2px rule under every row but the last, and the ring of .is-clickable:focus-visible inside a row the keyboard is on. The rows are a SpatialList in the board's own window, the header standing at its top where the 2D sticky header stands.",
    "The selection bar comes in on the rule's own cz-rise (animation: cz-rise var(--cz-motion-base) var(--cz-motion-ease-out)), once each time it appears.",
    "Not carried from the 2D one: the URL state (sort, search, filters, page and size mirrored in the query string — a 3D scene has no page to address); the frozen columns (pin, and the narrow-board layout that drops all but the first left pin — the whole body scrolls, no column is pinned); `toolbarEnd`; `lastGood` beside the error; the cell renderers (a cell is the words its accessor reads — the 2D badges and the actions column of icon buttons are not carried); the row's own hover tint of .cz-dt__pop-item in the facet board (the checkbox is the row's one control there); the select-all checkbox's indeterminate mark (the kit's checkbox is on or off); the ghost variant of the toolbar Reset and the facet's Clear filter is carried as the rule paints it, but the 2D sm button's 4px drop is the icon actions' alone.",
    "The \"Columns\" menu closes after each column is toggled, where the 2D one keeps itself open (onSelect preventDefault) — the kit's menu board closes on a choice.",
    "The icon actions of the toolbar, the selection bar and the pager are not SpatialButton pieces: SpatialButton's face carries a label alone, where the 2D IconAction draws a glyph on .cz-button--icon .cz-button--sm. Their outline ones wear the surface's own button anatomy (the finish of .cz-button, cut --cz-radius-sm, a capsule under Liquid Glass); their ghost ones wear .cz-button--ghost as the rule paints it — nothing until touched, the --cz-secondary tint lying behind the glyph, the well of :active under it.",
    "The facet board leans on its trigger's left edge, as PopoverContent's align=\"start\" leans it in 2D. Its options' checkboxes take no group on the mirror, where the 2D list is role=\"group\" named by the facet's title (the kit's checkbox carries no group); the \"Columns\" menu leans where .cz-menu leans (start), where the 2D content aligns it end; and the board says nothing of aria-busy while loading — the bars themselves are the loading.",
  ],
};
