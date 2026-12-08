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
    /** Marks the control as failed / invalid with a danger ring and optional tooltip/title hint. */
    error?: boolean | string;
  };

function Button({ className, variant, size, asChild = false, loading = false, pending = false, error = false, disabled, children, ...props }: ButtonProps) {
  const Comp = asChild ? Slot.Root : "button";
  const busy = loading || pending;
  const hasError = Boolean(error);
  return (
    <Comp
      data-slot="button"
      data-loading={busy || undefined}
      data-pending={busy || undefined}
      data-error={hasError || undefined}
      aria-busy={busy || undefined}
      aria-invalid={hasError || undefined}
      title={typeof error === "string" ? error : props.title}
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
