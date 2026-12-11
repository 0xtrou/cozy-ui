// cozy-ui-stats: the live numbers behind the homepage's Community Quest, served at
// https://framework.solo.engineer/cozy-ui/api/stats by a Cloudflare Workers route (same origin as the docs, no CORS).
//
// The PostHog key stays in the Worker (secret POSTHOG_PERSONAL_API_KEY, scope `query:read` only). PostHog is asked at
// most once per FRESH_SECONDS per data centre: the answer is kept in the Workers Cache API. A second copy is kept for
// STALE_SECONDS so the page still gets numbers while PostHog is down. Only aggregates of the Cozy UI docs are returned:
// the project is shared with other sites, and site-stats-core.mjs pins the query and the output fields.
//
// Deploy: see workers/site-stats/README.md.
import { DEFAULT_HOST, DEFAULT_PROJECT_ID, fetchStats, pick } from "../../scripts/site-stats-core.mjs";

export const FRESH_SECONDS = 600;
export const STALE_SECONDS = 7 * 24 * 3600;
const BROWSER_SECONDS = 60;

const json = (body, status, cacheControl, extra = {}) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": cacheControl, "X-Content-Type-Options": "nosniff", ...extra },
  });

/** Cache keys live under the request's own origin, so the copies never mix between hosts. */
const keys = (url) => ({ fresh: new Request(`${url.origin}/cozy-ui/api/stats`), stale: new Request(`${url.origin}/cozy-ui/api/stats?last-good`) });

/** The Worker's logic with its dependencies passed in, so tests can run it without Cloudflare. */
export async function handle(request, env, ctx, { cache, fetchImpl = fetch } = {}) {
  if (request.method !== "GET" && request.method !== "HEAD") return json({ error: "method not allowed" }, 405, "no-store", { Allow: "GET, HEAD" });
  const url = new URL(request.url);
  const { fresh, stale } = keys(url);

  const hit = await cache.match(fresh);
  if (hit) return withHeader(hit, "X-Stats-Cache", "hit", { "Cache-Control": `public, max-age=${BROWSER_SECONDS}` });

  try {
    // Host, project and query are pinned in code; nothing from the request or the Worker's vars is passed on.
    const stats = await fetchStats({ key: env.POSTHOG_PERSONAL_API_KEY, host: DEFAULT_HOST, projectId: DEFAULT_PROJECT_ID, timeoutMs: 8_000, fetchImpl });
    const body = { ...pick(stats), live: true };
    const res = json(body, 200, `public, max-age=${BROWSER_SECONDS}, s-maxage=${FRESH_SECONDS}`, { "X-Stats-Cache": "miss" });
    ctx.waitUntil(Promise.all([
      cache.put(fresh, json(body, 200, `public, max-age=${FRESH_SECONDS}`)),
      cache.put(stale, json(body, 200, `public, max-age=${STALE_SECONDS}`)),
    ]));
    return res;
  } catch (err) {
    const last = await cache.match(stale);
    if (last) return withHeader(last, "X-Stats-Cache", "stale", { "Cache-Control": `public, max-age=${BROWSER_SECONDS}` });
    console.error(`cozy-ui-stats: ${err.message}`);
    return json({ error: "stats unavailable" }, 503, "no-store", { "Retry-After": "60" });
  }
}

function withHeader(res, name, value, extra = {}) {
  const out = new Response(res.body, res);
  out.headers.set(name, value);
  for (const [k, v] of Object.entries(extra)) out.headers.set(k, v);
  return out;
}

export default {
  fetch(request, env, ctx) {
    return handle(request, env, ctx, { cache: caches.default });
  },
};
