import { useState } from "react";
import { AgentPrompt } from "../site/AgentPrompt";
import { CodeBlock } from "../site/CodeBlock";
import { Link } from "../site/router";
import { REGISTRY_LEGACY_NAMESPACE, REGISTRY_NAMESPACE, REGISTRY_URL } from "../content";

const ns = REGISTRY_NAMESPACE;
const legacyNs = REGISTRY_LEGACY_NAMESPACE;
const CDN = "https://unpkg.com/@0xtrou/cozy-ui/dist";

const PATHS = [
  { who: "Anyone with an AI coding agent", id: "agent-prompt", use: "Agent prompt", why: "Paste one prompt; the agent picks the path below and installs it." },
  { who: "React team that wants it working today", id: "npm", use: "npm package", why: "One install, prebuilt styles, no Tailwind needed." },
  { who: "Project already on shadcn/ui", id: "shadcn", use: "shadcn registry", why: "Code is copied into your repo, so you can change anything." },
  { who: "Any other stack (Vue, Svelte, plain HTML)", id: "css", use: "CSS only", why: "The look is plain CSS classes; no React needed." },
  { who: "Team using an AI coding assistant", id: "ai", use: "MCP server", why: "The assistant reads the real docs instead of guessing props." },
  { who: "Game team on Unity", id: "unity", use: "Unity guide", why: "Same tokens and class names in USS." },
  { who: "Designer", id: "design", use: "Tokens", why: "One JSON file holds every colour, depth and timing." },
];

export function Installation() {
  const [css, setCss] = useState<string | null>(null);
  return (
    <article>
      <h1 className="doc-h1">Installation</h1>
      <AgentPrompt className="mt-6" />
      <p className="doc-lead">Pick the path that matches your team. Each one gets you to a pressable cozy button in a few minutes.</p>

      <div className="doc-table-wrap">
        <table className="doc-table">
          <thead><tr><th>You are</th><th>Use</th><th>Why this path</th></tr></thead>
          <tbody>
            {PATHS.map((p) => (
              <tr key={p.id}><td>{p.who}</td><td><a href={`#${p.id}`}>{p.use}</a></td><td>{p.why}</td></tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2 className="doc-h2" id="npm">React app: npm package</h2>
      <p className="doc-p">Fastest to ship. React 18 or 19, in Vite, Next.js or Remix. Tailwind is optional. Import the styles once, in your root entry file: <code className="doc-inline">src/main.tsx</code> (Vite), <code className="doc-inline">app/layout.tsx</code> (Next.js App Router), <code className="doc-inline">pages/_app.tsx</code> (Pages Router) or <code className="doc-inline">app/root.tsx</code> (Remix, React Router).</p>
      <CodeBlock code="npm install @0xtrou/cozy-ui" />
      <CodeBlock className="mt-3" title="app.tsx" code={`import "@0xtrou/cozy-ui/fonts.css";\nimport "@0xtrou/cozy-ui/styles.css";\nimport { Button, Toaster, TooltipProvider, toast } from "@0xtrou/cozy-ui";\n\nexport default function App() {\n  return (\n    <TooltipProvider>\n      <Toaster />\n      <Button variant="reward" onClick={() => toast.success("Harvested!")}>Harvest</Button>\n    </TooltipProvider>\n  );\n}`} />
      <ul className="doc-p mt-4 list-disc pl-5">
        <li>On Tailwind CSS v4: import <code className="doc-inline">@0xtrou/cozy-ui/cozy.css</code> instead of <code className="doc-inline">styles.css</code>.</li>
        <li>Pay only for what you use: components are separate ES modules. A Button-only app adds about 11 KB gzip. You can also import one directly: <code className="doc-inline">@0xtrou/cozy-ui/button</code>.</li>
      </ul>

      <h2 className="doc-h2" id="shadcn">shadcn/ui project: own the code (GitHub Registry)</h2>
      <p className="doc-p">Best when you want to customise. Cozy UI ships as a native <a href="https://ui.shadcn.com/docs/registry/github" rel="noopener">shadcn GitHub Registry</a> — no <code className="doc-inline">components.json</code> registry config required. Needs shadcn/ui with Tailwind CSS v4; run <code className="doc-inline">npx shadcn@latest init</code> first if you have no <code className="doc-inline">components.json</code>.</p>
      <h3 className="doc-h3 mt-6">1. Add the theme, font and components</h3>
      <CodeBlock className="mt-3" code={`npx shadcn@latest add ${ns}/cozy-theme ${ns}/button ${ns}/card\nnpm install @fontsource/nunito`} />
      <p className="doc-p mt-3">Browse what is available with <code className="doc-inline">npx shadcn@latest list {ns}</code> and <code className="doc-inline">npx shadcn@latest search {ns} -q knob</code>. To pin a release, add the tag to the item, for example <code className="doc-inline">{ns}/button#v0.7.2</code>. A pin applies to that item only: the Cozy items it depends on are read from the default branch. When every part must come from one version, install the <Link to="/docs/installation#npm">npm package</Link> instead.</p>
      <h3 className="doc-h3 mt-6">2. Import the styles</h3>
      <p className="doc-p">In your global CSS file, after the shadcn variables, so the cozy palette wins. <code className="doc-inline">cozy-theme</code> writes <code className="doc-inline">styles/cozy.css</code>; use the relative path to it:</p>
      <CodeBlock title="app/globals.css" code={`@import "@fontsource/nunito/400.css";\n@import "@fontsource/nunito/200.css";\n@import "./styles/cozy.css";\n\nbody {\n  background: var(--cz-page);\n  color: var(--cz-text);\n  font-family: var(--cz-font-family);\n}`} />
      <details className="mt-4">
        <summary className="cursor-pointer py-2">Using an older shadcn CLI? Configure the URL registry</summary>
        <p className="doc-p">Older CLI versions that do not support GitHub Registries can point <code className="doc-inline">components.json</code> at the static JSON mirror:</p>
        <CodeBlock className="mt-2" title="components.json" code={`{\n  "registries": {\n    "${legacyNs}": "${REGISTRY_URL}/{name}.json"\n  }\n}`} />
      </details>
      <details className="mt-4" onToggle={(e) => (e.currentTarget as HTMLDetailsElement).open && css === null && import("../../../public/r/cozy.css?raw").then((m) => setCss(m.default))}>
        <summary className="cursor-pointer py-2">No CLI? Copy cozy.css by hand</summary>
        <p className="doc-p">Then copy component files from each page's <strong className="font-normal">Manual</strong> tab. They need <code className="doc-inline">radix-ui</code>, <code className="doc-inline">class-variance-authority</code>, <code className="doc-inline">clsx</code>, <code className="doc-inline">tailwind-merge</code> (and <code className="doc-inline">sonner</code> for toasts).</p>
        <CodeBlock title="styles/cozy.css" code={css ?? "/* Loading… */"} maxHeight={480} />
      </details>

      <h2 className="doc-h2" id="css">Any stack: CSS only</h2>
      <p className="doc-p">For Vue, Svelte, server-rendered pages or a quick prototype. You get the look and motion; behaviour such as dialogs, menus and focus is yours to add.</p>
      <CodeBlock title="index.html" code={`<link rel="stylesheet" href="${CDN}/fonts.css" />\n<link rel="stylesheet" href="${CDN}/cozy.css" />\n\n<button class="cz-button cz-button--reward">Harvest</button>\n<div class="cz-card"><div class="cz-card__title">Rice field</div></div>`} />

      <h2 className="doc-h2" id="ai">AI assistant: MCP server</h2>
      <p className="doc-p">Your assistant looks up components, props and install commands from the real docs, so it writes working code the first time.</p>
      <CodeBlock code="claude mcp add cozy-ui -- npx -y @0xtrou/cozy-ui-mcp" />
      <p className="doc-p mt-4">Cursor, VS Code, mcpfs and other clients: see <Link to="/docs/mcp">MCP server</Link>.</p>

      <h2 className="doc-h2" id="unity">Game team: Unity UI Toolkit</h2>
      <p className="doc-p">Keep one visual language between your web pages and your game. Tokens become USS variables and class names stay the same: <Link to="/docs/unity">Unity guide</Link>.</p>

      <h2 className="doc-h2" id="design">Designer: tokens</h2>
      <p className="doc-p"><code className="doc-inline">@0xtrou/cozy-ui/tokens.json</code> holds radius, depth, shadows, spacing, type, motion and the five palettes. See <Link to="/docs/tokens">Tokens</Link> and <Link to="/docs/palettes">Palettes</Link>.</p>

      <h2 className="doc-h2" id="palette">Choose a palette</h2>
      <p className="doc-p">Every path: set <code className="doc-inline">{'<html data-palette="meadow">'}</code>, or leave it out to follow the system (Village by day, Lantern at night).</p>
    </article>
  );
}
