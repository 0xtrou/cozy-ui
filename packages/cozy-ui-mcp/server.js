#!/usr/bin/env node
// Cozy UI MCP server (stdio). Everything it serves is bundled in data.json, built from the docs site,
// so it works offline and always matches the published version.
//
// Resources (mcpfs: resources/…): cozy-ui://overview.md, cozy-ui://install.md, cozy-ui://palettes.md,
//   cozy-ui://tokens.json and one cozy-ui://components/<slug>.md per component.
// Tools (mcpfs: tools/…): list_components, get_component, search_docs, get_install_command.
import { readFileSync } from "node:fs";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

const data = JSON.parse(readFileSync(new URL("./data.json", import.meta.url), "utf8"));
const pkg = JSON.parse(readFileSync(new URL("./package.json", import.meta.url), "utf8"));
const bySlug = new Map(data.components.map((c) => [c.slug, c]));
const text = (t) => ({ content: [{ type: "text", text: t }] });
const findComponent = (name) => {
  const key = String(name).toLowerCase().trim().replace(/\s+/g, "-");
  return bySlug.get(key) ?? data.components.find((c) => c.title.toLowerCase() === String(name).toLowerCase().trim() || c.file === key);
};

const server = new McpServer({ name: "cozy-ui", title: "Cozy UI", version: pkg.version });

const md = (uri, name, title, description, body) =>
  server.registerResource(name, uri, { title, description, mimeType: "text/markdown" }, async (u) => ({ contents: [{ uri: u.href, mimeType: "text/markdown", text: body }] }));

md("cozy-ui://overview.md", "overview", "Cozy UI overview", "What Cozy UI is, the component list and where the docs live.", data.overview);
md("cozy-ui://install.md", "install", "Install Cozy UI", "npm package and shadcn CLI install steps.", data.install);
md("cozy-ui://palettes.md", "palettes", "Palettes", "The five colour palettes and their roles.", data.palettes);
server.registerResource("tokens", "cozy-ui://tokens.json", { title: "Design tokens", description: "Base tokens and palette colour roles (tokens.json).", mimeType: "application/json" },
  async (u) => ({ contents: [{ uri: u.href, mimeType: "application/json", text: JSON.stringify(data.tokens, null, 2) }] }));
for (const c of data.components) {
  md(`cozy-ui://components/${c.slug}.md`, `component-${c.slug}`, c.title, c.description, c.markdown);
}

server.registerTool("list_components", {
  title: "List components",
  description: "Lists every Cozy UI component with a one-line description.",
  inputSchema: {},
}, async () => text(data.components.map((c) => `- ${c.title} (${c.slug}): ${c.description}`).join("\n")));

server.registerTool("get_component", {
  title: "Get a component",
  description: "Full docs for one component: description, install commands, usage, props, an example and the source.",
  inputSchema: { name: z.string().describe("Component name or slug, e.g. \"button\", \"Data Table\", \"data-table\"") },
}, async ({ name }) => {
  const c = findComponent(name);
  return c ? text(c.markdown) : text(`No component named "${name}". Available: ${data.components.map((x) => x.slug).join(", ")}`);
});

server.registerTool("search_docs", {
  title: "Search the docs",
  description: "Searches component docs, install steps and palette docs. Returns the best matches with a short excerpt.",
  inputSchema: {
    query: z.string().describe("Words to look for, e.g. \"sticky header\" or \"dark palette\""),
    limit: z.number().int().min(1).max(20).optional().describe("Maximum results (default 5)"),
  },
}, async ({ query, limit = 5 }) => {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const docs = [
    ...data.components.map((c) => ({ id: `cozy-ui://components/${c.slug}.md`, title: c.title, body: c.markdown })),
    { id: "cozy-ui://install.md", title: "Install", body: data.install },
    { id: "cozy-ui://palettes.md", title: "Palettes", body: data.palettes },
    { id: "cozy-ui://overview.md", title: "Overview", body: data.overview },
  ];
  const scored = docs
    .map((d) => {
      const hay = `${d.title}\n${d.body}`.toLowerCase();
      const score = words.reduce((s, w) => s + (hay.split(w).length - 1) + (d.title.toLowerCase().includes(w) ? 10 : 0), 0);
      const at = Math.max(0, hay.indexOf(words[0] ?? ""));
      return { ...d, score, excerpt: d.body.slice(Math.max(0, at - 80), at + 220).replace(/\s+/g, " ").trim() };
    })
    .filter((d) => d.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
  return text(scored.length ? scored.map((d) => `## ${d.title}\n${d.id}\n…${d.excerpt}…`).join("\n\n") : `No results for "${query}".`);
});

server.registerTool("get_install_command", {
  title: "Install command",
  description: "The command to add one or more components, with the npm package or the shadcn CLI.",
  inputSchema: {
    components: z.array(z.string()).min(1).describe("Component names or slugs"),
    method: z.enum(["npm", "shadcn"]).optional().describe("npm (prebuilt package) or shadcn (copy source). Default shadcn."),
  },
}, async ({ components, method = "shadcn" }) => {
  const found = components.map(findComponent);
  const missing = components.filter((_, i) => !found[i]);
  if (missing.length) return text(`Unknown component(s): ${missing.join(", ")}`);
  if (method === "npm") {
    const names = found.flatMap((c) => c.exports).join(", ");
    return text(`npm install @0xtrou/cozy-ui\n\n// once, at the root\nimport "@0xtrou/cozy-ui/styles.css";\n\nimport { ${names} } from "@0xtrou/cozy-ui";`);
  }
  return text(`# components.json → "registries": { "${data.namespace}": "${data.registryUrl}/{name}.json" }\nnpx shadcn@latest add ${data.namespace}/cozy-theme ${found.map((c) => `${data.namespace}/${c.file}`).join(" ")}`);
});

await server.connect(new StdioServerTransport());
