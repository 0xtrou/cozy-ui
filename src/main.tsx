import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import "@/styles/index.css";
import { App } from "@/docs/App";
import { stripBase } from "@/docs/site/router";
import { installDocsEmulator, xrEmulateRequested } from "@/docs/xr-flag";

const root = document.getElementById("root")!;
const app = (
  <StrictMode>
    <App path={stripBase(window.location.pathname)} />
  </StrictMode>
);
const mount = () => {
  // Pages are prerendered for search engines; hydrate when markup is present.
  if (root.hasChildNodes()) hydrateRoot(root, app);
  else createRoot(root).render(app);
};
// ?xr=emulate (docs only): install the emulated headset before anything reads navigator.xr. If the emulator fails
// to load the site still mounts.
if (xrEmulateRequested(window.location.search)) void installDocsEmulator().then(mount, mount);
else mount();

// Analytics (docs site only), in its own chunk so it never delays the first paint or hydration.
void import("@/docs/analytics").then((m) => m.initAnalytics());
