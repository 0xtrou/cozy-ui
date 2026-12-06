var e=`import { useState } from "react";
import { Button } from "@/components/ui/button";

export default function ButtonLoading() {
  const [busy, setBusy] = useState(false);
  return (
    <Button
      variant="success"
      loading={busy}
      onClick={() => {
        setBusy(true);
        setTimeout(() => setBusy(false), 1600);
      }}
    >
      {busy ? "Threshing…" : "Thresh rice"}
    </Button>
  );
}
`;export{e as default};