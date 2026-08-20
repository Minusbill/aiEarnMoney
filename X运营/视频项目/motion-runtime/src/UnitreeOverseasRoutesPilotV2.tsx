import React from "react";
import { UnitreeOverseasRoutesPilotV1 } from "./UnitreeOverseasRoutesPilotV1";

// V1 remains reproducible evidence for the old timing. V2 is the current v5-clock candidate.
export const UnitreeOverseasRoutesPilotV2: React.FC<{ showCaptions?: boolean; currentClock?: "v9" | "v10" }> = ({ showCaptions = true, currentClock = "v9" }) => (
  <UnitreeOverseasRoutesPilotV1 showCaptions={showCaptions} variant="current" currentClock={currentClock} />
);
