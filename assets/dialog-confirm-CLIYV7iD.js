var e=`import { Button } from "@/components/ui/button";
import {
  Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";

export default function DialogConfirm() {
  return (
    <Dialog>
      <DialogTrigger asChild><Button variant="destructive">Remove coop</Button></DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Remove the chicken coop?</DialogTitle>
          <DialogDescription>The plot becomes empty again. Your hens move to the pond side; none are lost.</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose asChild><Button variant="secondary">Keep it</Button></DialogClose>
          <DialogClose asChild><Button variant="destructive">Remove</Button></DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
`;export{e as default};