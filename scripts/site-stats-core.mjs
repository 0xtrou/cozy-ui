// The docs site's traffic numbers from PostHog, shared by the build-time snapshot (scripts/fetch-site-stats.mjs) and
// the live endpoint (workers/site-stats). Plain JavaScript with no Node or Worker APIs, so both can import it.
// Only aggregates leave PostHog: counts and country codes, never anything about a single visitor.

export const DEFAULT_HOST = "https://us.posthog.com";
export const DEFAULT_PROJECT_ID = "233876";

// Pageviews from the docs only: src/docs/analytics.ts tags every event with app = "cozy-ui" and loads PostHog only on
// the public host. Bots that run JavaScript are dropped with PostHog's traffic classifier.
export const QUERY = `
SELECT
  count() AS pageviews,
  count(DISTINCT person_id) AS visitors,
  count(DISTINCT $session_id) AS sessions,
  arraySort(groupUniqArray(properties.$geoip_country_code)) AS countries,
  count(DISTINCT if(properties.$pathname LIKE '%/docs/components/%', properties.$pathname, NULL)) AS components_explored,
  min(timestamp) AS since
FROM events
WHERE event = '$pageview'
  AND properties.app = 'cozy-ui'
  AND NOT isLikelyBot(properties.$raw_user_agent)
`;

/** Turns PostHog's query response into the SiteStats shape (src/docs/site/quest.ts). Throws on anything unexpected. */
export function parseStats(response, now = new Date()) {
  const columns = response?.columns;
  const row = response?.results?.[0];
  if (!Array.isArray(columns) || !Array.isArray(row)) throw new Error("PostHog returned no result row");
  const get = (name) => {
    const i = columns.indexOf(name);
    if (i < 0) throw new Error(`PostHog returned no ${name} column`);
    return row[i];
  };
  const int = (name) => {
    const n = Number(get(name));
    if (!Number.isFinite(n) || n < 0) throw new Error(`PostHog column ${name} is not a count`);
    return Math.floor(n);
  };
  const countries = (get("countries") ?? []).filter((c) => typeof c === "string" && /^[A-Z]{2}$/.test(c));
  const since = get("since");
  return {
    visitors: int("visitors"),
    sessions: int("sessions"),
    pageviews: int("pageviews"),
    countries,
    componentsExplored: int("components_explored"),
    since: since ? new Date(since).toISOString() : null,
    updatedAt: now.toISOString(),
  };
}

/**
 * Runs the query and returns SiteStats. Needs a PostHog personal API key with the `query:read` scope.
 * `fetchImpl` is injectable for tests.
 */
export async function fetchStats({ key, host = DEFAULT_HOST, projectId = DEFAULT_PROJECT_ID, timeoutMs = 20_000, fetchImpl = fetch, now = () => new Date() }) {
  if (!key) throw new Error("no PostHog key");
  const res = await fetchImpl(`${host}/api/projects/${projectId}/query/`, {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query: { kind: "HogQLQuery", query: QUERY }, name: "cozy-ui docs site stats" }),
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!res.ok) throw new Error(`PostHog answered ${res.status}`);
  return parseStats(await res.json(), now());
}
