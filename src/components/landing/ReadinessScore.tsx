import { PrepSection } from "./journey/PrepSection";
import { RevealOnView } from "./RevealOnView";
import { ReadinessDial } from "./motion/ReadinessDial";
import { RESULTS_ENABLED } from "@/lib/features";

export function ReadinessScore() {
  return (
    <PrepSection
      step={4}
      kicker="The scoreboard"
      title="Know where you stand before the interview"
      intro={
        RESULTS_ENABLED
          ? "No more gut feelings. Your Readiness Score shows exactly how close you are. Drag the ring to see how each skill moves with it."
          : "Your Readiness Score grows with every topic you finish in your plan. Drag the ring to see it move."
      }
    >
      <RevealOnView className="w-full">
        <ReadinessDial />
      </RevealOnView>
    </PrepSection>
  );
}
