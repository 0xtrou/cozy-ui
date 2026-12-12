# SOW 06: `SpatialCurrencyBar`, the component

_Plan: ./plan.md · Conviction: ./conviction.md · Depends on: SOW 01, 02, 04, 05 (the icon's outline, the text spec, the state and the parts) · Parallel-safe: no: SOW 07 needs it_
_Status: todo · Assignee: implementer_

## Goal
The kit's wallet drawn in depth: one sunken pill chip on a 3px drop for each currency, with the currency's icon, a heavy amount that counts to its new value, "/ max" and a thin bar for a capped currency, a + button, a delta pill that rises off a changed chip, and a "not enough" shake; every length the rule's, every animation the rule's own shorthand. A chip is a button when the app gives `onCurrencySelect`; otherwise it is a status on the DOM mirror that says its amount and, once changes settle, what changed. It is the first of the 19 Game kit twins and the template for the HUD ones.

## Files
| Action | Path | What goes in it |
|---|---|---|
| create | `src/spatial/components/spatial-currency-bar.tsx` | below, verbatim |
| modify | `tests/spatial-currency-bar.test.mjs` | append the block below at the end of the file |

## API (exact)
```ts
export type SpatialCurrencyBarProps = {
  id?: string; wallet: Record<string, number>; currencies?: Record<string, Currency>;   // Currency from "@/components/ui/economy-core"
  show?: string[]; onAdd?: (id: string) => void; addable?: string[]; caps?: Record<string, number>;
  highlight?: string | null; onHighlightEnd?: (id: string) => void; compact?: boolean;
  size?: "sm" | "md" | "lg"; orientation?: "horizontal" | "vertical"; onCurrencySelect?: (id: string) => void;
  labels?: Partial<CurrencyBarLabels>; material?: CozySpatialMaterial;
  position?: [number, number, number]; rotation?: [number, number, number]; scale?: number; box?: SpatialBox; lift?: number;
};
export { SpatialCurrencyBar };   // the one export statement, last line of the file (scripts/spatial-collect.mjs reads it)
```
Mirror: a chip without `onCurrencySelect` registers `{ kind: "status", id: `${barId}-${id}-status`, label }`; a chip with it is `useSpatialControl({ id: `${barId}-${id}`, label: "Coins: 1,250" })` (a button); the + is a button named `Get more {currency}`.

## Steps
1. Create `src/spatial/components/spatial-currency-bar.tsx` with exactly:
```tsx
// The kit's wallet bar with real depth (.cz-currency-bar and .cz-currency in components.css, their Liquid Glass half in
// glass.css, drawn in 2D by src/components/ui/currency-bar.tsx on the money of economy-core.tsx): one pill chip for each
// currency in the wallet, a sunken well on its 3px drop of outline, with the currency's icon, the amount in the kit's
// heaviest weight, and — for a capped currency — "/ max" and a thin bar under the amount. An amount that changes counts
// to its new value on an ease-out cubic while a delta pill rises off the chip (the rule's cz-currency-rise); a chip
// that is hit ("not enough coins") turns danger and shakes (cz-currency-shake). A chip is a button when the app gives
// onCurrencySelect, and carries a green "+" button when it gives onAdd. Every length is read once from the rule in
// currency-bar-state.ts, in em of the bar's own font size. To assistive technology a chip is a status that says its
// amount (a button, when it can be pressed), the "+" a button, and what changed is said once it has settled.
import * as React from "react";
import { DEFAULT_CURRENCIES, type Currency } from "@/components/ui/economy-core";
import { cssColorText, cssInsetShadows, withVars } from "../css";
import {
  CURRENCY_ANIMATION,
  CURRENCY_FONT,
  CURRENCY_GAP_TOKEN,
  CURRENCY_LABELS,
  CURRENCY_RULE,
  CURRENCY_TIMING,
  announcement,
  capFraction,
  chipText,
  fillLabel,
  layoutChip,
  layoutCurrencyBar,
  pushDelta,
  type ChipLayout,
  type CurrencyBarLabels,
  type CurrencyBarOrientation,
  type CurrencyBarSize,
  type CurrencyDelta,
} from "../currency-bar-state";
import { GLASS_FLOAT } from "../character-state";
import { paintCap } from "../currency-bar-paint";
import { formatAmount } from "../economy-state";
import { AddButton, At, DeltaPill, useCount } from "../currency-bar-parts";
import { SpatialIcon } from "../icon";
import { SpatialImage } from "../image";
import { SpatialCast } from "../cast";
import { useOptionalSpatialContext, useSpatialControl } from "../input";
import { prefersReducedMotion, type CozySpatialMaterial } from "../material";
import { drawRoundedRect } from "../paint";
import { SpatialPaint } from "../paint-plane";
import { SpatialPoseGroup } from "../pose-group";
import { paintInsetShadows } from "../shadows";
import { SpatialSurface, useSpatialPlacement, type SpatialBox } from "../surface";
import { SpatialText, useSpatialMeasure } from "../text";
import { useCozySpatialTheme } from "../theme";
import { useKitAnimation, useSpatialPose } from "../use-motion";
import type { SpatialTextStyle } from "../text-style";

export type SpatialCurrencyBarProps = {
  /** Stable id for SpatialA11yMirror: automatic when omitted. Every chip takes `${id}-${currencyId}`. */
  id?: string;
  /** How much of each currency the player has: `{ coin: 1250, gem: 40 }`. */
  wallet: Record<string, number>;
  /** Currency definitions by id (label, icon, color), as the 2D `Currency`. Default: the kit's coin and gem. */
  currencies?: Record<string, Currency>;
  /** Which currencies to show, in this order. Default: the keys of `wallet` that exist in `currencies`. */
  show?: string[];
  /** Puts a "+" button on each chip (or those in `addable`). Gets the currency id. */
  onAdd?: (currencyId: string) => void;
  /** Currency ids that get the "+" button. Default: all shown, when `onAdd` is set. */
  addable?: string[];
  /** Upper limit per currency, e.g. `{ energy: 60 }`: shows "35 / 60" and a thin bar. */
  caps?: Record<string, number>;
  /** Turns this chip danger and shakes it, once each time it changes to a currency id. Set it back to null in `onHighlightEnd`. */
  highlight?: string | null;
  /** Called with the currency id when the highlight animation is over. */
  onHighlightEnd?: (currencyId: string) => void;
  /** Short amounts: 12500 shows as "12.5K". Default false. */
  compact?: boolean;
  /** The bar's size (--cb-fs 14, 16 or 20px). Default "md". */
  size?: CurrencyBarSize;
  /** Chips in a row or in a column. Default "horizontal". */
  orientation?: CurrencyBarOrientation;
  /** Makes each chip a button (e.g. to open the shop on that currency). Gets the currency id. */
  onCurrencySelect?: (currencyId: string) => void;
  /** Overrides any built-in string (for translation). */
  labels?: Partial<CurrencyBarLabels>;
  /** Override surface material ("plastic" | "glass"). Inherits data-material / SpatialProvider by default. */
  material?: CozySpatialMaterial;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  /** Where the bar stands on a board (useSpatialFrame), in design px: centred on the box. `position` is then not read. */
  box?: SpatialBox;
  /** How far the bar stands off the face it is on, in design px, when `box` places it. */
  lift?: number;
};

type ChipProps = {
  barId: string;
  id: string;
  currency: Currency;
  value: number;
  cap?: number;
  compact: boolean;
  size: CurrencyBarSize;
  alert: number | null;
  canAdd: boolean;
  onAdd?: (id: string) => void;
  onSelect?: (id: string) => void;
  labels: CurrencyBarLabels;
  layout: ChipLayout;
  /** Where the chip's centre stands in the bar, in metres. */
  at: [number, number, number];
  material?: CozySpatialMaterial;
};

/** The face and what stands on it, for a chip that is a button or not (its controls are the callers'). */
function ChipBody(props: ChipProps & { shown: number; deltas: CurrencyDelta[]; handlers?: React.ComponentProps<typeof SpatialSurface>["handlers"]; phase?: "rest" | "hovered" | "pressed"; focused?: boolean }) {
  const { barId, id, currency, cap, compact, size, alert, canAdd, onAdd, labels, layout, at, material, shown, deltas, handlers, phase = "rest", focused = false } = props;
  const { tokens, px, colors, read } = useCozySpatialTheme(material);
  const r = CURRENCY_RULE;
  const u = CURRENCY_FONT[size];
  const glass = colors.isGlass && alert === null;
  const border = tokens.border.thin;
  const each = px(1);
  const radius = tokens.radius.full;
  const valueStyle: SpatialTextStyle = { size: u, weight: tokens.font.weightHeavy, lineHeight: r.lineHeight };
  const maxStyle: SpatialTextStyle = { size: u * r.maxEm, weight: tokens.font.weightStrong, lineHeight: r.lineHeight };
  const chipId = `${barId}-${id}`;
  const text = chipText(labels, currency.label, props.value, cap);

  // The chip's face besides the surface's own: the well (a danger chip has the bevel in its place) and the wash of a pressed main part.
  const face = React.useCallback(
    (ctx: CanvasRenderingContext2D, k: number) => {
      if (glass) return;
      const pad = { x: border * k, y: border * k, w: (layout.width - 2 * border) * k, h: (layout.height - 2 * border) * k };
      const shadows = cssInsetShadows(alert === null ? r.wellShadow : r.alertShadow, read);
      if (!shadows) throw new Error(`Cozy Spatial: "${alert === null ? r.wellShadow : r.alertShadow}" cannot be read as the shadow of a chip`);
      paintInsetShadows(ctx, shadows, pad, k, Math.max(0, radius - border) * k);
    },
    [glass, alert, border, layout.width, layout.height, radius, read, r.wellShadow, r.alertShadow],
  );
  const wash = React.useCallback(
    (ctx: CanvasRenderingContext2D, k: number) => {
      const words = phase === "pressed" ? r.pressWash : r.hoverWash;
      const fill = cssColorText(words, read);
      if (!fill) throw new Error(`Cozy Spatial: "${words}" cannot be read as the wash of a chip`);
      drawRoundedRect(ctx, 0, 0, (layout.width - 2 * border) * k, (layout.height - 2 * border) * k, (radius - border) * k);
      ctx.fillStyle = fill;
      ctx.fill();
    },
    [phase, read, layout.width, layout.height, border, radius, r.pressWash, r.hoverWash],
  );

  const capColours = React.useMemo(() => {
    const fillWords = cap != null && props.value >= cap ? "var(--cz-success-bright)" : (currency.color ?? "var(--cz-reward)");
    const reads = withVars(read, {});
    return { outline: colors.outline, track: colors.surface, fill: cssColorText(fillWords, reads) ?? colors.reward };
  }, [cap, props.value, currency.color, read, colors]);
  const paintCapBar = React.useCallback(
    (ctx: CanvasRenderingContext2D, k: number) => {
      if (layout.cap && cap != null) paintCap(ctx, k, layout.cap, r.capBorder, capFraction(shown, cap), capColours);
    },
    [layout.cap, cap, shown, capColours, r.capBorder],
  );

  const shake = useSpatialPose(useKitAnimation(CURRENCY_ANIMATION.shake[alert ?? 0]), alert, alert !== null);
  const at2 = (box: { x: number; y: number; width: number; height: number }) => ({ x: box.x + box.width / 2, y: box.y + box.height / 2 });

  return (
    <group position={at} name={chipId} userData={{ spatialLabel: text }}>
      <SpatialPoseGroup pose={shake} unit={each}>
        {/* glass.css: box-shadow var(--cz-glass-rim), var(--cz-glass-float): the rim is the surface's own, the float falls behind the capsule. */}
        {glass && <SpatialCast size={[layout.width * each, layout.height * each]} radius={radius} shadow={GLASS_FLOAT} />}
        <SpatialSurface
          size={[layout.width * each, layout.height * each]}
          tone={alert !== null ? "danger" : glass ? "surface" : "sunken"}
          material={material}
          finish="plain"
          relief={glass ? "flat" : "raised"}
          // .cz-currency: 0 3px 0 var(--cz-outline) under the well; the drop is the outline, as on every block whose wall it names.
          depth={r.drop}
          wall={colors.outline}
          band={0}
          border={glass ? 0 : border}
          radius={radius}
          animate={false}
          focus={focused}
          paint={face}
          handlers={handlers}
          hitPadding={0}
        >
          {/* button.cz-currency__main:hover and :active: a wash of the ink over the chip */}
          {(phase === "hovered" || phase === "pressed") && handlers && (
            <SpatialPaint size={{ width: layout.width - 2 * border, height: layout.height - 2 * border }} radius={radius - border} paint={wash} unit={each} />
          )}
          {typeof currency.icon === "string" ? (
            <At box={layout.icon}>
              <SpatialImage src={currency.icon} fit="contain" size={layout.icon} unit={each} />
            </At>
          ) : currency.icon != null ? (
            <SpatialIcon icon={currency.icon} size={layout.icon.width} at={at2(layout.icon)} lift={1} />
          ) : null}
          <SpatialText variant={valueStyle} box={layout.value}>
            {formatAmount(shown, compact)}
          </SpatialText>
          {layout.max && cap != null && (
            <SpatialText variant={maxStyle} tone={alert !== null ? "auto" : "muted"} box={layout.max}>
              {`/ ${formatAmount(cap, compact)}`}
            </SpatialText>
          )}
          {layout.cap && (
            <At box={layout.cap}>
              <SpatialPaint size={layout.cap} radius={layout.cap.height / 2} paint={paintCapBar} unit={each} />
            </At>
          )}
          {canAdd && layout.add && (
            <AddButton id={`${chipId}-add`} label={fillLabel(labels.add, { currency: currency.label })} box={layout.add} onPress={() => onAdd?.(id)} size={size} material={material} />
          )}
        </SpatialSurface>
        {deltas.map((delta) => (
          <DeltaPill key={delta.key} delta={delta} compact={compact} size={size} chipHeight={layout.height} material={material} />
        ))}
      </SpatialPoseGroup>
    </group>
  );
}

/** A chip: counts, floats its deltas, announces what settled; given a control when it is a button. */
function Chip(props: ChipProps) {
  const { barId, id, currency, value, cap, labels, onSelect } = props;
  const spatial = useOptionalSpatialContext();
  const registerMirror = spatial?.registerMirror;
  const unregisterMirror = spatial?.unregisterMirror;
  const shown = useCount(value);
  const [deltas, setDeltas] = React.useState<CurrencyDelta[]>([]);
  const [said, setSaid] = React.useState("");
  const previous = React.useRef(value);
  const pending = React.useRef(0);
  const sequence = React.useRef(0);
  const timers = React.useRef<number[]>([]);
  const settle = React.useRef(0);

  React.useEffect(() => {
    const diff = value - previous.current;
    previous.current = value;
    if (diff === 0) return;
    const key = ++sequence.current;
    setDeltas((all) => pushDelta(all, key, diff));
    timers.current.push(window.setTimeout(() => setDeltas((all) => all.filter((delta) => delta.key !== key)), CURRENCY_TIMING.deltaLifeMs));
    // One announcement after the changes have settled, with the net change.
    pending.current += diff;
    window.clearTimeout(settle.current);
    settle.current = window.setTimeout(() => {
      const net = pending.current;
      pending.current = 0;
      setSaid(announcement(labels, currency.label, net, value));
    }, CURRENCY_TIMING.announceMs);
  }, [value]); // eslint-disable-line react-hooks/exhaustive-deps
  React.useEffect(
    () => () => {
      timers.current.forEach(window.clearTimeout);
      window.clearTimeout(settle.current);
    },
    [],
  );

  const text = chipText(labels, currency.label, value, cap);
  const statusId = `${barId}-${id}-status`;
  // A chip that is no button is read as a status that says its amount, and what just changed once it has settled; a button's
  // change is a status of its own.
  React.useEffect(() => {
    if (!registerMirror || !unregisterMirror) return;
    if (onSelect && !said) {
      unregisterMirror(statusId);
      return;
    }
    registerMirror({ id: statusId, kind: "status", label: onSelect ? said : said || text });
    return () => unregisterMirror(statusId);
  }, [statusId, text, said, onSelect, registerMirror, unregisterMirror]);

  if (!onSelect) return <ChipBody {...props} shown={shown} deltas={deltas} />;
  return <SelectableChip {...props} shown={shown} deltas={deltas} label={text} />;
}

function SelectableChip(props: ChipProps & { shown: number; deltas: CurrencyDelta[]; label: string }) {
  const { label, ...body } = props;
  const { barId, id, onSelect } = body;
  const { state, pointerHandlers } = useSpatialControl({ id: `${barId}-${id}`, label, onPress: () => onSelect?.(id) });
  return <ChipBody {...body} handlers={pointerHandlers} phase={state.phase === "hovered" ? "hovered" : state.phase === "pressed" ? "pressed" : "rest"} focused={state.focused} />;
}

/**
 * 3D Cozy wallet bar, the .cz-currency-bar of the kit with real depth: a chip for each currency with its icon and a
 * heavy amount that counts to its new value, optional caps with a thin bar, a "+" button, a delta that rises off the
 * chip, and a "not enough" shake. A chip is as wide as its final amount; the count runs inside it.
 */
function SpatialCurrencyBar({
  id,
  wallet,
  currencies = DEFAULT_CURRENCIES,
  show,
  onAdd,
  addable,
  caps,
  highlight = null,
  onHighlightEnd,
  compact = false,
  size = "md",
  orientation = "horizontal",
  onCurrencySelect,
  labels: labelsProp,
  material,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  box,
  lift = 0,
}: SpatialCurrencyBarProps) {
  const barId = id ?? `spatial-currency-bar-${React.useId()}`;
  const { tokens, px } = useCozySpatialTheme(material);
  const measure = useSpatialMeasure();
  const labels = React.useMemo(() => ({ ...CURRENCY_LABELS, ...labelsProp }), [labelsProp]);
  const r = CURRENCY_RULE;
  const u = CURRENCY_FONT[size];
  const each = px(1);
  const placed = useSpatialPlacement(box, lift, position, each);
  const ids = show ?? Object.keys(wallet).filter((key) => key in currencies);

  // The alert: `n` flips between 0 and 1 so the shake plays again when the same chip is hit twice.
  const [alert, setAlert] = React.useState<{ id: string; n: number } | null>(null);
  const ended = React.useRef(onHighlightEnd);
  ended.current = onHighlightEnd;
  const alertTimer = React.useRef(0);
  React.useEffect(() => {
    if (!highlight) return;
    window.clearTimeout(alertTimer.current);
    setAlert((now) => ({ id: highlight, n: now ? 1 - now.n : 0 }));
    alertTimer.current = window.setTimeout(
      () => {
        setAlert(null);
        ended.current?.(highlight);
      },
      prefersReducedMotion() ? CURRENCY_TIMING.alertReducedMs : CURRENCY_TIMING.alertMs,
    );
  }, [highlight]);
  React.useEffect(() => () => window.clearTimeout(alertTimer.current), []);

  // Every chip is laid out for its final amount; a vertical bar then stretches them all to the widest.
  const valueStyle: SpatialTextStyle = { size: u, weight: tokens.font.weightHeavy, lineHeight: r.lineHeight };
  const maxStyle: SpatialTextStyle = { size: u * r.maxEm, weight: tokens.font.weightStrong, lineHeight: r.lineHeight };
  const ch = measure("0", valueStyle).width;
  const inputs = ids.map((key) => {
    const cap = caps?.[key];
    return {
      size,
      valueWidth: measure(formatAmount(wallet[key] ?? 0, compact), valueStyle).width,
      maxWidth: cap != null ? measure(`/ ${formatAmount(cap, compact)}`, maxStyle).width : null,
      chWidth: ch,
      cap: cap != null,
      add: !!onAdd && (!addable || addable.includes(key)),
      border: tokens.border.thin,
    };
  });
  const gap = tokens.space[CURRENCY_GAP_TOKEN[size]];
  const natural = inputs.map((input) => layoutChip(input));
  const flow = layoutCurrencyBar(natural, orientation, gap);
  const layouts = orientation === "vertical" ? inputs.map((input) => layoutChip({ ...input, stretch: flow.width })) : natural;

  return (
    <group position={placed.at} rotation={rotation} scale={scale} name={barId}>
      {ids.map((key, i) => {
        const cell = flow.at[i];
        // The bar's top-left corner is at (-width / 2, height / 2): a chip's centre is half its size in from there.
        const at: [number, number, number] = [(-flow.width / 2 + cell.x + cell.width / 2) * each, (flow.height / 2 - cell.y - cell.height / 2) * each, 0];
        return (
          <Chip
            key={key}
            barId={barId}
            id={key}
            currency={currencies[key] ?? { label: key }}
            value={wallet[key] ?? 0}
            cap={caps?.[key]}
            compact={compact}
            size={size}
            alert={alert?.id === key ? alert.n : null}
            canAdd={inputs[i].add}
            onAdd={onAdd}
            onSelect={onCurrencySelect}
            labels={labels}
            layout={layouts[i]}
            at={at}
            material={material}
          />
        );
      })}
    </group>
  );
}

export { SpatialCurrencyBar };
```
2. Append this block to the end of `tests/spatial-currency-bar.test.mjs` (it adds two tests and two `const`s; the file then has 12 tests):
```js

const spatial = source("../src/spatial/components/spatial-currency-bar.tsx");
const parts = source("../src/spatial/currency-bar-parts.tsx");

test("the Spatial component is the 2D component's props, on the kit's parts, and draws no look of its own", () => {
  for (const prop of ["wallet", "currencies", "show", "onAdd", "addable", "caps", "highlight", "onHighlightEnd", "compact", "size", "orientation", "onCurrencySelect", "labels"]) {
    assert.ok(new RegExp(`\\b${prop}\\??:`).test(spatial), `SpatialCurrencyBarProps has ${prop}`);
    assert.ok(new RegExp(`\\b${prop}\\??:`).test(bar), `and so does the 2D CurrencyBarProps`);
  }
  assert.ok(!spatial.includes("SpatialList"), "the bar is a row of a handful of chips, not a list the length of a bag");
  assert.ok(spatial.includes("useSpatialControl") && parts.includes("useSpatialControl"), "the chip button and the + are controls on the mirror");
  assert.ok(spatial.includes('kind: "status"'), "a chip that is no button is read as a status on the mirror");
  assert.ok(spatial.includes("SpatialIcon"), "the currency's icon is drawn by SpatialIcon");
  assert.ok(parts.includes("CURRENCY_ANIMATION.rise") && spatial.includes("CURRENCY_ANIMATION.shake"), "the deltas and the alert play the rules' animations");
  assert.ok(spatial.includes("shadow={GLASS_FLOAT}"), "a glass chip casts the float of glass.css, the one the portrait's rule names too");
});

test("negative: a component that put its own colour in a chip would fail the boundary test's patterns", () => {
  assert.equal(/"#[0-9a-fA-F]{3,8}"|\brgba?\(/.test(spatial.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "")), false, "no colour literal in the component");
  assert.equal(/rgba?\(/.test('shadow="0 6px 18px -8px rgb(0 0 0 / 0.35)"'), true, "and the pattern does catch one");
});
```

Known traps: (a) `SelectableChip` takes the prop `label` (the pointer proof finds the chip by it) and must NOT forward it to `ChipBody` (a second component with the same `label` makes a proof's lookup match twice). (b) A hook may not run conditionally: the chip's two kinds are two components (`ChipBody` is presentational; `SelectableChip` owns `useSpatialControl`), not an `if` round a hook. (c) The glass shadow is `GLASS_FLOAT` of `character-state.ts` (the rule's own `--cz-glass-float`): do not write a shadow with an `rgb(` in the component, `tests/spatial-boundary.test.mjs` fails it. (d) In plastic the face is `tone="sunken"` on a raised block of `depth={3}` with `wall={colors.outline}`, `band={0}`: the rule is a well plus a 3px outline drop, which is how `SpatialBadge` builds the same. (e) A glass chip that is in alert is NOT glass: the rule's glass selector is `.cz-currency:where(:not([data-alert]))`.

## Acceptance checks
- [ ] `npx tsc -b` prints nothing.
- [ ] `node --import ./tests/resolve-ts.mjs --test tests/spatial-currency-bar.test.mjs 2>&1 | grep -E "^# (tests|pass|fail)"` prints `# tests 12`, `# pass 12`, `# fail 0` (observed).
- [ ] Negative: change `kind: "status"` to `kind: "image"` in the component: `not ok 11 - the Spatial component is the 2D component's props, on the kit's parts, and draws no look of its own`, `# pass 11`, `# fail 1` (observed). Put it back.
- [ ] Check-only collect, then `node --import ./tests/resolve-ts.mjs --test tests/spatial-boundary.test.mjs 2>&1 | grep -E "^# (pass|fail)"` prints `# pass 3`, `# fail 0`: the boundary test reads the new component (no colour literal, no canvas, imports only from the foundation).
- [ ] Full suite, check-only collect: `# fail 0`.

## Do not touch
The state, paint and parts files, the page files (SOW 07), generated files, `character-state.ts`.

## Commit
Leave uncommitted.

## Amendments
_none_

**Worktree protocol (every SOW; plan.md, "Integration strategy", has the reasons).**
1. Work in your own worktree of the base commit the brief names: `git worktree add ../cozy-ui-sow-NN --detach <base>`, then `ln -s /home/user/cozy-ui/node_modules ../cozy-ui-sow-NN/node_modules`. Never edit `/home/user/cozy-ui` itself.
2. Touch only the files this SOW lists. Never edit or commit a generated file: `src/spatial/index.ts` (its component block), `registry.json`, `public/r/*`, `README.md`, `packages/cozy-ui/README.md`. Opus regenerates them once per batch (SOW 09).
3. Where a check below says "full suite", do it as **check-only collect**: run `pnpm -s spatial:collect`, run the suite, then undo what collect wrote: `git checkout -- README.md packages/cozy-ui/README.md public/r registry.json src/spatial/index.ts && git clean -fdq public/r`. (A new foundation file makes `tests/spatial-boundary.test.mjs` and `tests/spatial-collect.test.mjs` fail until collect has run; that is expected before step 3 and is not a fault of your files.) `pnpm` may print an "installing dependencies ... not a real directory" error in a worktree whose `node_modules` is a symlink; the script after it still runs: judge by the script's own output.
4. Leave your files uncommitted. Report `git status --short` and each check's output.
