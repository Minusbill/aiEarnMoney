import React from "react";
import {
  SUPERTOKEN_COVER_HERO_INTRO_FRAMES_V2,
  SuperTokenCoverHeroIntroV2
} from "./SuperTokenCoverHeroIntroV2";

const COVER_FILE = "supertoken-cover-hero-intro-v3/cover-v7-wordmark-emphasis.png";

export const SUPERTOKEN_COVER_HERO_INTRO_FRAMES_V3 = SUPERTOKEN_COVER_HERO_INTRO_FRAMES_V2;

// V3 freezes the v7 art direction while reusing the already-reviewed motion choreography.
export const SuperTokenCoverHeroIntroV3: React.FC = () => (
  <SuperTokenCoverHeroIntroV2 coverFile={COVER_FILE} />
);
