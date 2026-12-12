import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Reveal } from "../../site/Reveal";
import { withBase } from "../../site/router";

/** The launch video: muted autoplay loop with a sound toggle; a still poster under reduced motion. */
function TourVideo() {
  const ref = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    const v = ref.current;
    if (!v || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    v.play().then(() => setPlaying(true)).catch(() => {});
  }, []);
  const toggle = () => {
    const v = ref.current;
    if (!v) return;
    if (v.paused) { v.play(); setPlaying(true); } else { v.pause(); setPlaying(false); }
  };
  return (
    <figure className="home-video">
      <video
        ref={ref}
        className="home-video__media"
        src={withBase("/media/cozy-ui-tour.mp4")}
        poster={withBase("/media/cozy-ui-tour.jpg")}
        width={1280}
        height={720}
        muted={muted}
        loop
        playsInline
        preload="metadata"
        onClick={toggle}
        aria-label="A 37-second tour of Cozy UI: pressing buttons, switching palettes, Liquid Glass, the calendar and menu search"
      />
      <div className="home-video__bar">
        <Button size="sm" variant="secondary" onClick={toggle}>{playing ? "Pause" : "Play"}</Button>
        <Button size="sm" variant="secondary" onClick={() => { setMuted((m) => !m); if (ref.current?.paused) toggle(); }} aria-pressed={!muted}>{muted ? "Sound on" : "Sound off"}</Button>
      </div>
    </figure>
  );
}

export function TourSection() {
  return (
    <Reveal as="section" className="home-section home-tour" aria-labelledby="tour-title">
      <div className="home-section__head">
        <p className="home-kit__eyebrow">Tour</p>
        <h2 id="tour-title" className="home-h2">37 seconds of pressing things.</h2>
      </div>
      <TourVideo />
    </Reveal>
  );
}
