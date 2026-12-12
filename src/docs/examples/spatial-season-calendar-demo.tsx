import * as React from "react";
import { SpatialSeasonCalendar, type SpatialCalendarEvent } from "@/spatial";
import { CozyConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";
import { lookAtWall } from "@/docs/spatial/stage-fit";
import { Lantern, Teapot } from "../art/game";

/** The camera: 1.5 m in front of the wall, where the stage shows the wall and the desk, and no page beyond the wall. */
const STAGE = lookAtWall(1.5);
const CALENDAR_AT: [number, number, number] = [0, STAGE.floor + (STAGE.top - STAGE.floor) * 0.5, 0.02];

const EVENTS: SpatialCalendarEvent[] = [
  { day: 3, label: "Market opens", kind: "market", icon: <Teapot width="100%" height="100%" /> },
  { day: 9, label: "Ada's birthday", kind: "birthday" },
  { day: 12, label: "Lantern festival", kind: "festival", icon: <Lantern width="100%" height="100%" /> },
  { day: 12, label: "Tea with Ren", kind: "other" },
  { day: 20, label: "Harvest fair", kind: "festival" },
];

export default function SpatialSeasonCalendarDemo() {
  const [status, setStatus] = React.useState("Press a day to see what is on it");
  return (
    <SpatialDemoFrame status={status} camera={STAGE.camera} target={STAGE.target} orbit={{ minDistance: 0.6, maxDistance: 4.8 }}>
      <CozyConsole />
      <SpatialSeasonCalendar
        id="demo-season-calendar"
        day={12}
        season="spring"
        year={2}
        events={EVENTS}
        position={CALENDAR_AT}
        scale={0.5}
        onSelectDay={(d, list) => setStatus(list.length ? `Day ${d}: ${list.map((e) => e.label).join(", ")}` : `Day ${d}: nothing planned`)}
      />
    </SpatialDemoFrame>
  );
}
