var e=`import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel,
  DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuSearch, DropdownMenuSeparator, DropdownMenuShortcut, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function DropdownMenuDemo() {
  const [music, setMusic] = useState(true);
  const [speed, setSpeed] = useState("normal");
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild><Button variant="outline">Open menu</Button></DropdownMenuTrigger>
      <DropdownMenuContent className="w-60" align="start">
        <DropdownMenuSearch placeholder="Search actions…" />
        <DropdownMenuLabel>My village</DropdownMenuLabel>
        <DropdownMenuGroup>
          <DropdownMenuItem keywords={["neighbour", "travel"]}>Visit a friend <DropdownMenuShortcut>V</DropdownMenuShortcut></DropdownMenuItem>
          <DropdownMenuItem keywords={["house", "furniture"]}>Decorate <DropdownMenuShortcut>D</DropdownMenuShortcut></DropdownMenuItem>
          <DropdownMenuItem disabled>Market (opens at dawn)</DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuCheckboxItem checked={music} onCheckedChange={setMusic}>Music</DropdownMenuCheckboxItem>
        <DropdownMenuSeparator />
        <DropdownMenuLabel>Game speed</DropdownMenuLabel>
        <DropdownMenuRadioGroup value={speed} onValueChange={setSpeed}>
          <DropdownMenuRadioItem value="slow">Slow</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="normal">Normal</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="fast">Fast</DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive">Sign out</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
`;export{e as default};