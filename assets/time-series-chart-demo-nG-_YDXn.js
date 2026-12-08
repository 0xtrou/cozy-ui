var e=`import * as React from "react";
import { TimeSeriesChart, type TimeSeries } from "@/components/ui/time-series-chart";
import { SelectionProvider, useSelection } from "@/components/ui/selection-core";
import { Gauge } from "@/components/ui/gauge";
import { StatusIndicator } from "@/components/ui/status-indicator";
import { Button } from "@/components/ui/button";

const INITIAL: TimeSeries[] = [
  {
    id: "V-101",
    label: "Valve V-101 (Intake)",
    unit: "bar",
    tone: "info",
    area: true,
    points: [
      { t: 0, value: 3.1 }, { t: 5, value: 3.4 }, { t: 10, value: 3.3 },
      { t: 15, value: 3.8 }, { t: 20, value: 3.6 }, { t: 25, value: 3.9 },
    ],
  },
  {
    id: "V-102",
    label: "Valve V-102 (Main)",
    unit: "bar",
    tone: "primary",
    area: true,
    points: [
      { t: 0, value: 5.2 }, { t: 5, value: 5.5 }, { t: 10, value: 6.1 },
      { t: 15, value: 5.9 }, { t: 20, value: 6.4 }, { t: 25, value: 6.2 },
    ],
  },
  {
    id: "V-103",
    label: "Valve V-103 (Bypass)",
    unit: "bar",
    tone: "success",
    points: [
      { t: 0, value: 1.8 }, { t: 5, value: 2.0 }, { t: 10, value: 2.2 },
      { t: 15, value: 2.1 }, { t: 20, value: 2.4 }, { t: 25, value: 2.3 },
    ],
  },
];

function SyncedViews({ series, onPulse, pending }: { series: TimeSeries[]; onPulse: () => void; pending: boolean }) {
  const { selectedId, select } = useSelection();
  const active = series.find((s) => s.id === selectedId) ?? series[1];
  const latest = active.points[active.points.length - 1]?.value ?? 0;

  return (
    <div className="grid w-full gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          {series.map((s) => (
            <Button
              key={s.id}
              size="sm"
              variant={selectedId === s.id ? "default" : "outline"}
              onClick={() => select(s.id)}
            >
              {s.id}
            </Button>
          ))}
        </div>
        <Button size="sm" variant="reward" pending={pending} onClick={onPulse}>
          {pending ? "Sampling…" : "Sample pressure pulse"}
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-[200px_1fr]">
        <div className="grid gap-2">
          <Gauge
            entityId={active.id}
            value={latest}
            min={0}
            max={10}
            unit="bar"
            label={active.label}
            pending={pending}
            zones={[
              { from: 0, to: 6, tone: "success" },
              { from: 6, to: 8.5, tone: "warning" },
              { from: 8.5, to: 10, tone: "danger" },
            ]}
          />
          <StatusIndicator
            entityId={active.id}
            status={pending ? "pending" : latest > 8.5 ? "error" : latest > 6 ? "warning" : "online"}
            label={\`\${active.id}: \${latest.toFixed(1)} bar\`}
          />
        </div>
        <TimeSeriesChart
          title="Manifold pressure history (synced with selectedId)"
          unit="bar"
          min={0}
          max={10}
          series={series}
          pending={pending}
          thresholds={[{ value: 8.5, label: "Limit 8.5 bar", tone: "danger" }]}
        />
      </div>
    </div>
  );
}

export default function Demo() {
  const [series, setSeries] = React.useState<TimeSeries[]>(INITIAL);
  const [selectedId, setSelectedId] = React.useState<string | null>("V-102");
  const [pending, setPending] = React.useState(false);

  const triggerPulse = () => {
    setPending(true);
    window.setTimeout(() => {
      setSeries((prev) =>
        prev.map((s) => {
          const last = s.points[s.points.length - 1];
          const boost = s.id === selectedId ? 1.4 : 0.25;
          const nextVal = Math.min(9.6, Math.max(1.2, Number((last.value + boost - 0.35).toFixed(2))));
          return { ...s, points: [...s.points.slice(-11), { t: last.t + 5, value: nextVal }] };
        }),
      );
      setPending(false);
    }, 550);
  };

  return (
    <SelectionProvider selectedId={selectedId} onSelect={setSelectedId}>
      <SyncedViews series={series} onPulse={triggerPulse} pending={pending} />
    </SelectionProvider>
  );
}
`;export{e as default};