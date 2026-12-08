var e=`import * as React from "react";
import { isEntitySelected, toggleSelection, type SelectionId } from "@/lib/selection";

export type SelectionContextValue = {
  selectedId: SelectionId;
  hoveredId: SelectionId;
  select: (id: SelectionId, opts?: { toggle?: boolean }) => void;
  hover: (id: SelectionId) => void;
  clear: () => void;
  isSelected: (id?: string | null) => boolean;
  isHovered: (id?: string | null) => boolean;
};

const SelectionContext = React.createContext<SelectionContextValue | null>(null);

export type SelectionProviderProps = {
  /** Controlled selected entity id (shared across scene, schematic, chart and inspector). */
  selectedId?: SelectionId;
  defaultSelectedId?: SelectionId;
  onSelect?: (id: SelectionId) => void;
  hoveredId?: SelectionId;
  onHover?: (id: SelectionId) => void;
  children: React.ReactNode;
};

function SelectionProvider({
  selectedId: controlledSelected,
  defaultSelectedId = null,
  onSelect,
  hoveredId: controlledHover,
  onHover,
  children,
}: SelectionProviderProps) {
  const [innerSelected, setInnerSelected] = React.useState<SelectionId>(defaultSelectedId);
  const [innerHovered, setInnerHovered] = React.useState<SelectionId>(null);
  const selectedId = controlledSelected !== undefined ? controlledSelected : innerSelected;
  const hoveredId = controlledHover !== undefined ? controlledHover : innerHovered;

  const onSelectRef = React.useRef(onSelect);
  onSelectRef.current = onSelect;
  const onHoverRef = React.useRef(onHover);
  onHoverRef.current = onHover;
  const selectedRef = React.useRef(selectedId);
  selectedRef.current = selectedId;

  const select = React.useCallback((id: SelectionId, opts?: { toggle?: boolean }) => {
    const next = id === null ? null : toggleSelection(selectedRef.current, id, opts?.toggle);
    if (controlledSelected === undefined) setInnerSelected(next);
    onSelectRef.current?.(next);
  }, [controlledSelected]);

  const hover = React.useCallback((id: SelectionId) => {
    if (controlledHover === undefined) setInnerHovered(id);
    onHoverRef.current?.(id);
  }, [controlledHover]);

  const clear = React.useCallback(() => select(null), [select]);

  const value = React.useMemo<SelectionContextValue>(
    () => ({
      selectedId,
      hoveredId,
      select,
      hover,
      clear,
      isSelected: (id) => isEntitySelected(selectedId, id),
      isHovered: (id) => isEntitySelected(hoveredId, id),
    }),
    [selectedId, hoveredId, select, hover, clear],
  );

  return <SelectionContext.Provider value={value}>{children}</SelectionContext.Provider>;
}

export function useSelection(): SelectionContextValue {
  const ctx = React.useContext(SelectionContext);
  if (!ctx) throw new Error("useSelection must be used inside <SelectionProvider>");
  return ctx;
}

export function useOptionalSelection(): SelectionContextValue | null {
  return React.useContext(SelectionContext);
}

export { SelectionProvider };
export type { SelectionId };
`;export{e as default};