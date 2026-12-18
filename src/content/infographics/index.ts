import type { InfographicSpec } from "@/components/infographic/types";
import requirements from "./system-design/requirements-engineering";

/** Infographic specs by domain/slug. Separate from the PrepFlow lesson registry. */
const SPECS: InfographicSpec[] = [requirements];

export function getInfographic(domain: string, slug: string): InfographicSpec | undefined {
  return SPECS.find((s) => s.domain === domain && s.slug === slug);
}

export const allInfographics = () => SPECS.map(({ domain, slug, title }) => ({ domain, slug, title }));
