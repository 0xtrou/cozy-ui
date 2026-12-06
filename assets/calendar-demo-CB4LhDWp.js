var e=`import { useState } from "react";
import { Calendar } from "@/components/ui/calendar";

export default function CalendarDemo() {
  const [day, setDay] = useState<Date | undefined>(() => new Date());
  const t = new Date();
  // market days: every 5th day of the month, like a village market
  const market = [5, 10, 15, 20, 25, 30].map((d) => new Date(t.getFullYear(), t.getMonth(), d));
  return (
    <div className="grid justify-items-center gap-3">
      <Calendar mode="single" selected={day} onSelect={setDay} marked={market} aria-label="Pick a day" />
      <p className="m-0 text-sm text-text-muted" aria-live="polite">
        {day ? \`Picked \${day.toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" })}\` : "No day picked"} · dots are market days
      </p>
    </div>
  );
}
`;export{e as default};