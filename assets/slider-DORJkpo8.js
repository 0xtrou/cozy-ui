var e=`import * as React from "react";
import { Slider as SliderPrimitive } from "radix-ui";
import { cn } from "@/lib/utils";
import { useOptionalCozySound } from "./sound";

type SliderProps = React.ComponentProps<typeof SliderPrimitive.Root> & {
  /** Blocks dragging and signals in-flight work. */
  pending?: boolean;
  /** Marks the slider in an error state. */
  error?: boolean | string;
  /** Play a soft detent tick while sliding inside CozySoundProvider (default true). */
  sound?: boolean;
};

/** \`aria-label\` / \`aria-labelledby\` are passed to every thumb (the focusable part), numbered for ranges. */
function Slider({
  className,
  defaultValue,
  value,
  min = 0,
  max = 100,
  pending = false,
  error = false,
  sound = true,
  disabled,
  onValueChange,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledby,
  ...props
}: SliderProps) {
  const sfx = useOptionalCozySound();
  const lastTick = React.useRef(0);
  const values = React.useMemo(
    () => (Array.isArray(value) ? value : Array.isArray(defaultValue) ? defaultValue : [min, max]),
    [value, defaultValue, min, max],
  );
  const hasError = Boolean(error);
  return (
    <SliderPrimitive.Root
      data-slot="slider"
      data-pending={pending || undefined}
      data-error={hasError || undefined}
      aria-busy={pending || undefined}
      aria-invalid={hasError || undefined}
      title={typeof error === "string" ? error : props.title}
      disabled={disabled || pending}
      defaultValue={defaultValue}
      value={value}
      min={min}
      max={max}
      onValueChange={(next) => {
        if (sound && sfx) {
          const now = Date.now();
          if (now - lastTick.current > 45) {
            lastTick.current = now;
            sfx.play("tick");
          }
        }
        onValueChange?.(next);
      }}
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
          aria-label={ariaLabel ? (values.length > 1 ? \`\${ariaLabel} (\${i + 1} of \${values.length})\` : ariaLabel) : undefined}
          aria-labelledby={ariaLabelledby}
        />
      ))}
    </SliderPrimitive.Root>
  );
}

export { Slider };
`;export{e as default};