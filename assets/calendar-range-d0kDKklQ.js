var e=`import { useState } from "react";
import { Calendar, type DateRange } from "@/components/ui/calendar";

export default function CalendarRange() {
  const t = new Date();
  const [range, setRange] = useState<DateRange>({ from: new Date(t.getFullYear(), t.getMonth(), 12), to: new Date(t.getFullYear(), t.getMonth(), 16) });
  const nights = range.from && range.to ? Math.round((range.to.getTime() - range.from.getTime()) / 864e5) : 0;
  return (
    <div className="grid justify-items-center gap-3">
      <Calendar
        mode="range"
        selected={range}
        onSelect={setRange}
        disabled={(d) => d.getDay() === 0}
        aria-label="Festival stay"
      />
      <p className="m-0 text-sm text-text-muted" aria-live="polite">
        {range.from && range.to ? \`\${nights} nights at the lantern festival\` : range.from ? "Now pick the last day" : "Pick the first day"} · closed on Sundays
      </p>
    </div>
  );
}
`;export{e as default};