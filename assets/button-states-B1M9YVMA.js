var e=`import { Button } from "@/components/ui/button";

// data-force pins a state so you can compare them side by side.
export default function ButtonStates() {
  const states = [
    { label: "Rest", props: {} },
    { label: "Hover", props: { "data-force": "hover" } },
    { label: "Pressed", props: { "data-force": "active" } },
    { label: "Focus", props: { "data-force": "focus" } },
    { label: "Disabled", props: { disabled: true } },
  ];
  return (
    <div className="grid w-full grid-cols-2 gap-x-3 gap-y-1 sm:grid-cols-5">
      {states.map((s) => (
        <div key={s.label} className="grid content-start gap-1">
          <span className="text-xs text-text-muted">{s.label}</span>
          <Button className="w-full" {...s.props}>Plant</Button>
          <Button className="w-full" variant="secondary" {...s.props}>Water</Button>
        </div>
      ))}
    </div>
  );
}
`;export{e as default};