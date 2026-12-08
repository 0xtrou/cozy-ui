# UI Sound & Theme Packs

Optional procedural Web Audio cues that extend Cozy’s press feel: soft plastic clicks, panel whooshes, rotary detent ticks and drag/drop thuds. Zero audio files to bundle, completely opt-in, with mute, volume and per-cue overrides.

## Try every cue

## Add sound to your app

Wrap your app (or just a game/simulation screen) in `CozySoundProvider`. Controls like `Button`, `Switch`, `Slider`, `Knob`, `GameShell` and `Inventory` play their tactile cues automatically when inside the provider, and stay silent outside it. Pass `sound={false}` to silence an individual control.

App.tsx:

```tsx
import { CozySoundProvider, useCozySound, Button } from "@0xtrou/cozy-ui"

function RunTestButton({ onRun }: { onRun: () => Promise<void> }) {
  const { play } = useCozySound()
  const [pending, setPending] = useState(false)
  return (
    <Button
      variant="reward"
      pending={pending}
      onClick={async () => {
        setPending(true)
        try {
          await onRun()
          play("success") // app triggers outcome cues only after real results
        } catch {
          play("error")
        } finally {
          setPending(false)
        }
      }}
    >
      Test
    </Button>
  )
}

export function App() {
  return (
    <CozySoundProvider defaultVolume={0.7}>
      <RunTestButton onRun={runPumpTest} />
    </CozySoundProvider>
  )
}
```

## Replace cues or register a sound pack

Override any cue with a custom Web Audio synth function or a URL to your own audio file, or register a reusable preset with `registerSoundPreset`.

Custom cues:

```tsx
import { CozySoundProvider, registerSoundPreset } from "@0xtrou/cozy-ui"

// Per-cue override (audio URL or Web Audio synth function)
<CozySoundProvider overrides={{ press: "/sfx/click.wav", success: "/sfx/chime.ogg" }}>
  {children}
</CozySoundProvider>

// Reusable pack for a custom theme pack
registerSoundPreset("custom", {
  press: (ctx, vol) => { /* Web Audio nodes */ },
})
```

## Theme pack extension hook

Cozy is the default theme pack (`data-theme="cozy"`). The token and bridge selectors (`:root, [data-palette], [data-theme]`) keep named theme packs isolated from the system dark fallback so future packs (such as an industrial Forge skin in Phase 2) can swap geometry, surface material, motion curves and sound presets without changing a single component API.

Docs: https://framework.solo.engineer/cozy-ui/docs/sound/
