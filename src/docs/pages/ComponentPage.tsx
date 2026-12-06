import { useEffect, useState } from "react";
import { type ComponentDoc, example, loadUiSource, REGISTRY_NAMESPACE } from "../content";
import { CodeBlock } from "../site/CodeBlock";
import { CopyMarkdown } from "../site/CopyMarkdown";
import { Preview, renderInline } from "../site/Preview";
import { PropsTable } from "../site/PropsTable";
import { Link } from "../site/router";

export function ComponentPage({ doc }: { doc: ComponentDoc }) {
  const [first, ...rest] = doc.examples.map((e) => example(e.id, e.title, e.description));
  const [install, setInstall] = useState<"cli" | "manual">("cli");
  const [sources, setSources] = useState<Record<string, string>>({});
  useEffect(() => {
    if (install !== "manual") return;
    for (const f of [doc.file, ...(doc.extraFiles ?? [])]) {
      if (!(f in sources)) loadUiSource(f).then((src) => setSources((s) => ({ ...s, [f]: src })));
    }
  }, [install, doc, sources]);
  const deps = doc.dependencies.length ? `npm install ${doc.dependencies.join(" ")}` : "";
  return (
    <article>
      <h1 className="doc-h1">{doc.title}</h1>
      <p className="doc-lead">{doc.description}</p>
      <CopyMarkdown path={`/docs/components/${doc.slug}`} />
      <Preview ex={first} />

      <h2 className="doc-h2" id="installation">Installation</h2>
      <div className="doc-seg mb-3" role="tablist" aria-label="Install method">
        <button type="button" role="tab" aria-selected={install === "cli"} className="doc-seg__btn" onClick={() => setInstall("cli")}>CLI</button>
        <button type="button" role="tab" aria-selected={install === "manual"} className="doc-seg__btn" onClick={() => setInstall("manual")}>Manual</button>
      </div>
      {install === "cli" ? (
        <CodeBlock code={`npx shadcn@latest add ${REGISTRY_NAMESPACE}/${doc.file}`} />
      ) : (
        <ol className="grid gap-3">
          {deps && <li>Install the dependencies:<CodeBlock className="mt-2" code={deps} /></li>}
          <li>Make sure <code className="doc-inline">cozy.css</code> is imported (see <Link to="/docs/installation">Installation</Link>).</li>
          <li>
            Copy this into <code className="doc-inline">components/ui/{doc.file}.tsx</code>:
            <CodeBlock className="mt-2" code={sources[doc.file] ?? "// Loading…"} title={`components/ui/${doc.file}.tsx`} maxHeight={420} />
          </li>
          {doc.extraFiles?.map((f) => (
            <li key={f}>
              And <code className="doc-inline">components/ui/{f}.tsx</code>:
              <CodeBlock className="mt-2" code={sources[f] ?? "// Loading…"} title={`components/ui/${f}.tsx`} maxHeight={320} />
            </li>
          ))}
        </ol>
      )}

      <h2 className="doc-h2" id="usage">Usage</h2>
      <CodeBlock code={doc.usage} />
      {doc.notes?.map((n) => <p key={n} className="doc-note mt-3">{renderInline(n)}</p>)}

      {rest.length > 0 && <h2 className="doc-h2" id="examples">Examples</h2>}
      {rest.map((ex) => <Preview key={ex.id} ex={ex} />)}

      {doc.props && (
        <>
          <h2 className="doc-h2" id="api">API</h2>
          <p className="doc-p">Everything else is passed through to the underlying element or Radix primitive.</p>
          <PropsTable props={doc.props} />
        </>
      )}
    </article>
  );
}
