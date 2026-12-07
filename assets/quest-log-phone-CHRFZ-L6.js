var e=`import * as React from "react";
import { QuestLog, type Quest } from "@/components/ui/quest-log";
import { makeQuests } from "./quest-log-data";

// In a narrow box the details panel replaces the list, with a back button.
export default function QuestLogPhone() {
  const [quests, setQuests] = React.useState<Quest[]>(makeQuests);
  return (
    <div className="mx-auto w-full max-w-[360px]">
      <QuestLog
        quests={quests}
        height={380}
        onTrack={(q, tracked) => setQuests((l) => l.map((x) => (x.id === q.id ? { ...x, tracked } : x)))}
        onClaim={(q) => setQuests((l) => l.map((x) => (x.id === q.id ? { ...x, status: "claimed" } : x)))}
        onAbandon={(q) => setQuests((l) => l.filter((x) => x.id !== q.id))}
      />
    </div>
  );
}
`;export{e as default};