import { enginePage } from "./shared/page";
import { Infographic } from "@/components/infographic/Infographic";
import spec from "@/content/infographics/system-design/requirements-engineering";
import { HTTP_INFOGRAPHIC } from "@/content/lessons/system-design/http-https-tls";

enginePage({
  id: "infographic",
  name: "Infographic",
  what: "A one-page study poster. It is a separate preview page, not a lesson step.",
  use: ["A quick revision sheet for one topic."],
  avoid: ["Teaching step by step: use a lesson."],
  shape: `InfographicSpec: { domain, slug, title, …blocks }   // src/components/infographic/types.ts`,
  files: ["src/components/infographic/", "src/content/infographics/"],
  demos: [
    { label: "Requirements", note: "The only poster today.", view: () => <Infographic spec={spec} /> },
    { label: "When to use", note: "Two lists and the opt-in “when” block.", view: () => <Infographic spec={HTTP_INFOGRAPHIC} /> },
  ],
});
