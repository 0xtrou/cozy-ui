var e=`import { toast } from "sonner";
import { Button } from "@/components/ui/button";

// Render <Toaster /> once near the root of your app.
export default function ToastDemo() {
  return (
    <div className="flex flex-wrap justify-center gap-3">
      <Button variant="success" onClick={() => toast.success("Rice harvested", { description: "+120 coins, +8 XP" })}>Success</Button>
      <Button variant="secondary" onClick={() => toast.warning("Rain is coming", { description: "Bring the drying rice in from the yard." })}>Warning</Button>
      <Button variant="outline" onClick={() => toast("A neighbour dropped by", { description: "They left a basket of sweet potatoes." })}>Default</Button>
      <Button variant="destructive" onClick={() => toast.error("Power cut!", { description: "The thresher rests for a while. Light the oil lamp." })}>Error</Button>
    </div>
  );
}
`;export{e as default};