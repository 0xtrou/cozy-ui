var e=`import * as React from "react";
import { Slot } from "radix-ui";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const displayTextVariants = cva("cz-display", {
  variants: {
    size: { md: "cz-display--md", lg: "cz-display--lg", xl: "cz-display--xl", hero: "cz-display--hero" },
    tone: {
      surface: "",
      reward: "cz-display--reward",
      primary: "cz-display--primary",
      success: "cz-display--success",
      info: "cz-display--info",
    },
  },
  defaultVariants: { size: "lg", tone: "surface" },
});

type DisplayTextProps = React.ComponentProps<"span"> &
  VariantProps<typeof displayTextVariants> & {
    asChild?: boolean;
  };

/**
 * Big, chunky outlined lettering for titles, callouts and game moments ("LEVEL UP!", "PERFECT!", a move's name): the
 * kit's font at its heaviest, an outline in the palette's outline colour and a solid wall under it, like a toy
 * block. Set any size with \`style={{ fontSize }}\`; the outline and wall scale with it.
 */
function DisplayText({ className, size, tone, asChild = false, ...props }: DisplayTextProps) {
  const Comp = asChild ? Slot.Root : "span";
  return <Comp data-slot="display-text" className={cn(displayTextVariants({ size, tone }), className)} {...props} />;
}

export { DisplayText, displayTextVariants };
export type { DisplayTextProps };
`;export{e as default};