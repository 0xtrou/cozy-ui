import type { CSSProperties, ElementType, ReactNode } from "react";
import { useInView } from "./motion";

/** Entrance on scroll: children spring up (translate/scale/opacity) when the block comes into view. Rendered visible
 * on the server and before hydration, hidden only after JS finds it below the fold; never hidden under reduced motion.
 * `stagger` makes direct children follow one after another (CSS --i). */
export function Reveal({ as, className = "", delay = 0, stagger, children, ...rest }: {
  as?: ElementType; className?: string; delay?: number; stagger?: boolean; children: ReactNode; id?: string; "aria-labelledby"?: string;
}) {
  const Tag = (as ?? "div") as ElementType;
  const [ref, seen] = useInView<HTMLElement>();
  return (
    <Tag ref={ref} className={`mo-reveal ${stagger ? "mo-stagger" : ""} ${className}`} data-seen={seen ? "true" : "false"} style={{ "--d": `${delay}ms` } as CSSProperties} {...rest}>
      {children}
    </Tag>
  );
}
