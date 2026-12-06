var e=`import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function InputWithLabel() {
  return (
    <div className="grid w-full max-w-sm gap-2">
      <Label htmlFor="village">Village name</Label>
      <Input id="village" defaultValue="Cloudvale" aria-describedby="village-hint" />
      <span id="village-hint" className="cz-hint">Up to 20 letters. Vietnamese marks are welcome: Ổ, Ặ, Ự.</span>
    </div>
  );
}
`;export{e as default};