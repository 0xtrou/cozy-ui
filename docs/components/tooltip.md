# Tooltip

A little hanging tag that swings into place.

Docs: https://framework.solo.engineer/cozy-ui/docs/components/tooltip/

Install: `npx shadcn@latest add Cozy-UI-Framework/cozy-ui/tooltip`

### Usage

```tsx
import { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider } from "@/components/ui/tooltip"
```

### Example

```tsx
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

// Wrap your app once in <TooltipProvider>.
export default function TooltipDemo() {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button variant="outline">Hover or focus me</Button>
      </TooltipTrigger>
      <TooltipContent>Village well: draw water for the fields</TooltipContent>
    </Tooltip>
  );
}
```

### Source (components/ui/tooltip.tsx)

```tsx
import * as React from "react";
import { Tooltip as TooltipPrimitive } from "radix-ui";
import { cn } from "@/lib/utils";

function TooltipProvider({ delayDuration = 120, ...props }: React.ComponentProps<typeof TooltipPrimitive.Provider>) {
  return <TooltipPrimitive.Provider data-slot="tooltip-provider" delayDuration={delayDuration} {...props} />;
}
function Tooltip(props: React.ComponentProps<typeof TooltipPrimitive.Root>) {
  return <TooltipPrimitive.Root data-slot="tooltip" {...props} />;
}
function TooltipTrigger(props: React.ComponentProps<typeof TooltipPrimitive.Trigger>) {
  return <TooltipPrimitive.Trigger data-slot="tooltip-trigger" {...props} />;
}
function TooltipContent({ className, sideOffset = 6, children, ...props }: React.ComponentProps<typeof TooltipPrimitive.Content>) {
  return (
    <TooltipPrimitive.Portal>
      <TooltipPrimitive.Content data-slot="tooltip-content" sideOffset={sideOffset} className={cn("cz-tooltip", className)} {...props}>
        {children}
        <TooltipPrimitive.Arrow className="cz-tooltip__arrow" width={14} height={7} />
      </TooltipPrimitive.Content>
    </TooltipPrimitive.Portal>
  );
}

export { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider };
```

npm: `import { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider } from "@0xtrou/cozy-ui"` (after `npm install @0xtrou/cozy-ui`, `import "@0xtrou/cozy-ui/fonts.css"` and `import "@0xtrou/cozy-ui/styles.css"`, or `"@0xtrou/cozy-ui/cozy.css"` on Tailwind CSS v4).
