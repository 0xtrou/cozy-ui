// The materials the home page offers. Dependency-free (a test reads it).
// To turn Paper on when the material lands in the kit (`[data-material="paper"]` in src/styles), change its
// `status` from "soon" to "ready": the switch, the live stage and the notes follow. Nothing else.
export type MaterialStatus = "ready" | "soon";
export type HomeMaterial = {
  id: string;
  name: string;
  /** The value of the data-material attribute on the live stage. */
  attr: "plastic" | "glass" | "paper";
  tagline: string;
  status: MaterialStatus;
  /** An extra class for the stage, e.g. the soft colour backdrop glass needs. */
  stageClass?: string;
};

export const MATERIALS: HomeMaterial[] = [
  { id: "plastic", name: "Original", attr: "plastic", tagline: "Soft plastic: a face, a solid wall and a shadow that sinks when you press.", status: "ready" },
  { id: "glass", name: "Liquid Glass", attr: "glass", tagline: "Clear capsules and frosted boards that float over colour and swell when pressed.", status: "ready", stageClass: "cz-glass-backdrop" },
  { id: "paper", name: "Paper", attr: "paper", tagline: "A third material, in the works.", status: "soon" },
];

export const DEFAULT_MATERIAL = "plastic";
export const readyMaterials = (list: HomeMaterial[] = MATERIALS) => list.filter((m) => m.status === "ready");
export const soonMaterials = (list: HomeMaterial[] = MATERIALS) => list.filter((m) => m.status === "soon");

/** The material a stored/requested id means. Unknown ids and materials that are not ready fall back to the default. */
export const resolveMaterial = (id: string | null | undefined, list: HomeMaterial[] = MATERIALS): HomeMaterial =>
  readyMaterials(list).find((m) => m.id === id) ?? list.find((m) => m.id === DEFAULT_MATERIAL) ?? list[0];
/** True when `id` is a known material that is ready (so the page may switch to it). */
export const canSetMaterial = (id: string, list: HomeMaterial[] = MATERIALS) => readyMaterials(list).some((m) => m.id === id);
/** The `data-material` value to put on <html>, or null for the default (the attribute is removed). */
export const materialAttrFor = (m: HomeMaterial): string | null => (m.id === DEFAULT_MATERIAL ? null : m.attr);
