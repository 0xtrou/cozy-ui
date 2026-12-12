import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Grain } from "@/docs/art";
import { usePointerParallax } from "../../site/motion";

/** The hero's toy box: real kit components floating at different depths. A fine pointer parallaxes them, they bob
 * gently, and every one is pressable. It wears whatever material the page has. */
export function ToyBox() {
  const ref = usePointerParallax<HTMLDivElement>();
  const [presses, setPresses] = useState(0);
  return (
    <div ref={ref} className="toybox" role="group" aria-label="Live Cozy UI components: press them">
      <div className="toybox__item toybox__card" style={{ "--depth": 1, "--bob": "0s" } as React.CSSProperties}>
        <div className="toybox__bob">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Grain className="size-8" />Rice field</CardTitle>
              <CardDescription>Ready in 2 minutes</CardDescription>
            </CardHeader>
            <Progress value={70} tone="success" aria-label="Growth" />
            <div className="flex flex-wrap gap-2"><Badge variant="primary">Lv 4</Badge><Badge variant="info">Rain</Badge></div>
          </Card>
        </div>
      </div>
      <div className="toybox__item toybox__press" style={{ "--depth": 3, "--bob": "-1.2s" } as React.CSSProperties}>
        <div className="toybox__bob">
          <Button size="lg" variant="reward" onClick={() => setPresses((n) => n + 1)}>Press me</Button>
          <p className="toybox__count" aria-live="polite">{presses === 0 ? "I go down, then I spring back." : `Pressed ${presses} ${presses === 1 ? "time" : "times"}.`}</p>
        </div>
      </div>
      <div className="toybox__item toybox__switch" style={{ "--depth": 2, "--bob": "-2s" } as React.CSSProperties}>
        <div className="toybox__bob toybox__chip"><Switch id="toybox-auto" defaultChecked /><Label htmlFor="toybox-auto">Auto-harvest</Label></div>
      </div>
      <div className="toybox__item toybox__slider" style={{ "--depth": 1.5, "--bob": "-0.6s" } as React.CSSProperties}>
        <div className="toybox__bob toybox__chip"><Label>Volume</Label><Slider defaultValue={[60]} aria-label="Volume" /></div>
      </div>
      <div className="toybox__item toybox__badges" style={{ "--depth": 2.5, "--bob": "-1.6s" } as React.CSSProperties}>
        <div className="toybox__bob"><Button size="sm" variant="secondary">Sell</Button> <Button size="sm">Later</Button></div>
      </div>
    </div>
  );
}
