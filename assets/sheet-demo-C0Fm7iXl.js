var e=`import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

export default function SheetDemo() {
  return (
    <Sheet>
      <SheetTrigger asChild><Button variant="outline">Village settings</Button></SheetTrigger>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Village settings</SheetTitle>
          <SheetDescription>Changes are saved when you press Save.</SheetDescription>
        </SheetHeader>
        <div className="grid gap-2">
          <Label htmlFor="sheet-name">Village name</Label>
          <Input id="sheet-name" defaultValue="Cloudvale" />
        </div>
        <Label className="cursor-pointer"><Switch defaultChecked /> Let friends visit</Label>
        <Label className="cursor-pointer"><Switch /> Show my village on the map</Label>
        <SheetFooter>
          <SheetClose asChild><Button variant="secondary">Cancel</Button></SheetClose>
          <SheetClose asChild><Button>Save</Button></SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
`;export{e as default};