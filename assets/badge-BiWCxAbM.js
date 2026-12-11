var e=`import * as React from "react";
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
`;export{e as default};