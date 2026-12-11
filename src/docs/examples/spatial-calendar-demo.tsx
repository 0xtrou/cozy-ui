import * as React from "react";
import { SpatialCalendar } from "@/spatial";
import { CozyConsole, DemoField, SpatialDemoFrame } from "@/docs/spatial/demo-stage";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

/** The console's desk top, and the board the calendar stands on: the rule lays the board out at 399px tall
   (--cz-space-4 of padding, the 39px head, --cz-space-3, the 28px header row, 4px and six 44px weeks with 4px
   between), at 0.00375 m to the design px. */
const DESK_TOP = 0.71;
const BOARD_HEIGHT = 399 * 0.00375;
const BOARD_TOP = DESK_TOP + BOARD_HEIGHT / 2;

/** A day in the local time the calendar works in. */
const day = (offset: number) => {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset);
};

const short = (d: Date | undefined) => (d ? d.toLocaleDateString(undefined, { day: "numeric", month: "short" }) : "—");

export default function SpatialCalendarDemo() {
  const [mode, setMode] = React.useState<"single" | "range">("single");
  const [marked, setMarked] = React.useState(true);
  const [picked, setPicked] = React.useState<Date | undefined>(day(2));
  const [range, setRange] = React.useState<{ from?: Date; to?: Date }>({ from: day(1), to: day(4) });

  const status =
    mode === "single"
      ? `Picked: ${short(picked)}${picked ? "" : " — pick a day"}`
      : range.from && range.to
        ? `From ${short(range.from)} to ${short(range.to)}`
        : range.from
          ? `From ${short(range.from)} — pick the end`
          : "Pick the start";

  const shared = {
    id: "demo-calendar",
    marked: marked ? [day(2), day(9), day(16)] : undefined,
    disabled: (d: Date) => d.getDay() === 0,
    position: [0, BOARD_TOP, 0.03] as [number, number, number],
  };

  return (
    <SpatialDemoFrame
      toggles={[{ id: "marked", label: "Marked days", checked: marked, onChange: setMarked }]}
      controls={
        <DemoField label="Mode">
          <ToggleGroup type="single" value={mode} onValueChange={(next) => next && setMode(next as "single" | "range")} aria-label="Calendar mode">
            <ToggleGroupItem value="single">Single</ToggleGroupItem>
            <ToggleGroupItem value="range">Range</ToggleGroupItem>
          </ToggleGroup>
        </DemoField>
      }
      status={status}
      camera={{ position: [0.12, 1.45, 2.75], fov: 38 }}
      target={[0, 1.45, 0]}
      orbit={{ minDistance: 1.4, maxDistance: 5.5 }}
    >
      <CozyConsole />
      {/* The board of the month, standing on the console: today, a chosen day, marked days, and Sundays out of
         reach. In range mode the first tap sets the start, the second the end, and the band previews as the
         pointer moves over the days. */}
      {mode === "single" ? (
        <SpatialCalendar {...shared} mode="single" selected={picked} onSelect={setPicked} />
      ) : (
        <SpatialCalendar {...shared} mode="range" selected={range} onSelect={setRange} />
      )}
    </SpatialDemoFrame>
  );
}
