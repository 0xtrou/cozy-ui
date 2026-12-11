// The cozy-ui-stats Worker (workers/site-stats): edge cache, stale fallback, and the page-side payload check.
// Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { handle, FRESH_SECONDS, STALE_SECONDS } from "../workers/site-stats/index.mjs";
import { toSiteStats } from "../src/docs/site/quest.ts";
import { PUBLIC_FIELDS, QUERY } from "../scripts/site-stats-core.mjs";

const URL_ = "https://framework.solo.engineer/cozy-ui/api/stats";
const posthogBody = {
  columns: ["pageviews", "visitors", "sessions", "countries", "components_explored", "since"],
  results: [[288, 24, 50, ["US", "VN"], 35, "2026-12-07T03:52:17.037Z"]],
};

/** A Cache API stand-in keyed by URL, recording the Cache-Control of each put. */
function fakeCache() {
  const store = new Map();
  return {
    store,
    async match(req) { const r = store.get(req.url); return r ? r.clone() : undefined; },
    async put(req, res) { store.set(req.url, res.clone()); },
  };
}
function fakeCtx() {
  const pending = [];
  return { pending, waitUntil: (p) => pending.push(p), settle: () => Promise.all(pending) };
}
function fakePostHog({ ok = true, status = 200, body = posthogBody, fail = false } = {}) {
  const calls = [];
  const fetchImpl = async (url, init) => {
    calls.push({ url, init });
    if (fail) throw new Error("network down");
    return new Response(JSON.stringify(body), { status: ok ? 200 : status });
  };
  return { calls, fetchImpl };
}
const env = { POSTHOG_PERSONAL_API_KEY: "phx_test" };

test("miss: asks PostHog once, answers live stats and fills both cache copies", async () => {
  const cache = fakeCache(); const ctx = fakeCtx(); const ph = fakePostHog();
  const res = await handle(new Request(URL_), env, ctx, { cache, fetchImpl: ph.fetchImpl });
  await ctx.settle();
  assert.equal(res.status, 200);
  assert.equal(res.headers.get("X-Stats-Cache"), "miss");
  assert.match(res.headers.get("Cache-Control"), new RegExp(`s-maxage=${FRESH_SECONDS}`));
  const body = await res.json();
  assert.equal(body.visitors, 24);
  assert.equal(body.live, true);
  assert.equal(ph.calls.length, 1);
  assert.equal(ph.calls[0].url, "https://us.posthog.com/api/projects/233876/query/");
  assert.equal(ph.calls[0].init.headers.Authorization, "Bearer phx_test");
  assert.equal(cache.store.get(URL_).headers.get("Cache-Control"), `public, max-age=${FRESH_SECONDS}`);
  assert.equal(cache.store.get(`${URL_}?last-good`).headers.get("Cache-Control"), `public, max-age=${STALE_SECONDS}`);
});

test("hit: a second request is served from the cache without calling PostHog", async () => {
  const cache = fakeCache(); const ph = fakePostHog();
  const ctx = fakeCtx();
  await handle(new Request(URL_), env, ctx, { cache, fetchImpl: ph.fetchImpl });
  await ctx.settle();
  const res = await handle(new Request(URL_ + "?utm=x"), env, fakeCtx(), { cache, fetchImpl: ph.fetchImpl });
  assert.equal(res.headers.get("X-Stats-Cache"), "hit");
  assert.equal(res.headers.get("Cache-Control"), "public, max-age=60");
  assert.equal((await res.json()).pageviews, 288);
  assert.equal(ph.calls.length, 1);
});

test("stale: when PostHog fails, the last good answer is served", async () => {
  const cache = fakeCache(); const ctx = fakeCtx();
  await handle(new Request(URL_), env, ctx, { cache, fetchImpl: fakePostHog().fetchImpl });
  await ctx.settle();
  cache.store.delete(URL_); // the fresh copy expired
  const res = await handle(new Request(URL_), env, fakeCtx(), { cache, fetchImpl: fakePostHog({ ok: false, status: 500 }).fetchImpl });
  assert.equal(res.status, 200);
  assert.equal(res.headers.get("X-Stats-Cache"), "stale");
  assert.equal((await res.json()).visitors, 24);
});

test("503: PostHog down and nothing cached", async (t) => {
  t.mock.method(console, "error", () => {});
  const res = await handle(new Request(URL_), env, fakeCtx(), { cache: fakeCache(), fetchImpl: fakePostHog({ fail: true }).fetchImpl });
  assert.equal(res.status, 503);
  assert.equal(res.headers.get("Retry-After"), "60");
  assert.equal(res.headers.get("Cache-Control"), "no-store");
  assert.deepEqual(await res.json(), { error: "stats unavailable" });
});

test("503 without a key, and the key never reaches the response", async (t) => {
  t.mock.method(console, "error", () => {});
  const ph = fakePostHog();
  const res = await handle(new Request(URL_), {}, fakeCtx(), { cache: fakeCache(), fetchImpl: ph.fetchImpl });
  assert.equal(res.status, 503);
  assert.equal(ph.calls.length, 0);
  const ok = await handle(new Request(URL_), env, fakeCtx(), { cache: fakeCache(), fetchImpl: ph.fetchImpl });
  assert.doesNotMatch(await ok.text(), /phx_test/);
});

test("405 for anything but GET and HEAD", async () => {
  const res = await handle(new Request(URL_, { method: "POST" }), env, fakeCtx(), { cache: fakeCache() });
  assert.equal(res.status, 405);
  assert.equal(res.headers.get("Allow"), "GET, HEAD");
});

test("toSiteStats accepts the Worker's payload and rejects anything malformed", () => {
  const good = { visitors: 24, sessions: 50, pageviews: 288, countries: ["US"], componentsExplored: 3, since: "2026-12-07T03:52:17.037Z", updatedAt: "2026-12-11T07:00:00.000Z", live: true };
  assert.deepEqual(toSiteStats(good), good);
  assert.equal(toSiteStats({ ...good, live: undefined }).live, false);
  assert.equal(toSiteStats(null), null);
  assert.equal(toSiteStats({ error: "stats unavailable" }), null);
  assert.equal(toSiteStats({ ...good, visitors: "24" }), null);
  assert.equal(toSiteStats({ ...good, visitors: -1 }), null);
  assert.equal(toSiteStats({ ...good, countries: ["<script>"] }), null);
  assert.equal(toSiteStats({ ...good, since: "yesterday" }), null);
});

test("scope: the query counts only Cozy UI docs pageviews on the public host", () => {
  assert.match(QUERY, /properties\.app = 'cozy-ui'/);
  assert.match(QUERY, /properties\.\$host = 'framework\.solo\.engineer'/);
  assert.match(QUERY, /startsWith\(properties\.\$pathname, '\/cozy-ui\/'\)/);
  assert.match(QUERY, /event = '\$pageview'/);
});

test("scope: nothing in the request or the Worker's env changes the project, host or query", async () => {
  const ph = fakePostHog();
  const hostile = new Request(URL_ + "?project=1&query=SELECT%20*%20FROM%20events&host=evil.example", {
    headers: { "X-PostHog-Project": "999", "X-Query": "SELECT * FROM persons" },
  });
  const res = await handle(hostile, { ...env, POSTHOG_HOST: "https://evil.example", POSTHOG_PROJECT_ID: "999" }, fakeCtx(), { cache: fakeCache(), fetchImpl: ph.fetchImpl });
  assert.equal(res.status, 200);
  assert.equal(ph.calls.length, 1);
  assert.equal(ph.calls[0].url, "https://us.posthog.com/api/projects/233876/query/");
  assert.equal(JSON.parse(ph.calls[0].init.body).query.query, QUERY);
});

test("scope: the response holds only the public fields, even if PostHog sends more", async () => {
  const body = {
    columns: [...posthogBody.columns, "emails", "paths"],
    results: [[...posthogBody.results[0], ["someone@example.com"], ["/secret"]]],
  };
  const res = await handle(new Request(URL_), env, fakeCtx(), { cache: fakeCache(), fetchImpl: fakePostHog({ body }).fetchImpl });
  const text = await res.text();
  assert.deepEqual(Object.keys(JSON.parse(text)), [...PUBLIC_FIELDS, "live"]);
  assert.doesNotMatch(text, /example\.com|secret/);
});
