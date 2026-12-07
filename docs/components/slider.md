# Slider

Groove and marble thumbs. Supports one value or a range.

Docs: https://frameworks.solo.engineer/cozy-ui/docs/components/slider/

Install: `npx shadcn@latest add @cozy/slider`

### Usage

```tsx
import { Slider } from "@/components/ui/slider"

<Slider defaultValue={[60]} max={100} step={1} aria-label="Volume" />
```

### Example

```tsx
import { useState } from "react";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";

export default function SliderDemo() {
  const [volume, setVolume] = useState([60]);
  return (
    <div className="grid w-full max-w-sm gap-1">
      <div className="flex justify-between">
        <Label>Volume</Label>
        <span className="text-sm text-text-muted tabular-nums">{volume[0]}%</span>
      </div>
      <Slider value={volume} onValueChange={setVolume} max={100} step={1} aria-label="Volume" />
    </div>
  );
}
```

### Source (components/ui/slider.tsx)

```tsx
import * as React from "react";
import { Slider as SliderPrimitive } from "radix-ui";
import { cn } from "@/lib/utils";

/** `aria-label` / `aria-labelledby` are passed to every thumb (the focusable part), numbered for ranges. */
function Slider({
  className,
  defaultValue,
  value,
  min = 0,
  max = 100,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledby,
  ...props
}: React.ComponentProps<typeof SliderPrimitive.Root>) {
  const values = React.useMemo(
    () => (Array.isArray(value) ? value : Array.isArray(defaultValue) ? defaultValue : [min, max]),
    [value, defaultValue, min, max],
  );
  return (
    <SliderPrimitive.Root
      data-slot="slider"
      defaultValue={defaultValue}
      value={value}
      min={min}
      max={max}
      className={cn("cz-slider", className)}
      {...props}
    >
      <SliderPrimitive.Track data-slot="slider-track" className="cz-slider__track">
        <SliderPrimitive.Range data-slot="slider-range" className="cz-slider__range" />
      </SliderPrimitive.Track>
      {values.map((_, i) => (
        <SliderPrimitive.Thumb
          data-slot="slider-thumb"
          key={i}
          className="cz-slider__thumb"
          aria-label={ariaLabel ? (values.length > 1 ? `${ariaLabel} (${i + 1} of ${values.length})` : ariaLabel) : undefined}
          aria-labelledby={ariaLabelledby}
        />
      ))}
    </SliderPrimitive.Root>
  );
}

export { Slider };
```

npm: `import { Slider } from "@0xtrou/cozy-ui"` (after `npm install @0xtrou/cozy-ui` and `import "@0xtrou/cozy-ui/styles.css"`).
