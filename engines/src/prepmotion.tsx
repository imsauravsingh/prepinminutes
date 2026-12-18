import { enginePage } from "./shared/page";
import MotionLab from "@/components/motion/lab/MotionLab";

enginePage({
  id: "prepmotion",
  name: "PrepMotion",
  what: "The shared animation engine: enter, swap, move, collapse, progress. It decides how things move, not what they say.",
  use: ["You build UI that needs smooth, accessible motion."],
  avoid: ["To teach content: it is polish only.", "Wiring it into lessons needs the owner's approval."],
  shape: `import { Reveal, Swap, Roll, Presence, Collapse, useFlip, useStepNav, ProgressBar, motion } from "@/components/motion";`,
  files: ["src/components/motion/", "src/components/motion/README.md", "src/components/motion/lab/MotionLab.tsx"],
  demos: [{ label: "Lab", note: "Every building block on one page.", view: () => <MotionLab /> }],
});
