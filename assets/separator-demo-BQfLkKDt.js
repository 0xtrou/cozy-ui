var e=`import { Separator } from "@/components/ui/separator";

export default function SeparatorDemo() {
  return (
    <div className="w-full max-w-sm">
      <div className="grid gap-1">
        <h4 className="m-0 text-base font-normal">Cloudvale</h4>
        <p className="m-0 text-sm text-text-muted">A village in the clouds, population 12.</p>
      </div>
      <Separator className="my-4" />
      <div className="flex h-6 items-center gap-4 text-sm">
        <span>Fields</span><Separator orientation="vertical" /><span>Barn</span><Separator orientation="vertical" /><span>Market</span>
      </div>
    </div>
  );
}
`;export{e as default};