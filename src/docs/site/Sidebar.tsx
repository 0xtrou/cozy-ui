import { COMPONENT_SECTIONS, NEW_COMPONENTS, pages, type Group, type Page } from "../content";
import { Link, useRouter } from "./router";

const groups: Group[] = ["Getting started", "Components", "Demos", "Blocks"];

export function Sidebar({ open, onNavigate }: { open: boolean; onNavigate: () => void }) {
  const { path } = useRouter();
  const item = (p: Page) => (
    <Link key={p.slug} to={p.path} onClick={onNavigate} aria-current={p.path === path ? "page" : undefined}>
      {p.title}
      {p.group === "Components" && NEW_COMPONENTS.includes(p.slug) && <span className="doc-side__new">New</span>}
    </Link>
  );
  return (
    <aside className="doc-side" data-open={open} aria-label="Documentation">
      {groups.map((g) => (
        <div key={g} className="doc-side__group">
          <h4>{g}</h4>
          {g === "Components"
            ? COMPONENT_SECTIONS.map(([name, slugs]) => {
                const list = slugs.map((s) => pages.find((p) => p.group === "Components" && p.slug === s)).filter((p): p is Page => !!p);
                return list.length ? (
                  <div key={name} className="doc-side__section">
                    <h5>{name}</h5>
                    {list.map(item)}
                  </div>
                ) : null;
              })
            : pages.filter((p) => p.group === g).map(item)}
        </div>
      ))}
    </aside>
  );
}
