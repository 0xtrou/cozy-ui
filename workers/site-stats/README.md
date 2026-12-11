# cozy-ui-stats

The live numbers behind the homepage's Community Quest, at
[`framework.solo.engineer/cozy-ui/api/stats`](https://framework.solo.engineer/cozy-ui/api/stats).

```json
{ "visitors": 24, "sessions": 50, "pageviews": 288, "countries": ["US", "VN"], "componentsExplored": 35,
  "since": "2026-12-07T03:52:17.037Z", "updatedAt": "2026-12-11T09:00:00.000Z", "live": true }
```

- **Source.** One fixed HogQL query on PostHog (`scripts/site-stats-core.mjs`, shared with the build-time snapshot).
- **Scope.** PostHog project 233876 is shared with other sites (solo.engineer, publication, gumpbox, snapfzz, ...).
  Only Cozy UI docs pageviews are counted: `app = cozy-ui`, host `framework.solo.engineer`, path under `/cozy-ui/`,
  bots excluded. Host, project and query are constants in code; the Worker reads nothing from the request (query
  string, body, headers) and has no vars. The response holds only `PUBLIC_FIELDS` plus `live`: aggregate counts,
  country codes and two timestamps, never events, persons, paths or anything from another site.
- **Cache.** The answer is kept in the Workers Cache API for 10 minutes per data centre, so PostHog is queried at
  most once per 10 minutes per data centre whatever the traffic. Browsers may reuse it for 60 seconds. A last good copy is kept for
  7 days and served (`X-Stats-Cache: stale`) when PostHog fails; with neither, the endpoint answers 503 and the page
  keeps the snapshot it was built with.
- **Secret.** `POSTHOG_PERSONAL_API_KEY`: a PostHog personal API key with read-only scopes (`query:read` is all it
  needs), limited to project 233876. Never a key with write scopes: this Worker answers the public internet.
- **Route.** `framework.solo.engineer/cozy-ui/api/stats` in the `solo.engineer` zone. The hostname is a proxied CNAME
  to Vercel, so the route runs on Cloudflare before the Vercel rewrite to GitHub Pages. The route and the Worker
  are listed in `deploy/production.json` here and in the solo.engineer deploy manifest.

## Deploy

Needs `CLOUDFLARE_API_TOKEN` (Workers scripts and routes for the solo.engineer zone) and `CLOUDFLARE_ACCOUNT_ID`.

```bash
npx wrangler deploy -c workers/site-stats/wrangler.toml
npx wrangler secret put POSTHOG_PERSONAL_API_KEY -c workers/site-stats/wrangler.toml
curl -sI https://framework.solo.engineer/cozy-ui/api/stats   # 200, X-Stats-Cache: miss, then hit
```
