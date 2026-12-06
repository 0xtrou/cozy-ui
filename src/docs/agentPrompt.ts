// The AI agent install prompt. One source: agent-prompt.md, also copied into the READMEs
// (scripts/sync-agent-prompt.mjs) and into llms.txt (scripts/prerender.mjs).
// Imported only by lazy pages, so it stays out of the entry chunk.
import prompt from "./agent-prompt.md?raw";

export const AGENT_PROMPT = prompt.trim();
