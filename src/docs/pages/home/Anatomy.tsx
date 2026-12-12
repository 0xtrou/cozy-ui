import { useAnatomyScroll } from "../../site/motion";

const LAYERS: [string, string][] = [
  ["Label", "Text and icon, always on top."],
  ["Shine", "A soft highlight on the face."],
  ["Face", "The part you press."],
  ["Wall", "The solid side the face sinks into."],
  ["Shadow", "A contact shadow that tightens."],
];
const STEPS = ["Meet the button.", "Take it apart: five layers.", "Press it: the face sinks into the wall.", "Re-skin it: Original, Liquid Glass, Paper next."];

/** One giant button: scroll (natively) explodes it into layers, presses it, then re-skins it. Without JS, on small
 * screens and under reduced motion it is a static exploded diagram plus the three skins side by side. */
export function Anatomy() {
  const ref = useAnatomyScroll<HTMLDivElement>();
  return (
    <section id="anatomy" className="home-section anatomy" aria-labelledby="anatomy-title">
      <div ref={ref} className="anatomy__track" data-step="1" data-skin="plastic">
        <div className="anatomy__pin">
          <div className="home-section__head">
            <p className="home-kit__eyebrow">Anatomy of a press</p>
            <h2 id="anatomy-title" className="home-h2">Every control is a little machine.</h2>
            <p className="home-p">A face, a wall, a shadow and a shine. Scroll to take one apart, press it, and change what it is made of.</p>
          </div>
          <div className="anatomy__body">
            <div className="anatomy__stage" role="img" aria-label="A large button taken apart into its layers: label, shine, face, wall and shadow.">
              <div className="anatomy__persp">
                <div className="anatomy__btn">
                  <span className="anatomy__layer anatomy__shadow" />
                  <span className="anatomy__layer anatomy__wall" />
                  <span className="anatomy__layer anatomy__face anatomy__face--plastic" />
                  <span className="anatomy__layer anatomy__face anatomy__face--glass" />
                  <span className="anatomy__layer anatomy__face anatomy__face--paper" />
                  <span className="anatomy__layer anatomy__shine" />
                  <span className="anatomy__layer anatomy__label">Harvest</span>
                </div>
              </div>
            </div>
            <div className="anatomy__side">
              <ul className="anatomy__tags" aria-label="The layers, top to bottom">
                {LAYERS.map(([name, text], i) => (
                  <li key={name} style={{ "--k": i } as React.CSSProperties}><strong>{name}</strong> <span>{text}</span></li>
                ))}
              </ul>
              <ol className="anatomy__steps" aria-label="What happens as you scroll">
                {STEPS.map((s) => <li key={s}>{s}</li>)}
              </ol>
              <p className="anatomy__skin" aria-hidden="true">
                <span data-for="plastic">Original</span><span data-for="glass">Liquid Glass</span><span data-for="paper">Paper, coming soon</span>
              </p>
              <ul className="anatomy__skins" aria-label="The three materials">
                <li>Original: soft plastic.</li><li>Liquid Glass: a clear capsule.</li><li>Paper: coming soon.</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
