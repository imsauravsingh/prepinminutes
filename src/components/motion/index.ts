/**
 * PrepMotion: the shared animation and interaction engine.
 * PrepFlow decides what happens in a lesson; PrepMotion decides how it moves.
 * Read src/components/motion/README.md before adding animations anywhere.
 */
export { DIST, DUR, EASE, type Dir } from "./tokens";
export { effects, transitions, type EffectName, type Phase, type TransitionName, type TransitionPreset } from "./presets";
export {
  effect,
  enter,
  exit,
  getMotionPolicy,
  morphHeight,
  motion,
  parallel,
  play,
  prefersReduced,
  sequence,
  setMotionPolicy,
  stagger,
  stop,
  swap,
  type Handle,
} from "./engine";
export { MotionProvider, useMotion } from "./MotionProvider";
export { Roll, Swap } from "./Swap";
export { Presence, useEscape } from "./Presence";
export { Reveal } from "./Reveal";
export { Collapse, chevronStyle } from "./Collapse";
export { useFlip } from "./useFlip";
export { ProgressBar } from "./Progress";
export { useStepNav } from "./useStepNav";
