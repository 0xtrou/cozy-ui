var e=`import * as React from "react";
import { Switch as SwitchPrimitive } from "radix-ui";
import { cn } from "@/lib/utils";

function Switch({ className, ...props }: React.ComponentProps<typeof SwitchPrimitive.Root>) {
  return (
    <SwitchPrimitive.Root data-slot="switch" className={cn("cz-switch", className)} {...props}>
      <SwitchPrimitive.Thumb data-slot="switch-thumb" className="cz-switch__thumb" />
    </SwitchPrimitive.Root>
  );
}

export { Switch };
`;export{e as default};