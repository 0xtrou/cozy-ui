import { Composition } from "remotion";
import { CozyLaunch, TOTAL } from "./CozyLaunch";

export const Root = () => (
  <Composition id="CozyLaunch" component={CozyLaunch} durationInFrames={TOTAL} fps={30} width={1920} height={1080} />
);
