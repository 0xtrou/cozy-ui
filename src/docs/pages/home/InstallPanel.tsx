import { useEffect, useRef, useState } from "react";
import { REGISTRY_NAMESPACE } from "../../content";
import { AgentPrompt } from "../../site/AgentPrompt";
import { CodeBlock } from "../../site/CodeBlock";
import { prefersReducedMotion } from "../../site/motion";
import { Reveal } from "../../site/Reveal";

const SPARKS = 8;

/** The install moment: a tactile panel. Pressing any copy button inside it makes the panel pop and throws a few
 * sparkles in kit colours (transform/opacity only; nothing under reduced motion). */
export function InstallPanel() {
  const [burst, setBurst] = useState(0);
  const timer = useRef<number>(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  const onClick = (e: React.MouseEvent) => {
    if (!(e.target as HTMLElement).closest(".doc-code__copy") || prefersReducedMotion()) return;
    setBurst((n) => n + 1);
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setBurst(0), 900);
  };
  return (
    <Reveal as="section" className="home-install-band" id="install-with-ai" aria-labelledby="install-title">
      <h2 id="install-title" className="home-h2">Install it in one prompt.</h2>
      <p className="home-p">Paste this into Claude Code, Cursor or Copilot. Your agent picks npm, the shadcn registry or plain CSS, wires the imports and checks the build. Prefer doing it yourself? It is one command.</p>
      <div className="home-installpanel" onClick={onClick} data-pop={burst ? "" : undefined} key="panel">
        <AgentPrompt className="home-install" maxHeight={220} />
        <CodeBlock className="home-install" code={`npm install @0xtrou/cozy-ui\n# or copy the source with the shadcn CLI\nnpx shadcn@latest add ${REGISTRY_NAMESPACE}/cozy-theme ${REGISTRY_NAMESPACE}/button`} />
        {burst > 0 && (
          <span className="home-sparks" aria-hidden="true" key={burst}>
            {Array.from({ length: SPARKS }, (_, i) => <i key={i} style={{ "--a": `${(360 / SPARKS) * i}deg`, "--c": i % 3 } as React.CSSProperties} />)}
          </span>
        )}
      </div>
    </Reveal>
  );
}
