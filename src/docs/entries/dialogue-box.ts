import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "dialogue-box", title: "Dialogue Box", file: "dialogue-box", extraFiles: ["game-core", "button"], dependencies: [],
  description: "An NPC conversation box. The game owns the script and passes one `line` at a time; the box types it out, shows a name plate and portrait, then waits. The first click, Enter or Space finishes the line, the next one calls `onAdvance`. Choices appear after the text and are picked by click, tap or the number keys 1 to 9.",
  examples: [
    { id: "dialogue-box-demo", description: "A branching talk with the village shopkeeper, run by a tiny state machine in the example. Buying costs coins, so that choice greys out when you are short. Try the number keys." },
    { id: "dialogue-box-bottom", title: "Docked to the bottom", description: "`position=\"bottom\"` sits at the bottom of its container like a game. Portraits switch sides, a line without a speaker is narration, and `keys=\"window\"` lets Enter work anywhere." },
  ],
  usage: `import { DialogueBox, type DialogueLine } from "@/components/ui/dialogue-box"\n\nconst line: DialogueLine = {\n  id: "hello",\n  speaker: { name: "Mei", portrait: <RabbitFace />, tone: "success" },\n  text: "Welcome to the village store!",\n  choices: [\n    { id: "buy", label: "Buy rice seeds", hint: "5 coins" },\n    { id: "bye", label: "Goodbye" },\n  ],\n}\n\n<DialogueBox\n  line={line}\n  onAdvance={() => story.next()}\n  onChoose={(choice) => story.choose(choice.id)}\n  onSkip={() => story.end()}\n/>`,
  props: [
    { name: "line", type: "DialogueLine<T> | null", default: "", description: "{ id, speaker?, text, choices? }. A new `id` restarts the typewriter. `null` renders nothing, so clear it to end the talk. `speaker` is { name, portrait?, side?, tone? }; without it the line is narration." },
    { name: "speed", type: "number", default: "40", description: "Characters per second. 0 shows the whole line at once. Reduced motion always does." },
    { name: "onAdvance", type: "() => void", default: "", description: "Called on a click, tap, Enter or Space once the line is fully shown and has no choices. Show the next line." },
    { name: "onChoose", type: "(choice, line) => void", default: "", description: "A choice was picked by click, tap, Enter or its number key. Choices have { id, label, ariaLabel?, disabled?, hint?, data? }." },
    { name: "onSkip", type: "() => void", default: "", description: "Shows a Skip button that calls this." },
    { name: "position", type: '"inline" | "bottom"', default: '"inline"', description: "\"bottom\" docks to the bottom of the nearest positioned ancestor; give that container `position: relative`." },
    { name: "size", type: '"sm" | "md" | "lg"', default: '"md"', description: "Text and portrait size." },
    { name: "keys", type: '"focus" | "window"', default: '"focus"', description: "Where Enter, Space and 1 to 9 work: while the box has focus, or anywhere on the page (fields and buttons keep their own keys)." },
    { name: "labels", type: "Partial<DialogueBoxLabels>", default: "English", description: "box, next, skip, choices." },
  ],
  notes: [
    "Screen readers hear the whole line at once in a polite live region; the typed text is only visual, so nobody waits for the typewriter.",
    "The hidden rest of the text keeps its space, so the box does not grow while typing.",
    "A speaker's `tone` colours the name plate and portrait frame: success, info, reward, primary, danger or any CSS colour.",
    "Disabled choices stay visible with `aria-disabled` and ignore clicks and number keys.",
    "The box has no game rules: counting coins, flags and branches is up to your script.",
  ],
};
