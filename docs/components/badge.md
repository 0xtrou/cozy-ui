# Badge

Small raised chips for status and counts.

Docs: https://framework.solo.engineer/cozy-ui/docs/components/badge/

Install: `npx shadcn@latest add Cozy-UI-Framework/cozy-ui/badge`

### Usage

```tsx
import { Badge } from "@/components/ui/badge"

<Badge variant="success">Ripe</Badge>
```

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| variant | `"default" \| "reward" \| "primary" \| "secondary" \| "success" \| "info" \| "accent" \| "destructive" \| "outline"` | `"default"` | Default is the reward colour; `reward` names it, as Progress's `tone` does. |
| bounce | `boolean` | `false` | Idle bobbing motion. |

### Example

```tsx
import { Badge } from "@/components/ui/badge";

export default function BadgeDemo() {
  return (
    <div className="flex flex-wrap justify-center gap-2">
      <Badge>Reward</Badge>
      <Badge variant="primary">New</Badge>
      <Badge variant="secondary">Level 7</Badge>
      <Badge variant="success">Ripe</Badge>
      <Badge variant="info">Rain soon</Badge>
      <Badge variant="accent">Sunny</Badge>
      <Badge variant="destructive">Wilted</Badge>
      <Badge variant="outline">Plot 4</Badge>
    </div>
  );
}
```

### Source (components/ui/badge.tsx)

```tsx
import * as React from "react";
import { Slot } from "radix-ui";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva("cz-badge", {
  variants: {
    variant: {
      default: "",
      reward: "cz-badge--reward",
      primary: "cz-badge--primary",
      secondary: "cz-badge--secondary",
      success: "cz-badge--success",
      info: "cz-badge--info",
      accent: "cz-badge--accent",
      destructive: "cz-badge--destructive",
      outline: "cz-badge--outline",
    },
    bounce: { true: "cz-badge--bounce", false: "" },
  },
  defaultVariants: { variant: "default", bounce: false },
});

function Badge({
  className,
  variant,
  bounce,
  asChild = false,
  ...props
}: React.ComponentProps<"span"> & VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "span";
  return <Comp data-slot="badge" className={cn(badgeVariants({ variant, bounce }), className)} {...props} />;
}

export { Badge, badgeVariants };
```

npm: `import { Badge, badgeVariants } from "@0xtrou/cozy-ui"` (after `npm install @0xtrou/cozy-ui`, `import "@0xtrou/cozy-ui/fonts.css"` and `import "@0xtrou/cozy-ui/styles.css"`, or `"@0xtrou/cozy-ui/cozy.css"` on Tailwind CSS v4).
