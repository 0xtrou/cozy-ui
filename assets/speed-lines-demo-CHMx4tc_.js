var e=`import { SpeedLines } from "@/components/ui/speed-lines";

export default function SpeedLinesDemo() {
  return (
    <div className="grid w-full max-w-xl grid-cols-2 gap-3">
      <div className="relative aspect-square w-full overflow-hidden rounded-[var(--cz-radius-lg)] border-2 border-[var(--cz-outline)] bg-[var(--cz-page-sky,var(--cz-surface-sunken))]">
        <div className="absolute inset-0" style={{ background: "radial-gradient(circle at 50% 48%, var(--cz-reward), var(--cz-primary))" }} />
        <SpeedLines kind="radial" />
      </div>
      <div className="relative aspect-square w-full overflow-hidden rounded-[var(--cz-radius-lg)] border-2 border-[var(--cz-outline)] bg-[var(--cz-page-sky,var(--cz-surface-sunken))]">
        <div className="absolute inset-0 bg-[var(--cz-primary)]" />
        <SpeedLines kind="streak" />
      </div>
    </div>
  );
}
`;export{e as default};