import { notFound } from "next/navigation";
import { Infographic } from "@/components/infographic/Infographic";
import { allInfographics, getInfographic } from "@/content/infographics";

export const dynamicParams = false;

export function generateStaticParams() {
  return allInfographics().map(({ domain, slug }) => ({ domain, slug }));
}

/** Standalone preview of one infographic. Not linked from the app yet; the lesson tab is unchanged. */
export default async function InfographicPage({ params }: { params: Promise<{ domain: string; slug: string }> }) {
  const { domain, slug } = await params;
  const spec = getInfographic(domain, slug);
  if (!spec) notFound();
  return (
    <main style={{ background: "#efe4d6", minHeight: "100vh", padding: "28px 16px 60px" }}>
      <Infographic spec={spec} />
    </main>
  );
}
