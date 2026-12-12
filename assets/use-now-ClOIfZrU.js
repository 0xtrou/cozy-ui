var e=`// The current time for a countdown (useNow in src/components/ui/game-core.tsx): Date.now(), refreshed every
// \`intervalMs\` while \`enabled\`. React only: it keeps no clock of the scene, so it runs wherever a component does.
import * as React from "react";

/** The current time in ms (the Date.now() scale), refreshed every \`intervalMs\` while \`enabled\`. */
export function useSpatialNow(intervalMs = 1000, enabled = true): number {
  const [now, setNow] = React.useState(() => Date.now());
  React.useEffect(() => {
    if (!enabled) return;
    setNow(Date.now());
    const id = window.setInterval(() => setNow(Date.now()), intervalMs);
    return () => window.clearInterval(id);
  }, [intervalMs, enabled]);
  return now;
}
`;export{e as default};