import * as React from "react";
import { Switch as SwitchPrimitive } from "radix-ui";
import { cn } from "@/lib/utils";

type SwitchProps = React.ComponentProps<typeof SwitchPrimitive.Root> & {
  /** Blocks interaction with a busy indicator while an async action resolves. */
  pending?: boolean;
  /** Marks the switch in an error state (danger rim + shake). */
  error?: boolean | string;
};

function Switch({ className, pending = false, error = false, disabled, ...props }: SwitchProps) {
  const hasError = Boolean(error);
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      data-pending={pending || undefined}
      data-error={hasError || undefined}
      aria-busy={pending || undefined}
      aria-invalid={hasError || undefined}
      title={typeof error === "string" ? error : props.title}
      disabled={disabled || pending}
      className={cn("cz-switch", className)}
      {...props}
    >
      <SwitchPrimitive.Thumb data-slot="switch-thumb" className="cz-switch__thumb" />
    </SwitchPrimitive.Root>
  );
}

export { Switch };
