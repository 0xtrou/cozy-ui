import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import "@/styles/index.css";
import { App } from "@/docs/App";
import { stripBase } from "@/docs/site/router";

const root = document.getElementById("root")!;
const app = (
  <StrictMode>
    <App path={stripBase(window.location.pathname)} />
  </StrictMode>
);
// Pages are prerendered for search engines; hydrate when markup is present.
if (root.hasChildNodes()) hydrateRoot(root, app);
else createRoot(root).render(app);
