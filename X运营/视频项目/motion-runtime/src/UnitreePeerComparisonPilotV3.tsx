import React from "react";
import { UnitreePeerComparisonPilotV2 } from "./UnitreePeerComparisonPilotV2";

// V2 remains reproducible evidence for the legacy narration. V3 uses the v5 clock.
export const UnitreePeerComparisonPilotV3: React.FC<{ showCaptions?: boolean }> = ({ showCaptions = true }) => (
  <UnitreePeerComparisonPilotV2 showCaptions={showCaptions} variant="current" />
);
