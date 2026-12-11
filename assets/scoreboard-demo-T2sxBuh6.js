var e=`import * as React from "react";
import { Button } from "@/components/ui/button";
import { Scoreboard } from "@/components/ui/scoreboard";

export default function ScoreboardDemo() {
  const [home, setHome] = React.useState(0);
  const [away, setAway] = React.useState(0);
  return (
    <div className="flex w-full max-w-xl flex-col items-center gap-4">
      <div className="flex min-h-16 items-center justify-center">
        <Scoreboard live home={{ name: "Sun", score: home }} away={{ name: "Moon", score: away, tone: "info" }} />
      </div>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Button onClick={() => setHome((s) => s + 1)}>Sun scores</Button>
        <Button variant="secondary" onClick={() => setAway((s) => s + 1)}>
          Moon scores
        </Button>
        <Button variant="outline" onClick={() => { setHome(0); setAway(0); }}>
          Reset
        </Button>
      </div>
    </div>
  );
}
`;export{e as default};