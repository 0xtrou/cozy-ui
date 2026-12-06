import { Suspense, useEffect, useState } from "react";
import type { Example } from "../content";
import { CodeBlock } from "./CodeBlock";
import { TooltipProvider } from "@/components/ui/tooltip";
import { StageLoading } from "./StageLoading";
import { cn } from "@/lib/utils";

/** shadcn-style Preview / Code switch. Plain buttons (not the kit's Tabs) so the docs chrome stays quiet. */
export function Preview({ ex, stageClassName }: { ex: Example; stageClassName?: string }) {
  const [view, setView] = useState<"preview" | "code">("preview");
  const [run, setRun] = useState(0);
  const [code, setCode] = useState<string | null>(null);
  const Comp = ex.Component;
  useEffect(() => {
    if (view === "code" && code === null) ex.loadCode().then(setCode, () => setCode("// Couldn’t load the source. Try again."));
  }, [view, code, ex]);
  return (
    <section className="doc-preview" aria-label={ex.title ?? "Example"}>
      {(ex.title || ex.description) && (
        <header className="grid gap-1">
          {ex.title && <h3 className="doc-h3" id={ex.id}>{ex.title}</h3>}
          {ex.description && <p className="m-0 text-text-muted">{renderInline(ex.description)}</p>}
        </header>
      )}
      <div className="doc-seg">
        <div className="doc-seg" role="tablist" aria-label="View">
          {(["preview", "code"] as const).map((v) => (
            <button key={v} type="button" role="tab" aria-selected={view === v} className="doc-seg__btn" onClick={() => setView(v)}>
              {v === "preview" ? "Preview" : "Code"}
            </button>
          ))}
        </div>
        {view === "preview" && (
          <button type="button" className="doc-seg__btn ml-auto" onClick={() => setRun((r) => r + 1)} title="Replay entrance motion">Replay</button>
        )}
      </div>
      {view === "preview" ? (
        <div className={cn("doc-stage", stageClassName)}>
          <TooltipProvider>
            <Suspense fallback={<StageLoading />}>
              <Comp key={run} />
            </Suspense>
          </TooltipProvider>
        </div>
      ) : (
        <CodeBlock code={code ?? "// Loading…"} maxHeight={520} />
      )}
    </section>
  );
}

/** `code` spans in short descriptions */
export function renderInline(text: string) {
  return text.split(/(`[^`]+`)/).map((part, i) => (part.startsWith("`") ? <code key={i} className="doc-inline">{part.slice(1, -1)}</code> : part));
}
