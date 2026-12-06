import { NAV, NEW_COMPONENTS, pages, type Page } from "../content";
import { Link, useRouter } from "./router";

export function Sidebar({ open, onNavigate }: { open: boolean; onNavigate: () => void }) {
  const { path } = useRouter();
  const item = (p: Page) => (
    <Link key={p.path} to={p.path} onClick={onNavigate} aria-current={p.path === path ? "page" : undefined}>
      {p.title}
      {p.group === "Components" && NEW_COMPONENTS.includes(p.slug) && <span className="doc-side__new">New</span>}
    </Link>
  );
  const find = (paths: string[]) => paths.map((x) => pages.find((p) => p.path === x)).filter((p): p is Page => !!p);
  return (
    <aside className="doc-side" data-open={open} aria-label="Documentation">
      {NAV.map((g) => (
        <div key={g.title} className="doc-side__group">
          <h4>{g.title}</h4>
          {g.sections.map((s, i) => {
            const list = find(s.paths);
            if (!list.length) return null;
            return s.title ? (
              <div key={s.title} className="doc-side__section">
                <h5>{s.title}</h5>
                {list.map(item)}
              </div>
            ) : <div key={i}>{list.map(item)}</div>;
          })}
        </div>
      ))}
    </aside>
  );
}
