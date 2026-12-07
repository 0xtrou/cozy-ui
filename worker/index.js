// cozy-ui-docs: serves https://frameworks.solo.engineer/cozy-ui/ by proxying GitHub Pages
// (https://0xtrou.github.io/cozy-ui/, published by .github/workflows/pages.yml).
// Status, body and headers (content-type, cache-control, etag, CORS) pass through; redirects that point
// at github.io are rewritten to this host. Deploy by hand: npm run deploy (wrangler.jsonc).
const ORIGIN = "https://0xtrou.github.io";
const SLUG = "/cozy-ui";

export default {
  async fetch(request) {
    const url = new URL(request.url);
    // The route is "frameworks.solo.engineer/cozy-ui*", so it also sees e.g. /cozy-uix: not ours.
    if (url.pathname !== SLUG && !url.pathname.startsWith(`${SLUG}/`)) return new Response("Not found", { status: 404 });
    if (url.pathname === SLUG) return Response.redirect(`${url.origin}${SLUG}/${url.search}`, 301);
    if (request.method !== "GET" && request.method !== "HEAD") return new Response("Method not allowed", { status: 405, headers: { allow: "GET, HEAD" } });

    const upstream = await fetch(ORIGIN + url.pathname + url.search, {
      method: request.method,
      headers: pick(request.headers, ["accept", "accept-encoding", "if-none-match", "if-modified-since", "range", "user-agent"]),
      redirect: "manual",
      cf: { cacheEverything: true },
    });

    const headers = new Headers(upstream.headers);
    const location = headers.get("location");
    if (location) {
      const to = new URL(location, ORIGIN);
      if (to.hostname === "0xtrou.github.io") headers.set("location", `${url.origin}${to.pathname}${to.search}${to.hash}`);
    }
    for (const h of ["x-github-request-id", "x-fastly-request-id", "x-served-by", "x-cache", "x-cache-hits", "x-timer", "via", "x-proxy-cache"]) headers.delete(h);
    return new Response(upstream.body, { status: upstream.status, statusText: upstream.statusText, headers });
  },
};

function pick(from, names) {
  const out = new Headers();
  for (const n of names) if (from.has(n)) out.set(n, from.get(n));
  return out;
}
