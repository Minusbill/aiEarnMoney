import { Composition } from "remotion";
import { CaptionedPilot } from "./CaptionedPilot";
import { LiangDeepSeekBranchPilotV2 } from "./LiangDeepSeekBranchPilotV2";
import { LiangDeepSeekOpeningPilotV1 } from "./LiangDeepSeekOpeningPilotV1";
import { OpenRouterPilot } from "./OpenRouterPilot";
import { OpenRouterV5Pilot } from "./OpenRouterV5Pilot";
import { OpenRouterV5MotionPilot } from "./OpenRouterV5MotionPilot";
import { OpenRouterV5FullFilm } from "./OpenRouterV5FullFilm";
import { SharedElementHandoffDemo } from "./SharedElementHandoff";
import { SuperToken3DTokenPilot } from "./SuperToken3DTokenPilot";
import {
  SUPERTOKEN_COVER_HERO_INTRO_FRAMES_V3,
  SuperTokenCoverHeroIntroV3
} from "./SuperTokenCoverHeroIntroV3";
import { SUPERTOKEN_PRODUCT_FULL_V1_DURATION_FRAMES, SuperTokenProductFullV1 } from "./SuperTokenProductFullV1";
import { UnitreeMotionPilot } from "./UnitreeMotionPilot";
import { UnitreeIssuerPilot } from "./UnitreeIssuerPilot";
import { UnitreeIssuerFullFilm } from "./UnitreeIssuerFullFilm";
import { UnitreeDeepDivePilot } from "./UnitreeDeepDivePilot";
import { UnitreeDeepDivePilotV29 } from "./UnitreeDeepDivePilotV29";
import { UnitreeSpatialAtlas } from "./UnitreeSpatialAtlas";
import { UnitreeVolumePrice3DPilot } from "./UnitreeVolumePrice3DPilot";
import { UnitreeOfficialMotionShowcase } from "./UnitreeOfficialMotionShowcase";
import { ZhangXueTimelinePilotV1 } from "./ZhangXueTimelinePilotV1";
import { PIXEL_RIDER_V2_DURATION_FRAMES, ZhangXueTimelinePilotV2 } from "./ZhangXueTimelinePilotV2";
import { PIXEL_RIDER_V3_DURATION_FRAMES, ZhangXueTimelinePilotV3 } from "./ZhangXueTimelinePilotV3";
import { PIXEL_RIDER_V4_DURATION_FRAMES, ZhangXueTimelinePilotV4 } from "./ZhangXueTimelinePilotV4";
import { PIXEL_DOCUMENTARY_V5_DURATION_FRAMES, ZhangXueTimelinePilotV5 } from "./ZhangXueTimelinePilotV5";
import { STORY_DOCUMENTARY_V6_DURATION_FRAMES, ZhangXueTimelinePilotV6 } from "./ZhangXueTimelinePilotV6";
import { ZHANG_XUE_STORY_V7_DURATION_FRAMES, ZhangXueStoryPilotV7 } from "./ZhangXueStoryPilotV7";
import { ZHANG_XUE_STORY_V8_DURATION_FRAMES, ZhangXueStoryPilotV8 } from "./ZhangXueStoryPilotV8";
import {
  ZHANG_XUE_STORY_V9_DURATION_FRAMES,
  ZHANG_XUE_STORY_V10_DURATION_FRAMES,
  ZhangXueStoryPilotV9,
  ZhangXueStoryMasterV10
} from "./ZhangXueStoryPilotV9";
import { UnitreeProductEvidencePilotV30 } from "./UnitreeProductEvidencePilotV30";
import { UnitreeProductEvidencePilotV31 } from "./UnitreeProductEvidencePilotV31";
import { UnitreeProductEvidencePilotV32 } from "./UnitreeProductEvidencePilotV32";
import { UnitreeProductEvidencePilotV33 } from "./UnitreeProductEvidencePilotV33";
import { UnitreeProductMotionBridgeV1 } from "./UnitreeProductMotionBridgeV1";
import { UnitreeProductMotionBridgeV2 } from "./UnitreeProductMotionBridgeV2";
import { UnitreeProductMotionMontageV3 } from "./UnitreeProductMotionMontageV3";
import { UnitreeProductChapterPilotV1 } from "./UnitreeProductChapterPilotV1";
import { UnitreeRebuildV3ProductPilot } from "./UnitreeRebuildV3ProductPilot";
import { UnitreeFounderEvidencePilotV1 } from "./UnitreeFounderEvidencePilotV1";
import { UnitreeFounderEvidencePilotV2 } from "./UnitreeFounderEvidencePilotV2";
import { UnitreeDeepDiveMasterV5 } from "./UnitreeDeepDiveMasterV5";
import { UNITREE_OPENING_PRELUDE_FRAMES_V6, UnitreeDeepDiveMasterV6 } from "./UnitreeDeepDiveMasterV6";
import { UNITREE_OPENING_PRELUDE_FRAMES_V10_CANDIDATE, UnitreeDeepDiveMasterV10Candidate } from "./UnitreeDeepDiveMasterV10Candidate";
import { UNITREE_PORTRAIT_PRODUCT_PILOT_FRAMES_V1, UnitreeDeepDivePortraitProductPilotV1 } from "./UnitreeDeepDivePortraitProductPilotV1";
import { OPENING_CONTENT_FRAMES, OPENING_PRELUDE_FRAMES, UnitreeOpeningPreludePilotV5 } from "./UnitreeOpeningPreludePilotV5";
import { OPENING_CONTENT_FRAMES_V6, OPENING_PRELUDE_FRAMES_V6, UnitreeOpeningPreludePilotV6 } from "./UnitreeOpeningPreludePilotV6";
import { UnitreePeerComparisonPilotV1 } from "./UnitreePeerComparisonPilotV1";
import { UnitreePeerComparisonPilotV2 } from "./UnitreePeerComparisonPilotV2";
import { UnitreePeerComparisonPilotV3 } from "./UnitreePeerComparisonPilotV3";
import { UnitreeDataChapterPilotV1 } from "./UnitreeDataChapterPilotV1";
import { UnitreeDeepDiveRebuildPart1V1 } from "./UnitreeDeepDiveRebuildPart1V1";
import { UnitreeOperatingChapterPilotV1 } from "./UnitreeOperatingChapterPilotV1";
import { UnitreeHumanoidSalesPilotV1 } from "./UnitreeHumanoidSalesPilotV1";
import { UnitreeIndustryConditionsPilotV1 } from "./UnitreeIndustryConditionsPilotV1";
import { UnitreeValuationBoundaryPilotV1 } from "./UnitreeValuationBoundaryPilotV1";
import { UnitreeObservationChapterPilotV1 } from "./UnitreeObservationChapterPilotV1";
import { UnitreeOverseasRoutesPilotV1 } from "./UnitreeOverseasRoutesPilotV1";
import { UnitreeOverseasRoutesPilotV2 } from "./UnitreeOverseasRoutesPilotV2";
import v5Timeline from "../../2026-08-11-OpenRouter-任务决策-v5/production-docs/pilot/timeline.json";
import motionTimeline from "../../2026-08-11-OpenRouter-任务决策-v5/production-docs/pilot/timeline-motion-v2.json";
import fullTimeline from "../../2026-08-11-OpenRouter-任务决策-v5/production-docs/timeline.json";
import unitreeTimeline from "../../2026-08-12-宇树科技-机器人产品介绍/production-docs/pilot/timeline.json";
import unitreeIssuerTimeline from "../../2026-08-12-宇树科技-发行背景公司介绍/production-docs/pilot/timeline.json";
import unitreeIssuerFullTimeline from "../../2026-08-12-宇树科技-发行背景公司介绍/production-docs/timeline.json";
import unitreeDeepDivePilotTimeline from "../../2026-08-13-宇树科技-深度公司介绍-v2/production-docs/pilot/timeline.json";
import unitreeDeepDivePilotV29Timeline from "../../2026-08-13-宇树科技-深度公司介绍-v2/production-docs/pilot/timeline-v29.json";
import unitreeProductEvidencePilotV30Timeline from "../../2026-08-13-宇树科技-深度公司介绍-v2/production-docs/pilot-product/timeline-v30.json";
import unitreeFounderPilotV1Timeline from "../../2026-08-13-宇树科技-深度公司介绍-v2/production-docs/pilot-founder/timeline-v1.json";
import unitreeDeepDiveFullTimeline from "../../2026-08-13-宇树科技-深度公司介绍-v2/production-docs/timeline.json";
import unitreeDeepDiveV10CandidateTimeline from "../../2026-08-13-宇树科技-深度公司介绍-v2/production-docs/candidates/v10-b-product-order/timeline.json";
import unitreePeerComparisonTimeline from "../../2026-08-13-宇树科技-深度公司介绍-v2/production-docs/pilot-peer/timeline.json";
import unitreeRebuildV3ProductTimeline from "../../2026-08-13-宇树科技-深度公司介绍-v2/production-docs/pilot-product/rebuild-v3/timeline-rebuild-v3-b.json";
import liangDeepSeekBranchPilotTimeline from "../../2026-08-18-梁文锋与DeepSeek-人物介绍/production-docs/pilot-branch/timeline.json";
import liangDeepSeekPilotTimeline from "../../2026-08-18-梁文锋与DeepSeek-人物介绍/production-docs/pilot/timeline.json";

export const Root: React.FC = () => (
  <>
    <Composition
      id="OpenRouterPilot"
      component={OpenRouterPilot}
      durationInFrames={576}
      fps={30}
      width={1920}
      height={1080}
    />
    <Composition
      id="CaptionedPilot"
      component={CaptionedPilot}
      durationInFrames={473}
      fps={30}
      width={1920}
      height={1080}
    />
    <Composition
      id="LiangDeepSeekOpeningPilotV1"
      component={LiangDeepSeekOpeningPilotV1}
      durationInFrames={Math.ceil(Number(liangDeepSeekPilotTimeline.durationSec) * Number(liangDeepSeekPilotTimeline.fps))}
      fps={Number(liangDeepSeekPilotTimeline.fps)}
      width={Number(liangDeepSeekPilotTimeline.width)}
      height={Number(liangDeepSeekPilotTimeline.height)}
    />
    <Composition
      id="LiangDeepSeekBranchPilotV2"
      component={LiangDeepSeekBranchPilotV2}
      durationInFrames={Math.ceil(Number(liangDeepSeekBranchPilotTimeline.durationSec) * Number(liangDeepSeekBranchPilotTimeline.fps))}
      fps={Number(liangDeepSeekBranchPilotTimeline.fps)}
      width={Number(liangDeepSeekBranchPilotTimeline.width)}
      height={Number(liangDeepSeekBranchPilotTimeline.height)}
    />
    <Composition
      id="OpenRouterV5Pilot"
      component={OpenRouterV5Pilot}
      durationInFrames={Math.round(Number(v5Timeline.beats.at(-1)?.endSec || 0) * Number(v5Timeline.fps))}
      fps={Number(v5Timeline.fps)}
      width={Number(v5Timeline.width)}
      height={Number(v5Timeline.height)}
    />
    <Composition
      id="OpenRouterV5MotionPilot"
      component={OpenRouterV5MotionPilot}
      durationInFrames={Math.ceil(Number(motionTimeline.beats.at(-1)?.endSec || 0) * Number(motionTimeline.fps))}
      fps={Number(motionTimeline.fps)}
      width={Number(motionTimeline.width)}
      height={Number(motionTimeline.height)}
    />
    <Composition
      id="SharedElementHandoffDemo"
      component={SharedElementHandoffDemo}
      durationInFrames={180}
      fps={30}
      width={1920}
      height={1080}
    />
    <Composition
      id="SuperToken3DTokenPilot"
      component={SuperToken3DTokenPilot}
      durationInFrames={489}
      fps={30}
      width={1920}
      height={1080}
    />
    <Composition
      id="SuperTokenCoverHeroIntroV3"
      component={SuperTokenCoverHeroIntroV3}
      durationInFrames={SUPERTOKEN_COVER_HERO_INTRO_FRAMES_V3}
      fps={30}
      width={1920}
      height={1080}
    />
    <Composition
      id="SuperTokenProductFullV1"
      component={SuperTokenProductFullV1}
      durationInFrames={SUPERTOKEN_PRODUCT_FULL_V1_DURATION_FRAMES}
      fps={30}
      width={1920}
      height={1080}
    />
    <Composition
      id="OpenRouterV5FullFilm"
      component={OpenRouterV5FullFilm}
      durationInFrames={Math.ceil(Number(fullTimeline.durationSec) * Number(fullTimeline.fps))}
      fps={Number(fullTimeline.fps)}
      width={Number(fullTimeline.width)}
      height={Number(fullTimeline.height)}
    />
    <Composition
      id="UnitreeMotionPilot"
      component={UnitreeMotionPilot}
      durationInFrames={Math.ceil(Number(unitreeTimeline.beats.at(-1)?.endSec || 0) * Number(unitreeTimeline.fps))}
      fps={Number(unitreeTimeline.fps)}
      width={Number(unitreeTimeline.width)}
      height={Number(unitreeTimeline.height)}
    />
    <Composition
      id="UnitreeIssuerPilot"
      component={UnitreeIssuerPilot}
      durationInFrames={Math.ceil(Number(unitreeIssuerTimeline.timingSource.durationSec) * Number(unitreeIssuerTimeline.fps))}
      fps={Number(unitreeIssuerTimeline.fps)}
      width={Number(unitreeIssuerTimeline.width)}
      height={Number(unitreeIssuerTimeline.height)}
    />
    <Composition
      id="UnitreeIssuerFullFilm"
      component={UnitreeIssuerFullFilm}
      durationInFrames={Math.ceil(Number(unitreeIssuerFullTimeline.durationSec) * Number(unitreeIssuerFullTimeline.fps))}
      fps={Number(unitreeIssuerFullTimeline.fps)}
      width={Number(unitreeIssuerFullTimeline.width)}
      height={Number(unitreeIssuerFullTimeline.height)}
    />
    <Composition
      id="UnitreeDeepDivePilot"
      component={UnitreeDeepDivePilot}
      durationInFrames={Math.ceil(Number(unitreeDeepDivePilotTimeline.timingSource.durationSec) * Number(unitreeDeepDivePilotTimeline.fps))}
      fps={Number(unitreeDeepDivePilotTimeline.fps)}
      width={Number(unitreeDeepDivePilotTimeline.width)}
      height={Number(unitreeDeepDivePilotTimeline.height)}
    />
    <Composition
      id="UnitreeDeepDivePilotV29"
      component={UnitreeDeepDivePilotV29}
      durationInFrames={Math.ceil(Number(unitreeDeepDivePilotV29Timeline.timingSource.durationSec) * Number(unitreeDeepDivePilotV29Timeline.fps))}
      fps={Number(unitreeDeepDivePilotV29Timeline.fps)}
      width={Number(unitreeDeepDivePilotV29Timeline.width)}
      height={Number(unitreeDeepDivePilotV29Timeline.height)}
    />
    <Composition
      id="UnitreeDeepDiveMasterV5"
      component={UnitreeDeepDiveMasterV5}
      durationInFrames={Math.ceil(Number(unitreeDeepDiveFullTimeline.durationSec) * Number(unitreeDeepDiveFullTimeline.fps))}
      fps={Number(unitreeDeepDiveFullTimeline.fps)}
      width={Number(unitreeDeepDiveFullTimeline.width)}
      height={Number(unitreeDeepDiveFullTimeline.height)}
    />
    <Composition
      id="UnitreeDeepDiveMasterV6"
      component={UnitreeDeepDiveMasterV6}
      durationInFrames={UNITREE_OPENING_PRELUDE_FRAMES_V6 + Math.ceil(Number(unitreeDeepDiveFullTimeline.durationSec) * Number(unitreeDeepDiveFullTimeline.fps))}
      fps={Number(unitreeDeepDiveFullTimeline.fps)}
      width={Number(unitreeDeepDiveFullTimeline.width)}
      height={Number(unitreeDeepDiveFullTimeline.height)}
    />
    <Composition
      id="UnitreeDeepDiveMasterV10Candidate"
      component={UnitreeDeepDiveMasterV10Candidate}
      durationInFrames={UNITREE_OPENING_PRELUDE_FRAMES_V10_CANDIDATE + Math.ceil(Number(unitreeDeepDiveV10CandidateTimeline.clock.durationSec) * Number(unitreeDeepDiveV10CandidateTimeline.fps))}
      fps={Number(unitreeDeepDiveV10CandidateTimeline.fps)}
      width={Number(unitreeDeepDiveV10CandidateTimeline.width)}
      height={Number(unitreeDeepDiveV10CandidateTimeline.height)}
    />
    <Composition
      id="UnitreeDeepDivePortraitProductPilotV1"
      component={UnitreeDeepDivePortraitProductPilotV1}
      durationInFrames={UNITREE_PORTRAIT_PRODUCT_PILOT_FRAMES_V1}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="UnitreeOpeningPreludePilotV5"
      component={UnitreeOpeningPreludePilotV5}
      durationInFrames={OPENING_PRELUDE_FRAMES + OPENING_CONTENT_FRAMES}
      fps={Number(unitreeDeepDiveFullTimeline.fps)}
      width={Number(unitreeDeepDiveFullTimeline.width)}
      height={Number(unitreeDeepDiveFullTimeline.height)}
    />
    <Composition
      id="UnitreeOpeningPreludePilotV6"
      component={UnitreeOpeningPreludePilotV6}
      durationInFrames={OPENING_PRELUDE_FRAMES_V6 + OPENING_CONTENT_FRAMES_V6}
      fps={Number(unitreeDeepDiveFullTimeline.fps)}
      width={Number(unitreeDeepDiveFullTimeline.width)}
      height={Number(unitreeDeepDiveFullTimeline.height)}
    />
    <Composition
      id="UnitreePeerComparisonPilotV1"
      component={UnitreePeerComparisonPilotV1}
      durationInFrames={Math.round(Number(unitreePeerComparisonTimeline.durationSec) * Number(unitreePeerComparisonTimeline.fps))}
      fps={Number(unitreePeerComparisonTimeline.fps)}
      width={Number(unitreePeerComparisonTimeline.width)}
      height={Number(unitreePeerComparisonTimeline.height)}
    />
    <Composition
      id="UnitreePeerComparisonPilotV2"
      component={UnitreePeerComparisonPilotV2}
      durationInFrames={1458}
      fps={30}
      width={1920}
      height={1080}
    />
    <Composition
      id="UnitreePeerComparisonPilotV3"
      component={UnitreePeerComparisonPilotV3}
      durationInFrames={1445}
      fps={30}
      width={1920}
      height={1080}
    />
    <Composition
      id="UnitreeOverseasRoutesPilotV1"
      component={UnitreeOverseasRoutesPilotV1}
      durationInFrames={727}
      fps={30}
      width={1920}
      height={1080}
    />
    <Composition
      id="UnitreeOverseasRoutesPilotV2"
      component={UnitreeOverseasRoutesPilotV2}
      durationInFrames={754}
      fps={30}
      width={1920}
      height={1080}
    />
    <Composition
      id="UnitreeDataChapterPilotV1"
      component={UnitreeDataChapterPilotV1}
      durationInFrames={1326}
      fps={30}
      width={1920}
      height={1080}
    />
    <Composition
      id="UnitreeDeepDiveRebuildPart1V1"
      component={UnitreeDeepDiveRebuildPart1V1}
      durationInFrames={2836}
      fps={30}
      width={1920}
      height={1080}
    />
    <Composition
      id="UnitreeOperatingChapterPilotV1"
      component={UnitreeOperatingChapterPilotV1}
      durationInFrames={1434}
      fps={30}
      width={1920}
      height={1080}
    />
    <Composition
      id="UnitreeHumanoidSalesPilotV1"
      component={UnitreeHumanoidSalesPilotV1}
      durationInFrames={445}
      fps={30}
      width={1920}
      height={1080}
    />
    <Composition
      id="UnitreeIndustryConditionsPilotV1"
      component={UnitreeIndustryConditionsPilotV1}
      durationInFrames={908}
      fps={30}
      width={1920}
      height={1080}
    />
    <Composition
      id="UnitreeValuationBoundaryPilotV1"
      component={UnitreeValuationBoundaryPilotV1}
      durationInFrames={1654}
      fps={30}
      width={1920}
      height={1080}
    />
    <Composition
      id="UnitreeObservationChapterPilotV1"
      component={UnitreeObservationChapterPilotV1}
      durationInFrames={688}
      fps={30}
      width={1920}
      height={1080}
    />
    <Composition
      id="UnitreeProductEvidencePilotV30"
      component={UnitreeProductEvidencePilotV30}
      durationInFrames={Math.round(Number(unitreeProductEvidencePilotV30Timeline.durationSec) * Number(unitreeProductEvidencePilotV30Timeline.fps))}
      fps={Number(unitreeProductEvidencePilotV30Timeline.fps)}
      width={Number(unitreeProductEvidencePilotV30Timeline.width)}
      height={Number(unitreeProductEvidencePilotV30Timeline.height)}
    />
    <Composition
      id="UnitreeProductEvidencePilotV31"
      component={UnitreeProductEvidencePilotV31}
      durationInFrames={Math.round(Number(unitreeProductEvidencePilotV30Timeline.durationSec) * Number(unitreeProductEvidencePilotV30Timeline.fps))}
      fps={Number(unitreeProductEvidencePilotV30Timeline.fps)}
      width={Number(unitreeProductEvidencePilotV30Timeline.width)}
      height={Number(unitreeProductEvidencePilotV30Timeline.height)}
    />
    <Composition
      id="UnitreeProductEvidencePilotV32"
      component={UnitreeProductEvidencePilotV32}
      durationInFrames={Math.round(Number(unitreeProductEvidencePilotV30Timeline.durationSec) * Number(unitreeProductEvidencePilotV30Timeline.fps))}
      fps={Number(unitreeProductEvidencePilotV30Timeline.fps)}
      width={Number(unitreeProductEvidencePilotV30Timeline.width)}
      height={Number(unitreeProductEvidencePilotV30Timeline.height)}
    />
    <Composition
      id="UnitreeProductEvidencePilotV33"
      component={UnitreeProductEvidencePilotV33}
      durationInFrames={Math.round(Number(unitreeProductEvidencePilotV30Timeline.durationSec) * Number(unitreeProductEvidencePilotV30Timeline.fps))}
      fps={Number(unitreeProductEvidencePilotV30Timeline.fps)}
      width={Number(unitreeProductEvidencePilotV30Timeline.width)}
      height={Number(unitreeProductEvidencePilotV30Timeline.height)}
    />
    <Composition
      id="UnitreeProductMotionBridgeV1"
      component={UnitreeProductMotionBridgeV1}
      durationInFrames={696}
      fps={30}
      width={1920}
      height={1080}
    />
    <Composition
      id="UnitreeProductMotionBridgeV2"
      component={UnitreeProductMotionBridgeV2}
      durationInFrames={848}
      fps={30}
      width={1920}
      height={1080}
    />
    <Composition
      id="UnitreeProductMotionMontageV3"
      component={UnitreeProductMotionMontageV3}
      durationInFrames={704}
      fps={30}
      width={1920}
      height={1080}
    />
    <Composition
      id="UnitreeProductChapterPilotV1"
      component={UnitreeProductChapterPilotV1}
      durationInFrames={696}
      fps={30}
      width={1920}
      height={1080}
    />
    <Composition
      id="UnitreeRebuildV3ProductPilot"
      component={UnitreeRebuildV3ProductPilot}
      durationInFrames={Math.ceil(Number(unitreeRebuildV3ProductTimeline.durationSec) * Number(unitreeRebuildV3ProductTimeline.fps))}
      fps={Number(unitreeRebuildV3ProductTimeline.fps)}
      width={Number(unitreeRebuildV3ProductTimeline.width)}
      height={Number(unitreeRebuildV3ProductTimeline.height)}
    />
    <Composition
      id="UnitreeFounderEvidencePilotV1"
      component={UnitreeFounderEvidencePilotV1}
      durationInFrames={Math.round(Number(unitreeFounderPilotV1Timeline.durationSec) * Number(unitreeFounderPilotV1Timeline.fps))}
      fps={Number(unitreeFounderPilotV1Timeline.fps)}
      width={Number(unitreeFounderPilotV1Timeline.width)}
      height={Number(unitreeFounderPilotV1Timeline.height)}
    />
    <Composition
      id="UnitreeFounderEvidencePilotV2"
      component={UnitreeFounderEvidencePilotV2}
      durationInFrames={Math.round(Number(unitreeFounderPilotV1Timeline.durationSec) * Number(unitreeFounderPilotV1Timeline.fps))}
      fps={Number(unitreeFounderPilotV1Timeline.fps)}
      width={Number(unitreeFounderPilotV1Timeline.width)}
      height={Number(unitreeFounderPilotV1Timeline.height)}
    />
    <Composition
      id="UnitreeSpatialAtlas"
      component={UnitreeSpatialAtlas}
      durationInFrames={240}
      fps={30}
      width={1920}
      height={1080}
    />
    <Composition
      id="UnitreeVolumePrice3DPilot"
      component={UnitreeVolumePrice3DPilot}
      durationInFrames={390}
      fps={30}
      width={1920}
      height={1080}
    />
    <Composition
      id="UnitreeOfficialMotionShowcase"
      component={UnitreeOfficialMotionShowcase}
      durationInFrames={300}
      fps={30}
      width={1920}
      height={1080}
    />
    <Composition
      id="ZhangXueTimelinePilotV1"
      component={ZhangXueTimelinePilotV1}
      durationInFrames={578}
      fps={30}
      width={1920}
      height={1080}
    />
    <Composition
      id="ZhangXueTimelinePilotV2"
      component={ZhangXueTimelinePilotV2}
      durationInFrames={PIXEL_RIDER_V2_DURATION_FRAMES}
      fps={30}
      width={1920}
      height={1080}
    />
    <Composition
      id="ZhangXueTimelinePilotV3"
      component={ZhangXueTimelinePilotV3}
      durationInFrames={PIXEL_RIDER_V3_DURATION_FRAMES}
      fps={30}
      width={1920}
      height={1080}
    />
    <Composition
      id="ZhangXueTimelinePilotV4"
      component={ZhangXueTimelinePilotV4}
      durationInFrames={PIXEL_RIDER_V4_DURATION_FRAMES}
      fps={30}
      width={1920}
      height={1080}
    />
    <Composition
      id="ZhangXueTimelinePilotV5"
      component={ZhangXueTimelinePilotV5}
      durationInFrames={PIXEL_DOCUMENTARY_V5_DURATION_FRAMES}
      fps={30}
      width={1920}
      height={1080}
    />
    <Composition
      id="ZhangXueTimelinePilotV6"
      component={ZhangXueTimelinePilotV6}
      durationInFrames={STORY_DOCUMENTARY_V6_DURATION_FRAMES}
      fps={30}
      width={1920}
      height={1080}
    />
    <Composition
      id="ZhangXueStoryPilotV7"
      component={ZhangXueStoryPilotV7}
      durationInFrames={ZHANG_XUE_STORY_V7_DURATION_FRAMES}
      fps={30}
      width={1920}
      height={1080}
    />
    <Composition
      id="ZhangXueStoryPilotV8"
      component={ZhangXueStoryPilotV8}
      durationInFrames={ZHANG_XUE_STORY_V8_DURATION_FRAMES}
      fps={30}
      width={1920}
      height={1080}
    />
    <Composition
      id="ZhangXueStoryPilotV9"
      component={ZhangXueStoryPilotV9}
      durationInFrames={ZHANG_XUE_STORY_V9_DURATION_FRAMES}
      fps={30}
      width={1920}
      height={1080}
    />
    <Composition
      id="ZhangXueStoryMasterV10"
      component={ZhangXueStoryMasterV10}
      durationInFrames={ZHANG_XUE_STORY_V10_DURATION_FRAMES}
      fps={30}
      width={1920}
      height={1080}
    />
  </>
);
