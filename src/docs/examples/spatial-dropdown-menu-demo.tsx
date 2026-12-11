import * as React from "react";
import {
  SpatialButton, SpatialDropdownMenu, SpatialMenuCheckboxItem, SpatialMenuItem, SpatialMenuLabel, SpatialMenuRadioGroup,
  SpatialMenuRadioItem, SpatialMenuSeparator, SpatialMenuSub,
} from "@/spatial";
import { CozyConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";

/** Where the trigger of the menu stands, in metres, and how wide the trigger is. */
const TRIGGER: [number, number, number] = [-0.95, 0.72, 0.02];
const WIDTH = 0.4;

export default function SpatialDropdownMenuDemo() {
  const [music, setMusic] = React.useState(true);
  const [speed, setSpeed] = React.useState("normal");
  const [log, setLog] = React.useState("");
  const say = (what: string) => setLog(what);
  const chooseSpeed = (value: string) => {
    setSpeed(value);
    say(`Game speed: ${value}.`);
  };

  return (
    <SpatialDemoFrame
      status={log || "Press a row, step with the arrows, or type a letter"}
      camera={{ position: [0.2, 0.1, 3.2], fov: 38 }}
      target={[-0.55, -0.2, 0]}
      orbit={{ minDistance: 1.2, maxDistance: 6.5 }}
    >
      <CozyConsole />
      {/* The board is open from the start, so the page shows the rows before anyone presses the trigger. */}
      <SpatialDropdownMenu label="Game menu" defaultOpen onOpenChange={(open) => say(open ? "The menu is open." : "The menu is closed.")}>
        <SpatialButton id="demo-menu-trigger" label="Menu" variant="primary" width={WIDTH} position={TRIGGER} />
        <SpatialMenuLabel label="My village" />
        <SpatialMenuItem label="Visit a friend" shortcut="V" onSelect={() => say("Visit a friend: chosen.")} />
        <SpatialMenuItem label="Decorate" shortcut="D" onSelect={() => say("Decorate: chosen.")} />
        <SpatialMenuItem label="Market (opens at dawn)" disabled />
        <SpatialMenuSeparator />
        <SpatialMenuCheckboxItem label="Music" checked={music} onCheckedChange={(on) => { setMusic(on); say(`Music ${on ? "on" : "off"}.`); }} />
        <SpatialMenuSeparator />
        <SpatialMenuLabel label="Game speed" />
        <SpatialMenuRadioGroup value={speed} onValueChange={chooseSpeed}>
          <SpatialMenuRadioItem label="Slow" value="slow" />
          <SpatialMenuRadioItem label="Normal" value="normal" />
          <SpatialMenuRadioItem label="Fast" value="fast" />
        </SpatialMenuRadioGroup>
        <SpatialMenuSeparator />
        <SpatialMenuSub label="Share village…">
          <SpatialMenuItem label="Copy link" onSelect={() => say("Copy link: chosen.")} />
          <SpatialMenuItem label="Write a letter" shortcut="L" onSelect={() => say("Write a letter: chosen.")} />
          <SpatialMenuItem label="Send a postcard" onSelect={() => say("Send a postcard: chosen.")} />
        </SpatialMenuSub>
        <SpatialMenuSeparator />
        <SpatialMenuItem label="Sign out" variant="destructive" onSelect={() => say("Sign out: chosen.")} />
      </SpatialDropdownMenu>
    </SpatialDemoFrame>
  );
}
