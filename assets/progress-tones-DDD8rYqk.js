var e=`import { Progress } from "@/components/ui/progress";

export default function ProgressTones() {
  return (
    <div className="grid w-full max-w-sm gap-3">
      <div className="grid gap-1"><span className="text-sm">Reward · 35%</span><Progress value={35} aria-label="Reward" /></div>
      <div className="grid gap-1"><span className="text-sm">Success · 80%</span><Progress value={80} tone="success" aria-label="Growth" /></div>
      <div className="grid gap-1"><span className="text-sm">Primary, small · 12%</span><Progress value={12} tone="primary" size="sm" aria-label="Building" /></div>
      <div className="grid gap-1"><span className="text-sm">Complete (glints)</span><Progress value={100} tone="success" aria-label="Done" /></div>
    </div>
  );
}
`;export{e as default};