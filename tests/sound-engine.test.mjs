// Pure unit tests for the procedural Web Audio sound engine (no browser AudioContext needed).
// Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  COZY_SOUND_PRESET,
  COZY_THEME_PACK,
  createSoundEngine,
  getSoundPreset,
  registerSoundPreset,
} from "../src/lib/sound-engine.ts";

function fakeAudioContext() {
  return {
    state: "running",
    currentTime: 0,
    sampleRate: 44100,
    destination: {},
    resume: () => Promise.resolve(),
    createOscillator: () => ({
      type: "triangle",
      frequency: { setValueAtTime() {}, exponentialRampToValueAtTime() {} },
      connect() {},
      start() {},
      stop() {},
    }),
    createGain: () => ({
      gain: { value: 1, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {} },
      connect() {},
    }),
    createBuffer: (_ch, len) => ({ getChannelData: () => new Float32Array(len) }),
    createBufferSource: () => ({ buffer: null, connect() {}, start() {} }),
    createBiquadFilter: () => ({ type: "bandpass", frequency: { value: 0 }, Q: { value: 1 }, connect() {} }),
  };
}

test("sound engine respects mute, volume clamping and SSR no-op", () => {
  const played = [];
  const engine = createSoundEngine({
    volume: 1.5,
    createContext: () => fakeAudioContext(),
    onCuePlayed: (cue, vol) => played.push({ cue, vol }),
  });

  assert.equal(engine.getVolume(), 1);
  assert.equal(engine.play("press"), true);
  assert.equal(engine.play("success"), true);
  assert.deepEqual(played, [{ cue: "press", vol: 1 }, { cue: "success", vol: 1 }]);

  engine.setMuted(true);
  assert.equal(engine.play("press"), false);
  engine.setMuted(false);
  engine.setVolume(0);
  assert.equal(engine.play("press"), false);
  engine.setVolume(0.4);
  assert.equal(engine.play("tick"), true);
  assert.equal(played.at(-1).vol, 0.4);

  // SSR / missing AudioContext silently returns false without throwing
  const ssrEngine = createSoundEngine({ createContext: () => null });
  assert.equal(ssrEngine.play("press"), false);
});

test("sound engine supports per-cue overrides and custom presets", () => {
  let overrideHits = 0;
  let presetHits = 0;
  registerSoundPreset("test-pack", {
    press: () => { presetHits++; },
  });
  assert.equal(getSoundPreset("test-pack").success, COZY_SOUND_PRESET.success);
  assert.equal(COZY_THEME_PACK.soundPreset, "cozy");

  const engine = createSoundEngine({
    preset: "test-pack",
    createContext: () => fakeAudioContext(),
  });
  engine.play("press");
  assert.equal(presetHits, 1);

  engine.setOverrides({ press: () => { overrideHits++; } });
  engine.play("press");
  assert.equal(overrideHits, 1);
  assert.equal(presetHits, 1);
});
