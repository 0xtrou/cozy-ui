import * as React from "react";
import { useRouter } from "./router";

type Item = { id: string; text: string; level: number };
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** "On this page": built from the article's h2/h3 after render; highlights the section in view. */
export function Toc() {
  const { path } = useRouter();
  const [items, setItems] = React.useState<Item[]>([]);
  const [active, setActive] = React.useState("");

  React.useEffect(() => {
    const hs = [...document.querySelectorAll<HTMLElement>(".doc-article h2, .doc-article h3.doc-h3")];
    const used = new Set<string>();
    const list = hs.map((h) => {
      let id = h.id || slug(h.textContent ?? "");
      while (used.has(id)) id += "-2";
      used.add(id);
      h.id = id;
      return { id, text: h.textContent ?? "", level: h.tagName === "H2" ? 2 : 3 };
    });
    setItems(list);
    const io = new IntersectionObserver(
      (entries) => {
        const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (vis[0]) setActive(vis[0].target.id);
      },
      { rootMargin: "-80px 0px -65% 0px" },
    );
    hs.forEach((h) => io.observe(h));
    return () => io.disconnect();
  }, [path]);

  if (items.length < 2) return null;
  return (
    <nav className="doc-toc" aria-label="On this page">
      <p className="doc-toc__title">On this page</p>
      <ul>
        {items.map((i) => (
          <li key={i.id} data-level={i.level}>
            <a href={`#${i.id}`} aria-current={active === i.id ? "location" : undefined}>{i.text}</a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
