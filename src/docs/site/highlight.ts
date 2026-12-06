// A tiny TSX/CSS/shell highlighter: enough colour to scan code, no dependency.
const rules: [string, RegExp][] = [
  ["comment", /\/\*[\s\S]*?\*\/|\/\/[^\n]*/y],
  ["string", /"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|`(?:[^`\\]|\\.)*`/y],
  ["tag", /<\/?[A-Za-z][\w.]*|\/?>/y],
  ["keyword", /\b(?:import|from|export|default|function|return|const|let|type|interface|extends|if|else|true|false|null|undefined|new|as|async|await|npx|npm|pnpm)\b/y],
  ["number", /\b\d+(?:\.\d+)?(?:px|ms|%|deg)?\b/y],
  ["attr", /\b[a-zA-Z-]+(?==)/y],
  ["prop", /--[\w-]+/y],
];

export type Token = { kind: string; text: string };

export function highlight(code: string): Token[] {
  const out: Token[] = [];
  let i = 0;
  let plain = "";
  while (i < code.length) {
    let hit = false;
    for (const [kind, re] of rules) {
      re.lastIndex = i;
      const m = re.exec(code);
      if (m && m[0].length) {
        if (plain) { out.push({ kind: "plain", text: plain }); plain = ""; }
        out.push({ kind, text: m[0] });
        i += m[0].length;
        hit = true;
        break;
      }
    }
    if (!hit) { plain += code[i]; i++; }
  }
  if (plain) out.push({ kind: "plain", text: plain });
  return out;
}
