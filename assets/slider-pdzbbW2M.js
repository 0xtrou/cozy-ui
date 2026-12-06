var e=`import * as React from "react";
import { Slider as SliderPrimitive } from "radix-ui";
import { cn } from "@/lib/utils";

/** \`aria-label\` / \`aria-labelledby\` are passed to every thumb (the focusable part), numbered for ranges. */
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
          aria-label={ariaLabel ? (values.length > 1 ? \`\${ariaLabel} (\${i + 1} of \${values.length})\` : ariaLabel) : undefined}
          aria-labelledby={ariaLabelledby}
        />
      ))}
    </SliderPrimitive.Root>
  );
}

export { Slider };
`;export{e as default};