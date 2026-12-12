import { PrepSection } from "./journey/PrepSection";
import { PricingPlans } from "./pricing/PricingPlans";
import { ALL_AREAS_ENABLED, INTERVIEWS_ENABLED } from "@/lib/features";

export function Pricing() {
  return (
    <PrepSection
      id="pricing"
      step={5}
      kicker="Pick your plan"
      title="Simple pricing for every stage of your prep"
      intro={
        !ALL_AREAS_ENABLED
          ? "Start free with System Design. Paid plans open as we add more areas."
          : INTERVIEWS_ENABLED
          ? "Start free, then upgrade when you want more voice practice and mock interviews. No hidden fees."
          : "Start free, then upgrade when you want more. No hidden fees."
      }
    >
      <PricingPlans />
    </PrepSection>
  );
}
