import { CodeBlock } from "../site/CodeBlock";
import { Preview } from "../site/Preview";
import { example } from "../content";

export function Sound() {
  return (
    <article>
      <h1 className="doc-h1">UI Sound &amp; Theme Packs</h1>
      <p className="doc-lead">
        Optional procedural Web Audio cues that extend Cozy’s press feel: soft plastic clicks, panel whooshes,
        rotary detent ticks and drag/drop thuds. Zero audio files to bundle, completely opt-in, with mute,
        volume and per-cue overrides.
      </p>

      <h2 className="doc-h2" id="playground">Try every cue</h2>
      <Preview ex={example("sound-demo")} />

      <h2 className="doc-h2" id="setup">Add sound to your app</h2>
      <p className="doc-p">
        Wrap your app (or just a game/simulation screen) in <code className="doc-inline">CozySoundProvider</code>.
        Controls like <code className="doc-inline">Button</code>, <code className="doc-inline">Switch</code>,{" "}
        <code className="doc-inline">Slider</code>, <code className="doc-inline">Knob</code>,{" "}
        <code className="doc-inline">GameShell</code> and <code className="doc-inline">Inventory</code> play their
        tactile cues automatically when inside the provider, and stay silent outside it. Pass{" "}
        <code className="doc-inline">sound=&#123;false&#125;</code> to silence an individual control.
      </p>
      <CodeBlock
        title="App.tsx"
        code={`import { CozySoundProvider, useCozySound, Button } from "@0xtrou/cozy-ui"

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
}`}
      />

      <h2 className="doc-h2" id="overrides">Replace cues or register a sound pack</h2>
      <p className="doc-p">
        Override any cue with a custom Web Audio synth function or a URL to your own audio file, or register a
        reusable preset with <code className="doc-inline">registerSoundPreset</code>.
      </p>
      <CodeBlock
        title="Custom cues"
        code={`import { CozySoundProvider, registerSoundPreset } from "@0xtrou/cozy-ui"

// Per-cue override (audio URL or Web Audio synth function)
<CozySoundProvider overrides={{ press: "/sfx/click.wav", success: "/sfx/chime.ogg" }}>
  {children}
</CozySoundProvider>

// Reusable pack for a custom theme pack
registerSoundPreset("custom", {
  press: (ctx, vol) => { /* Web Audio nodes */ },
})`}
      />

      <h2 className="doc-h2" id="theme-packs">Theme pack extension hook</h2>
      <p className="doc-p">
        Cozy is the default theme pack (<code className="doc-inline">data-theme="cozy"</code>). The token and bridge
        selectors (<code className="doc-inline">:root, [data-palette], [data-theme]</code>) keep named theme packs
        isolated from the system dark fallback so future packs (such as an industrial Forge skin in Phase 2) can swap
        geometry, surface material, motion curves and sound presets without changing a single component API.
      </p>
    </article>
  );
}
