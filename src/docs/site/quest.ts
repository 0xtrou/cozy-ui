// Pure logic for the homepage "Community Quest": turns the build-time PostHog snapshot (src/docs/site-stats.ts)
// into a milestone track and achievement badges. No React here, so tests/site-quest.test.mjs can load it directly.

export type SiteStats = {
  /** Unique visitors (PostHog persons) on the public docs host. */
  visitors: number;
  sessions: number;
  pageviews: number;
  /** ISO country codes seen, sorted. */
  countries: string[];
  /** Distinct component docs pages visited (/docs/components/<slug>). */
  componentsExplored: number;
  /** When the first pageview was recorded (ISO), or null when there is no data. */
  since: string | null;
  /** When this snapshot was taken (ISO), or null for the placeholder. */
  updatedAt: string | null;
};

/** Visitor milestones on the quest track. Past the last one, the track keeps doubling. */
export const VISITOR_MILESTONES = [10, 50, 100, 250, 500, 1000, 2500, 5000, 10000] as const;

export type Milestone = {
  /** The milestone being worked towards. */
  target: number;
  /** The last milestone reached, 0 before the first. */
  previous: number;
  /** Progress from `previous` to `target`, 0 to 100. */
  percent: number;
  /** Visitors still needed. */
  remaining: number;
  /** How many milestones are behind us. */
  reached: number;
};

export function nextMilestone(visitors: number, milestones: readonly number[] = VISITOR_MILESTONES): Milestone {
  const v = Math.max(0, Math.floor(visitors));
  const steps = [...milestones];
  while (steps[steps.length - 1] <= v) steps.push(steps[steps.length - 1] * 2);
  const index = steps.findIndex((m) => m > v);
  const target = steps[index];
  const previous = index === 0 ? 0 : steps[index - 1];
  const percent = Math.round(((v - previous) / (target - previous)) * 100);
  return { target, previous, percent: Math.min(100, Math.max(0, percent)), remaining: target - v, reached: index };
}

export type QuestBadge = {
  id: string;
  name: string;
  description: string;
  points: number;
  rarity: "common" | "uncommon" | "rare" | "epic" | "legendary";
  current: number;
  target: number;
  unlocked: boolean;
};

type BadgeRule = Omit<QuestBadge, "current" | "unlocked"> & { metric: (s: SiteStats) => number };

const RULES: BadgeRule[] = [
  { id: "first-steps", name: "First steps", description: "The first 10 explorers visited the docs.", points: 10, rarity: "common", target: 10, metric: (s) => s.visitors },
  { id: "village", name: "A small village", description: "50 explorers have stopped by.", points: 25, rarity: "uncommon", target: 50, metric: (s) => s.visitors },
  { id: "town", name: "Growing town", description: "100 explorers have visited.", points: 50, rarity: "rare", target: 100, metric: (s) => s.visitors },
  { id: "city", name: "Busy city", description: "1,000 explorers have visited.", points: 100, rarity: "legendary", target: 1000, metric: (s) => s.visitors },
  { id: "passport", name: "Passport stamps", description: "Visitors from 5 countries.", points: 15, rarity: "common", target: 5, metric: (s) => s.countries.length },
  { id: "world-tour", name: "World tour", description: "Visitors from 25 countries.", points: 60, rarity: "epic", target: 25, metric: (s) => s.countries.length },
  { id: "regulars", name: "Regulars", description: "100 visits to the docs.", points: 20, rarity: "uncommon", target: 100, metric: (s) => s.sessions },
  { id: "page-turner", name: "Page turner", description: "1,000 pages read.", points: 30, rarity: "rare", target: 1000, metric: (s) => s.pageviews },
  { id: "collector", name: "Collector", description: "The community has opened 30 component pages.", points: 40, rarity: "epic", target: 30, metric: (s) => s.componentsExplored },
];

export function questBadges(stats: SiteStats): QuestBadge[] {
  return RULES.map(({ metric, ...rule }) => {
    const current = Math.max(0, Math.floor(metric(stats)));
    return { ...rule, current: Math.min(current, rule.target), unlocked: current >= rule.target };
  });
}

/** Regional-indicator flag emoji for a two-letter country code; empty for anything else. */
export function countryFlag(code: string): string {
  if (!/^[A-Za-z]{2}$/.test(code)) return "";
  return String.fromCodePoint(...[...code.toUpperCase()].map((c) => 0x1f1e6 + c.charCodeAt(0) - 65));
}

export function hasStats(stats: SiteStats): boolean {
  return stats.updatedAt != null && stats.visitors > 0;
}

/** Reads the live payload from /api/stats. Returns null unless it has the full SiteStats shape. */
export function toSiteStats(raw: unknown): (SiteStats & { live: boolean }) | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const count = (v: unknown) => typeof v === "number" && Number.isFinite(v) && v >= 0;
  const iso = (v: unknown) => typeof v === "string" && !Number.isNaN(Date.parse(v));
  if (![r.visitors, r.sessions, r.pageviews, r.componentsExplored].every(count)) return null;
  if (!Array.isArray(r.countries) || !r.countries.every((c) => typeof c === "string" && /^[A-Z]{2}$/.test(c))) return null;
  if (!iso(r.since) || !iso(r.updatedAt)) return null;
  return {
    visitors: r.visitors as number, sessions: r.sessions as number, pageviews: r.pageviews as number,
    countries: r.countries as string[], componentsExplored: r.componentsExplored as number,
    since: r.since as string, updatedAt: r.updatedAt as string, live: r.live === true,
  };
}
