// Landing section for the v0.7 game kit: quests, farming, story screens, crafting and social.
// Every preview that reads the clock renders after mount, so the prerendered HTML and the
// first client render always match.
import { useEffect, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { QuestLog, QuestTracker, type Quest } from "@/components/ui/quest-log";
import { Achievements, achievementToast, type Achievement } from "@/components/ui/achievements";
import { DailyReward } from "@/components/ui/daily-reward";
import { PlotGrid, type PlotTile } from "@/components/ui/plot-grid";
import { GrowthTimer } from "@/components/ui/growth-timer";
import { DayClock, SeasonCalendar } from "@/components/ui/day-clock";
import { DialogueBox, type DialogueLine } from "@/components/ui/dialogue-box";
import { RewardReveal, type RevealReward } from "@/components/ui/reward-reveal";
import { GameMenu } from "@/components/ui/game-menu";
import { Crafting, type CraftJob, type Recipe } from "@/components/ui/crafting";
import { OrderBoard, type Order } from "@/components/ui/order-board";
import { Leaderboard } from "@/components/ui/leaderboard";
import { Coin, Grain, Pumpkin } from "../art";
import { Gem, Lantern, RabbitFace, Teapot } from "../art/game";
import { makeQuests } from "../examples/quest-log-data";
import { makeAchievements } from "../examples/achievements-data";
import { WEEK } from "../examples/daily-reward-data";
import { applyTool, startField, type FarmTool } from "../examples/plot-grid-data";
import { CRAFT_CATEGORIES, RECIPES, START_HAVE } from "../examples/crafting-data";
import { ORDER_HAVE, startOrders } from "../examples/order-board-data";
import { makeEntries } from "../examples/leaderboard-data";
import { Link } from "../site/router";

function useMounted() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted;
}

function Tile({ slug, title, text, children, wide, minHeight = 220 }: { slug: string; title: string; text: string; children: ReactNode; wide?: boolean; minHeight?: number }) {
  const mounted = useMounted();
  return (
    <div className={`home-kit__tile ${wide ? "home-kit__tile--wide" : ""}`}>
      <div className="home-kit__demo" style={{ minHeight }}>{mounted ? children : null}</div>
      <div className="home-kit__copy">
        <Link to={`/docs/components/${slug}`} className="home-kit__name">{title} →</Link>
        <p className="home-kit__text">{text}</p>
      </div>
    </div>
  );
}

const TOOLS: { id: string; label: string; tool: FarmTool }[] = [
  { id: "hoe", label: "Hoe", tool: { tool: "hoe" } },
  { id: "water", label: "Water", tool: { tool: "water" } },
  { id: "rice", label: "Rice seeds", tool: { tool: "seed", crop: "rice" } },
  { id: "harvest", label: "Harvest", tool: { tool: "harvest" } },
];

function Farm() {
  const [tiles, setTiles] = useState<PlotTile[]>(() => startField());
  const [pick, setPick] = useState("hoe");
  const tool = TOOLS.find((t) => t.id === pick)?.tool ?? null;
  const run = (list: PlotTile[], t: unknown) => {
    const ids = new Set(list.map((x) => x.id));
    setTiles((all) => all.map((tile) => (ids.has(tile.id) ? applyTool(tile, t as FarmTool | null).tile : tile)));
  };
  return (
    <div className="grid justify-items-center gap-3">
      <ToggleGroup type="single" value={pick} onValueChange={(v) => v && setPick(v)} aria-label="Farm tool">
        {TOOLS.map((t) => <ToggleGroupItem key={t.id} value={t.id}>{t.label}</ToggleGroupItem>)}
      </ToggleGroup>
      <PlotGrid
        tiles={tiles}
        columns={4}
        tileSize={64}
        tool={tool}
        onTileAction={(tile, t) => run([tile], t)}
        onTilesAction={(list, t) => run(list, t)}
        onTileReady={(tile) => setTiles((all) => all.map((x) => (x.id === tile.id ? { ...x, state: "ready" } : x)))}
      />
    </div>
  );
}

function Timers() {
  const [t] = useState(() => { const now = Date.now(); return { startedAt: now - 40_000, endsAt: now + 80_000 }; });
  const [gems, setGems] = useState(5);
  const [done, setDone] = useState<number | null>(null);
  const endsAt = done ?? t.endsAt;
  const speed = () => { setGems((g) => g - 2); setDone(Date.now()); };
  return (
    <div className="grid justify-items-center gap-3">
      <GrowthTimer variant="ring" label="Rice paddy" icon={<Grain />} startedAt={t.startedAt} endsAt={endsAt} speedUp={{ cost: { currency: "gem", amount: 2 } }} wallet={{ gem: gems }} onSpeedUp={speed} />
      <GrowthTimer variant="chip" label="Pumpkin" icon={<Pumpkin />} startedAt={t.startedAt} endsAt={t.endsAt + 60_000} />
    </div>
  );
}

function Clock() {
  const [minutes, setMinutes] = useState(7 * 60 + 30);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setMinutes((m) => (m + 10) % 1440), 250);
    return () => clearInterval(id);
  }, []);
  return <div className="grid place-items-center"><DayClock minutes={minutes} day={12} weekday="Fri" season="spring" weather="sunny" year={2} /></div>;
}

function Quests() {
  const [quests, setQuests] = useState<Quest[]>(() => makeQuests());
  return (
    <QuestLog
      quests={quests}
      height={360}
      defaultSelectedId="carp"
      onClaim={(q) => { setQuests((all) => all.map((x) => (x.id === q.id ? { ...x, status: "claimed" } : x))); toast.success(`Claimed "${q.title}"`); }}
      onTrack={(q, tracked) => setQuests((all) => all.map((x) => (x.id === q.id ? { ...x, tracked } : x)))}
    />
  );
}

function Daily() {
  const [claimed, setClaimed] = useState([1, 2, 3]);
  const canClaim = !claimed.includes(4);
  return (
    <DailyReward
      days={WEEK}
      claimedDays={claimed}
      currentDay={4}
      streak={canClaim ? 3 : 4}
      canClaim={canClaim}
      onClaim={(d) => { setClaimed((c) => [...c, d.day]); toast.success(`Day ${d.day} claimed`); }}
    />
  );
}

function Badges() {
  const [list] = useState<Achievement[]>(() => makeAchievements().slice(0, 10));
  return <Achievements achievements={list} onSelect={(a) => a?.unlockedAt && achievementToast(a)} />;
}

function Unlock() {
  const [list] = useState<Achievement[]>(() => makeAchievements().filter((a) => a.unlockedAt));
  const [i, setI] = useState(0);
  return (
    <div className="grid place-items-center">
      <Button variant="success" onClick={() => { achievementToast(list[i % list.length]); setI((n) => n + 1); }}>Unlock a badge</Button>
    </div>
  );
}

function Tracker() {
  const [quests] = useState<Quest[]>(() => makeQuests());
  return <div className="grid place-items-center"><QuestTracker quests={quests} /></div>;
}

function Workshop() {
  const [have, setHave] = useState(START_HAVE);
  const [queue, setQueue] = useState<CraftJob[]>([]);
  const craft = (recipe: Recipe, qty: number) => {
    setHave((h) => { const n = { ...h }; for (const g of recipe.ingredients) n[g.id] = (n[g.id] ?? 0) - g.qty * qty; return n; });
    const now = Date.now();
    setQueue((q) => [...q, { id: `${recipe.id}-${now}`, recipeId: recipe.id, qty, startedAt: now, endsAt: now + (recipe.time ?? 0) * qty }]);
  };
  return <Crafting recipes={RECIPES.slice(0, 5)} have={have} categories={CRAFT_CATEGORIES} defaultSelectedId="dumpling" onCraft={craft} queue={queue} onCollect={(job) => setQueue((q) => q.filter((j) => j.id !== job.id))} />;
}

function Orders() {
  const [orders, setOrders] = useState<Order[]>(() => startOrders(Date.now()).slice(0, 1));
  return (
    <OrderBoard
      orders={orders}
      have={ORDER_HAVE}
      title="Village orders"
      onDeliver={(o) => setOrders((all) => all.map((x) => (x.id === o.id ? { ...x, status: "delivered" } : x)))}
      onDiscard={(o) => setOrders((all) => all.filter((x) => x.id !== o.id))}
    />
  );
}

function Ranking() {
  const [period, setPeriod] = useState("week");
  const entries = makeEntries(1, 8, period === "week" ? 2 : 1, 6);
  return (
    <Leaderboard
      entries={entries}
      currentPlayerId="me"
      periods={[{ id: "day", label: "Today" }, { id: "week", label: "Week" }]}
      period={period}
      onPeriodChange={setPeriod}
      maxHeight={300}
    />
  );
}

const MEI = { name: "Mei the shopkeeper", portrait: <RabbitFace width="100%" height="100%" />, tone: "success" } as const;
const LINES: Record<string, Omit<DialogueLine, "id">> = {
  hello: { speaker: MEI, text: "Welcome to the village store! Fresh rice seeds and tea leaves today.", choices: [{ id: "news", label: "Any news?" }, { id: "bye", label: "Just looking, thanks." }] },
  news: { speaker: MEI, text: "The lantern festival is on Saturday. Bring your best pumpkin!" },
  bye: { speaker: MEI, text: "Come back any time. The kettle is always warm." },
};

function Talk() {
  const [node, setNode] = useState("hello");
  const line: DialogueLine = { id: node, ...LINES[node] };
  return <DialogueBox line={line} onChoose={(c) => setNode(c.id)} onAdvance={() => setNode("hello")} />;
}

const art = (A: typeof Coin) => <A width="100%" height="100%" />;
const CHEST: RevealReward[] = [
  { id: "coin", name: "Coins", amount: 250, icon: art(Coin), rarity: "common" },
  { id: "rice", name: "Rice seeds", amount: 12, icon: art(Grain), rarity: "uncommon" },
  { id: "teapot", name: "Jade teapot", icon: art(Teapot), rarity: "epic" },
  { id: "gem", name: "Moon gem", icon: art(Gem), rarity: "legendary" },
];

function Chest() {
  const [open, setOpen] = useState(false);
  return (
    <div className="grid place-items-center">
      <Button variant="reward" onClick={() => setOpen(true)}>Open the festival chest</Button>
      <RewardReveal open={open} onOpenChange={setOpen} variant="chest" title="Festival chest" subtitle="Neighbours left you a few gifts." rewards={CHEST} onClaim={() => setOpen(false)} />
    </div>
  );
}

function Pause() {
  const [open, setOpen] = useState(false);
  const [values, setValues] = useState<Record<string, unknown>>({ music: 60, sfx: 80, shake: true });
  return (
    <div className="grid place-items-center">
      <Button variant="secondary" onClick={() => setOpen(true)}>Pause</Button>
      <GameMenu
        open={open}
        onOpenChange={setOpen}
        items={[{ id: "resume", label: "Resume", primary: true }, { id: "settings", label: "Settings" }, { id: "quit", label: "Quit", destructive: true, confirm: "Quit without saving?" }]}
        settings={[
          { id: "music", section: "Sound", label: "Music", type: "slider", min: 0, max: 100, step: 5 },
          { id: "sfx", section: "Sound", label: "Sound effects", type: "slider", min: 0, max: 100, step: 5 },
          { id: "shake", section: "Graphics", label: "Screen shake", type: "switch" },
        ]}
        values={values}
        onValueChange={(id, v) => setValues((all) => ({ ...all, [id]: v }))}
        onAction={() => setOpen(false)}
      />
    </div>
  );
}

const EVENTS = [
  { day: 6, label: "Rice planting", kind: "farm" },
  { day: 15, label: "Lantern night", kind: "festival", icon: <Lantern /> },
  { day: 21, label: "Mei's birthday", kind: "birthday" },
];

export function NewGameKit() {
  return (
    <section className="home-kit" aria-labelledby="kit-new">
      <div className="home-kit__head">
        <p className="home-kit__eyebrow">New in 0.7</p>
        <h2 id="kit-new" className="home-h2">Quests, farming, crafting and more.</h2>
        <p className="home-p">Twelve more pieces for the games people actually make: a quest log and HUD tracker, achievements and a daily login reward, farm plots with growth timers and a day clock, NPC dialogue, a reward chest, a pause menu, crafting, delivery orders and a leaderboard. Same cozy look, Liquid Glass included, and still no game rules inside.</p>
      </div>
      <div className="home-kit__grid">
        <Tile slug="plot-grid" title="Plot Grid" wide minHeight={360} text="Farm plots: pick a tool and click or drag across the field. Crops grow through their stages and bounce when ready.">
          <Farm />
        </Tile>
        <Tile slug="growth-timer" title="Growth Timer" text="Countdown ring, bar or chip with a paid speed-up and a little pop when it is done.">
          <Timers />
        </Tile>
        <Tile slug="quest-log" title="Quest Log" wide minHeight={360} text="A journal with objectives, rewards and time left. Track, claim and abandon.">
          <Quests />
        </Tile>
        <Tile slug="day-clock" title="Day Clock" text="In-game time with a sky dial, sun and moon, season and weather.">
          <Clock />
        </Tile>
        <Tile slug="daily-reward" title="Daily Reward" wide minHeight={260} text="A login calendar with streaks, a claimable today, missed days and a big final reward.">
          <Daily />
        </Tile>
        <Tile slug="order-board" title="Order Board" text="Delivery orders pinned like notes, with a stamp when delivered.">
          <Orders />
        </Tile>
        <Tile slug="crafting" title="Crafting" wide minHeight={380} text="A recipe book and workbench: have and need per ingredient, a quantity stepper and a craft queue.">
          <Workshop />
        </Tile>
        <Tile slug="leaderboard" title="Leaderboard" minHeight={380} text="A podium, rank changes, period tabs and your own row pinned in view.">
          <Ranking />
        </Tile>
        <Tile slug="dialogue-box" title="Dialogue Box" wide text="NPC talk with a typewriter, a speaker plate and numbered choices. Your game owns the script.">
          <Talk />
        </Tile>
        <Tile slug="day-clock" title="Season Calendar" minHeight={120} text="A month of the season with festivals and birthdays.">
          <SeasonCalendar day={12} season="spring" year={2} events={EVENTS} showList={false} />
        </Tile>
        <Tile slug="achievements" title="Achievements" wide text="Badges with progress, hidden ones until found, and filters for unlocked and locked.">
          <Badges />
        </Tile>
        <Tile slug="quest-log" title="Quest Tracker" text="The tracked quests' objectives, small enough for a corner of the HUD.">
          <Tracker />
        </Tile>
        <Tile slug="reward-reveal" title="Reward Reveal" minHeight={120} text="A chest or level-up moment where rewards pop in with a rarity glow.">
          <Chest />
        </Tile>
        <Tile slug="game-menu" title="Game Menu" minHeight={120} text="A pause menu with a settings screen built from data.">
          <Pause />
        </Tile>
        <Tile slug="achievements" title="Achievement Toast" minHeight={120} text="Celebrate an unlock with a popping badge, one call from your game.">
          <Unlock />
        </Tile>
      </div>
    </section>
  );
}
