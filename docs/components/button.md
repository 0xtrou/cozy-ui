# Button

A chunky pressable block. It lifts on hover and sinks into its own wall when pressed.

Docs: https://frameworks.solo.engineer/cozy-ui/docs/components/button/

Install: `npx shadcn@latest add @cozy/button`

### Usage

```tsx
import { Button } from "@/components/ui/button"

<Button variant="reward">Claim reward</Button>
```

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| variant | `"default" \| "secondary" \| "success" \| "reward" \| "outline" \| "ghost" \| "destructive"` | `"default"` | Face and wall colours, from the active palette. |
| size | `"default" \| "sm" \| "lg" \| "icon" \| "icon-sm"` | `"default"` | Every size keeps a 44 px touch target or more. |
| loading | `boolean` | `false` | Spinner, aria-busy, disabled while true. |
| asChild | `boolean` | `false` | Render the child element (for example a link) with button styling. |

### Example

```tsx
import { Button } from "@/components/ui/button";

export default function ButtonDemo() {
  return (
    <div className="flex flex-wrap items-start justify-center gap-3">
      <Button>Harvest</Button>
      <Button variant="secondary">Later</Button>
      <Button variant="success">Done</Button>
      <Button variant="reward">Claim reward</Button>
      <Button variant="outline">Details</Button>
      <Button variant="ghost">Skip</Button>
      <Button variant="destructive">Remove</Button>
    </div>
  );
}
```

### Source (components/ui/button.tsx)

```tsx
import * as React from "react";
import { Slot } from "radix-ui";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva("cz-button", {
  variants: {
    variant: {
      default: "cz-button--primary",
      secondary: "cz-button--secondary",
      success: "cz-button--success",
      reward: "cz-button--reward",
      outline: "cz-button--outline",
      ghost: "cz-button--ghost",
      destructive: "cz-button--destructive",
    },
    size: {
      default: "",
      sm: "cz-button--sm",
      lg: "cz-button--lg",
      icon: "cz-button--icon",
      "icon-sm": "cz-button--icon cz-button--sm",
    },
  },
  defaultVariants: { variant: "default", size: "default" },
});

type ButtonProps = React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
    /** Shows a spinner and blocks clicks while true. */
    loading?: boolean;
  };

function Button({ className, variant, size, asChild = false, loading = false, disabled, children, ...props }: ButtonProps) {
  const Comp = asChild ? Slot.Root : "button";
  return (
    <Comp
      data-slot="button"
      data-loading={loading || undefined}
      aria-busy={loading || undefined}
      disabled={disabled || loading}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    >
      {asChild ? children : (
        <>
          {loading && <span className="cz-spinner" aria-hidden />}
          {children}
        </>
      )}
    </Comp>
  );
}

export { Button, buttonVariants };
```

npm: `import { Button, buttonVariants } from "@0xtrou/cozy-ui"` (after `npm install @0xtrou/cozy-ui` and `import "@0xtrou/cozy-ui/styles.css"`).
