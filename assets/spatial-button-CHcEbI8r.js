var e=`import * as React from "react";
import * as THREE from "three";
import type { CozySpatialMaterial, SpatialSurfaceState, SpatialTone } from "../material";
import { useSpatialControl } from "../input";
import { useCozySpatialTheme } from "../theme";
import { fitText, type LayoutBox } from "../layout";
import { SpatialLoop } from "../pose-group";
import { makeSpinnerTexture } from "../texture";
import { SpatialInkContext, SpatialOrderContext, SpatialSurface, useSpatialFrame, useSpatialPlacement, type SpatialBox } from "../surface";
import { SpatialText, useSpatialMeasure } from "../text";
import { SpatialUnlitMaterial } from "../materials";

export type SpatialButtonVariant = "primary" | "reward" | "success" | "secondary" | "destructive" | "outline";

export type SpatialButtonProps = {
  /** Unique control id used for A11y DOM mirror & focus sync. */
  id?: string;
  /** The group the button is in: what a floating layer (SpatialLayer) anchors to. */
  ref?: React.Ref<THREE.Group>;
  label: string;
  variant?: SpatialButtonVariant;
  /** Override surface material ("plastic" | "glass"). Inherits data-material / SpatialProvider by default. */
  material?: CozySpatialMaterial;
  /**
   * Where the button stands in the frame around it (useSpatialFrame: a board, a window that scrolls), in
   * design px, and how big it is there: the way a button is sized and placed on a board, as it is in 2D.
   * \`width\`, \`height\` and \`position\` are then not read.
   */
  box?: SpatialBox;
  /** How far the button stands off the face it is on, in design px, when \`box\` places it. */
  lift?: number;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  /** Physical width and height in scene units (meters). */
  width?: number;
  height?: number;
  /**
   * How far the block sinks along its local -Z axis when pressed (plastic mode), in scene units. Default:
   * --cz-depth-lift minus --cz-depth-press, so a pressed block keeps exactly the wall the kit leaves it.
   */
  travel?: number;
  disabled?: boolean;
  pending?: boolean;
  sound?: boolean;
  onPress?: () => void;
};

const TONE = {
  primary: "primary",
  reward: "reward",
  success: "success",
  secondary: "secondary",
  destructive: "danger",
  // .cz-button--outline: the face is --cz-surface on its --cz-surface-wall
  outline: "surface",
} as const satisfies Record<SpatialButtonVariant, SpatialTone>;

/**
 * The shade a tinted button's label throws under itself, as its rule writes it (.cz-button--primary,
 * --success, --destructive); a secondary, a reward or an outline one throws none. Glass.css gives every button
 * text-shadow: none, as components.css does a disabled one, so it is painted in plastic alone.
 */
const LABEL_SHADOW: Partial<Record<SpatialButtonVariant, string>> = {
  primary: "0 1px 0 var(--cz-primary-wall)",
  success: "0 1px 0 var(--cz-success-wall)",
  destructive: "0 1px 0 var(--cz-danger-wall)",
};

/** .cz-spinner: a 1.1em ring, border-thick wide, three quarters drawn; cz-spin turns it once in 0.8 s. */
const SPINNER = { diameterEm: 1.1, arc: Math.PI * 1.5 } as const;

/**
 * The pending ring of a button (.cz-spinner): a line border-thick wide with a round, solid head whose tail
 * runs out into nothing. It is painted once, in the ink of the face, and turned as a whole, so it spins in
 * VR and AR as it does on a screen.
 */
function PendingSpinner({ box, colour }: { box: LayoutBox; colour: string }) {
  const frame = useSpatialFrame();
  const { tokens, px, scale } = useCozySpatialTheme();
  const order = React.useContext(SpatialOrderContext);
  const texture = React.useMemo(
    () => makeSpinnerTexture(SPINNER.diameterEm * tokens.font.sizeMd, tokens.border.thick, SPINNER.arc, colour, scale),
    [tokens.font.sizeMd, tokens.border.thick, colour, scale],
  );
  React.useEffect(() => () => texture?.dispose(), [texture]);

  if (!frame) return null;
  return (
    // The ring turns about its own centre, the way 2D spins, clockwise (cz-spin).
    <group position={frame.place(box)}>
      <SpatialLoop animation="cz-spin 0.8s linear infinite" unit={px(1)}>
        <mesh renderOrder={order + 3}>
          <planeGeometry args={[box.width * px(1), box.height * px(1)]} />
          <SpatialUnlitMaterial map={texture} depthWrite={false} />
        </mesh>
      </SpatialLoop>
    </group>
  );
}

/**
 * The button's content on its face, as the 2D .cz-button lays it out: a pending ring before the label with
 * the button gap between, the two centred. A label never wraps. It has the width the padding and the ring
 * leave, and never less than half the face; one too wide, or too tall for the face, shrinks in both
 * directions alike, with its ring and gap, so it keeps the letterforms of the kit's font.
 */
function ButtonFace({ label, pending, shadow }: { label: string; pending: boolean; shadow: string }) {
  const frame = useSpatialFrame();
  const { tokens, colors } = useCozySpatialTheme();
  const ink = React.useContext(SpatialInkContext);
  const measure = useSpatialMeasure();
  if (!frame) return null;
  const ring = pending ? SPINNER.diameterEm * tokens.font.sizeMd : 0;
  const gap = ring ? tokens.space["2"] : 0;
  const text = measure(label, "label");
  const room = Math.max(frame.width / 2, frame.width - 2 * tokens.space["5"] - ring - gap);
  const scale = fitText(text, { width: room, height: frame.height });
  const x = (frame.width - (ring + gap + text.width) * scale) / 2;
  return (
    <>
      {pending && (
        <PendingSpinner
          box={{ x, y: (frame.height - ring * scale) / 2, width: ring * scale, height: ring * scale }}
          colour={ink ?? colors.text}
        />
      )}
      <SpatialText variant="label" scale={scale} box={{ x: x + (ring + gap) * scale, y: 0, width: text.width * scale, height: frame.height }} shadow={shadow}>
        {label}
      </SpatialText>
    </>
  );
}

/**
 * 3D Cozy button, assembled from SpatialSurface: tactile plastic that sinks along -Z when pressed, or a
 * Liquid Glass capsule that swells like a drop. Same anatomy as the 2D .cz-button, read from the tokens.
 */
function SpatialButton({
  id,
  ref,
  label,
  variant = "reward",
  material,
  box,
  lift = 0,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  width = 0.42,
  height = 0.18,
  travel,
  disabled = false,
  pending = false,
  sound = true,
  onPress,
}: SpatialButtonProps) {
  const controlId = id ?? \`spatial-btn-\${React.useId()}\`;
  const { tokens, px, colors } = useCozySpatialTheme(material);
  const { state, pointerHandlers } = useSpatialControl({ id: controlId, label, disabled, pending, sound, onPress });
  // The label's shade is thrown in plastic alone, and not by a disabled button.
  const labelShadow = disabled || colors.isGlass ? "none" : (LABEL_SHADOW[variant] ?? "none");
  // On a board the button is as big and as far along as its box says, in design px of the board.
  const placed = useSpatialPlacement(box, lift, position, px(1));
  const at = placed.at;
  const size: [number, number] = placed.size ?? [width, height];

  const surfaceState: SpatialSurfaceState = disabled
    ? "disabled"
    : pending
      ? "pending"
      : state.phase === "pressed"
        ? "pressed"
        : state.phase === "hovered"
          ? "hover"
          : "rest";

  // An explicit travel keeps its meaning: the pressed block sits \`travel\` below where it rests.
  const pressedDepth = travel === undefined ? undefined : Math.max(tokens.depth.press, tokens.depth.lift - travel / px(1));

  return (
    <SpatialSurface
      ref={ref}
      size={size}
      tone={TONE[variant]}
      state={surfaceState}
      material={material}
      animate
      // Only a keyboard earns the halo (SpatialA11yMirror :focus-visible), never a hover or a pointer press.
      focus={state.focused && !disabled}
      depth={surfaceState === "pressed" ? pressedDepth : undefined}
      handlers={pointerHandlers}
      hitPadding={tokens.space["2"]}
      position={at}
      rotation={rotation}
      scale={scale}
      name={controlId}
    >
      <ButtonFace label={label} pending={pending} shadow={labelShadow} />
    </SpatialSurface>
  );
}

export { SpatialButton };
`;export{e as default};