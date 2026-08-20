import { Composition, registerRoot } from "remotion";
import {
  SUPERTOKEN_PRODUCT_FULL_V1_DURATION_FRAMES,
  SuperTokenProductFullV1
} from "./SuperTokenProductFullV1";

const SuperTokenRoot: React.FC = () => (
  <Composition
    id="SuperTokenProductFullV1"
    component={SuperTokenProductFullV1}
    durationInFrames={SUPERTOKEN_PRODUCT_FULL_V1_DURATION_FRAMES}
    fps={30}
    width={1920}
    height={1080}
  />
);

registerRoot(SuperTokenRoot);
