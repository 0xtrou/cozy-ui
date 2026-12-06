import { useState } from "react";
import { withBase } from "./router";

/** Copies the page's Markdown twin (<path>.md, written by scripts/prerender.mjs: the same text as
 *  llms-full.txt and the MCP server). It is fetched on click, so nothing extra ships with the page. */
export function CopyMarkdown({ path }: { path: string }) {
  const href = `${withBase(path)}.md`;
  const [state, setState] = useState<"idle" | "ok" | "fail">("idle");
  const copy = async () => {
    const text = fetch(href).then((r) => (r.ok ? r.text() : Promise.reject(new Error(`${r.status}`))));
    try {
      try {
        // Keeps the click's user activation in Safari: the clipboard waits for the fetch.
        await navigator.clipboard.write([new ClipboardItem({ "text/plain": text.then((t) => new Blob([t], { type: "text/plain" })) })]);
      } catch {
        await navigator.clipboard.writeText(await text);
      }
      setState("ok");
    } catch {
      setState("fail");
    }
    setTimeout(() => setState("idle"), 2000);
  };
  return (
    <div className="doc-mdbar">
      <button type="button" className="doc-mdbar__btn" onClick={copy} aria-live="polite">
        {state === "ok" ? "Copied Markdown" : state === "fail" ? "Couldn’t copy: open the .md" : "Copy page as Markdown"}
      </button>
      <a className="doc-mdbar__btn" href={href} type="text/markdown">View as Markdown</a>
    </div>
  );
}
