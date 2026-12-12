var e=`// The kit's avatar (.cz-avatar in components.css, under Liquid Glass in glass.css, drawn in 2D by
// src/components/ui/avatar.tsx): the three sizes and their borders, the tilt it makes when the pointer is over
// it, the words its fallback paints itself with, and what Liquid Glass keeps of it. Dependency-free: pnpm test.
import type { SpatialTextVariant } from "./text-style";

/** The sizes of the avatar, as the 2D component names them. */
export type AvatarSize = "sm" | "default" | "lg";

/** .cz-avatar, as its rule draws it: 48px round (.cz-avatar--sm 36px, .cz-avatar--lg 72px), its solid drop \`0 4px 0 var(--cz-outline)\`. */
export const AVATAR = {
  size: { sm: 36, default: 48, lg: 72 } as Record<AvatarSize, number>,
  drop: 4,
} as const;

/** What each size writes for its border (.cz-avatar: var(--cz-border-thick); .cz-avatar--sm: var(--cz-border-thin)) and its initials (.cz-avatar__fallback: font-size md; --sm: sm; --lg: xl). */
export const AVATAR_SIZE_RULE: Record<AvatarSize, { border: "thin" | "thick"; initials: SpatialTextVariant }> = {
  sm: { border: "thin", initials: "small" },
  default: { border: "thick", initials: "label" },
  lg: { border: "thick", initials: "avatar" },
};

/** .cz-avatar:hover: the disc leans back 6deg and stands 2px taller, on the rule's own transition. */
export const AVATAR_HOVER = { turn: -6, rise: 2 } as const;

/** What .cz-avatar__fallback paints itself with, as its rule writes it: the radial gem of --cz-secondary, and the ink of the initials. */
export const AVATAR_FALLBACK = {
  background:
    "radial-gradient(circle at 35% 25%, color-mix(in srgb, var(--cz-secondary) 55%, #fff) 0 15%, var(--cz-secondary) 55%, var(--cz-secondary-wall) 100%)",
  ink: "var(--cz-secondary-text)",
} as const;

/** What Liquid Glass keeps of the avatar (glass.css): the disc stays the accent it is, and the piece floats on the token's own shadow. */
export const AVATAR_GLASS = {
  float: "0 8px 22px -8px rgb(0 0 0 / 0.28), 0 2px 5px rgb(0 0 0 / 0.08)",
} as const;
`;export{e as default};