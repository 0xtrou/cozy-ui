var e=`import { InfoGlyph, RainGlyph, RiceGlyph } from "@/components/ui/glyphs";

// The same cz-toast skin, rendered in place (handy for screenshots and empty states).
export default function ToastStatic() {
  return (
    <div className="grid w-full max-w-sm gap-4">
      <div className="cz-toast cz-toast--success w-full">
        <span className="cz-toast__icon"><RiceGlyph style={{ color: "var(--cz-success)" }} /></span>
        <div className="grid"><span className="cz-toast__title">Rice harvested</span><span className="cz-toast__description">+120 coins, +8 XP</span></div>
      </div>
      <div className="cz-toast cz-toast--warning w-full">
        <span className="cz-toast__icon"><RainGlyph style={{ color: "var(--cz-info)" }} /></span>
        <div className="grid"><span className="cz-toast__title">Rain is coming</span><span className="cz-toast__description">Bring the drying rice in.</span></div>
      </div>
      <div className="cz-toast w-full">
        <span className="cz-toast__icon"><InfoGlyph style={{ color: "var(--cz-outline)" }} /></span>
        <div className="grid"><span className="cz-toast__title">A neighbour dropped by</span><span className="cz-toast__description">They left a basket of sweet potatoes.</span></div>
      </div>
    </div>
  );
}
`;export{e as default};