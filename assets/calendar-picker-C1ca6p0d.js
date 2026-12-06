var e=`import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

export default function CalendarPicker() {
  const [open, setOpen] = useState(false);
  const [day, setDay] = useState<Date | undefined>();
  const today = new Date(new Date().toDateString());
  return (
    <div className="grid gap-2">
      <Label htmlFor="sow-day">Sowing day</Label>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button id="sow-day" variant="outline" className="min-w-56 justify-start">
            {day ? day.toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" }) : "Pick a date"}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" style={{ width: "auto", padding: 0, border: 0, background: "none", boxShadow: "none" }}>
          <Calendar mode="single" selected={day} onSelect={(d) => { setDay(d); setOpen(false); }} disabled={(d) => d < today} aria-label="Sowing day" />
        </PopoverContent>
      </Popover>
    </div>
  );
}
`;export{e as default};