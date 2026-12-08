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
    /** Alias for `loading` (shared across simulation/game controls). */
    pending?: boolean;
  };

function Button({ className, variant, size, asChild = false, loading = false, pending = false, disabled, children, ...props }: ButtonProps) {
  const Comp = asChild ? Slot.Root : "button";
  const busy = loading || pending;
  return (
    <Comp
      data-slot="button"
      data-loading={busy || undefined}
      data-pending={busy || undefined}
      aria-busy={busy || undefined}
      disabled={disabled || busy}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    >
      {asChild ? children : (
        <>
          {busy && <span className="cz-spinner" aria-hidden />}
          {children}
        </>
      )}
    </Comp>
  );
}

export { Button, buttonVariants };
