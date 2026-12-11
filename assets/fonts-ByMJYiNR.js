var e=`// Web fonts for canvas text: a face only loads once something asks for it, and text painted before it has
// arrived is painted again. Needs react, so it lives apart from the painters of paint.ts, which the tests load
// without node_modules.
import * as React from "react";

/* ------------------------------------------------------------------ web fonts */

let fontsReady = false;
const fontWaiters = new Set<() => void>();
let fontsRequested = false;

/**
 * Text on a canvas needs its web font loaded before the first paint, and a font only loads once something
 * asks for it. Asks for the kit family on first use and tells every waiting face when it has arrived, so text
 * painted before that moment is painted again.
 */
function requestFonts(family: string, weights: readonly number[]) {
  if (typeof document === "undefined") return;
  if (!document.fonts) {
    fontsReady = true;
    return;
  }
  if (fontsRequested) return;
  fontsRequested = true;
  const faces = weights.map((weight) => document.fonts.load(\`\${weight} 16px \${family}\`).catch(() => undefined));
  Promise.all(faces).then(() => {
    fontsReady = true;
    for (const waiter of fontWaiters) waiter();
  });
}

/** True once the family is loaded in \`weights\` and canvas text can be painted with it. */
export function useSpatialFontsReady(family: string, weights: readonly number[]): boolean {
  return React.useSyncExternalStore(
    (listener) => {
      requestFonts(family, weights);
      fontWaiters.add(listener);
      return () => fontWaiters.delete(listener);
    },
    () => fontsReady,
    () => false,
  );
}
`;export{e as default};