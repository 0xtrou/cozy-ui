var e=`import * as React from "react";
import { Progress as ProgressPrimitive } from "radix-ui";
import { cn } from "@/lib/utils";

type ProgressProps = React.ComponentProps<typeof ProgressPrimitive.Root> & {
  tone?: "reward" | "success" | "primary";
  size?: "default" | "sm";
};

function Progress({ className, value, max = 100, tone = "reward", size = "default", ...props }: ProgressProps) {
  const pct = Math.min(100, Math.max(0, ((value ?? 0) / max) * 100));
  return (
    <ProgressPrimitive.Root
      data-slot="progress"
      data-complete={pct >= 100 || undefined}
      value={value == null ? value : Math.min(max, Math.max(0, value))}
      max={max}
      className={cn("cz-progress", tone !== "reward" && \`cz-progress--\${tone}\`, size === "sm" && "cz-progress--sm", className)}
      {...props}
    >
      <ProgressPrimitive.Indicator data-slot="progress-indicator" className="cz-progress__fill" style={{ transform: \`translateX(-\${100 - pct}%)\` }} />
    </ProgressPrimitive.Root>
  );
}

export { Progress };
`;export{e as default};