var e=`import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

// Wrap your app once in <TooltipProvider>.
export default function TooltipDemo() {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button variant="outline">Hover or focus me</Button>
      </TooltipTrigger>
      <TooltipContent>Village well: draw water for the fields</TooltipContent>
    </Tooltip>
  );
}
`;export{e as default};