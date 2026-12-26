/**
 * Coding languages and role-relevant technologies for setup, and how the chosen
 * technologies focus the plan.
 *
 * Each technology may map to curriculum categories (by name). Technologies in an
 * "exclusive" group compete for the same slot (a backend candidate uses one or two
 * stacks, not all five), so once a candidate picks any of them, the group's other
 * categories drop out of Must do. Technologies without a category yet are still
 * saved, so we learn what to add next.
 */

export const CODING_LANGUAGES = ["Java", "Python", "JavaScript / TS", "Go", "C++", "PHP", "C#"];

export type TechGroup = {
  key: string;
  title: string;
  /** Picking any tech here de-prioritises the group's other categories. */
  exclusive: boolean;
  /** Whether the user must pick at least one chip in this group (e.g. Frontend framework for Frontend role). */
  required?: boolean;
  techs: { name: string; categories?: RegExp }[];
};

export const TECH_GROUPS: Record<string, TechGroup> = {
  frontend: {
    key: "frontend",
    title: "Frontend",
    exclusive: true,
    techs: [
      { name: "React", categories: /^React\.js/i },
      { name: "Next.js", categories: /^Next\.js/i },
      { name: "Angular", categories: /Angular/i },
      { name: "Vue / Nuxt", categories: /Vue/i },
    ],
  },
  backend: {
    key: "backend",
    title: "Backend",
    exclusive: true,
    techs: [
      { name: "Spring Boot", categories: /Java & JVM/i },
      { name: "Node.js / Express", categories: /Node\.js/i },
      { name: "Django / FastAPI", categories: /Python Ecosystem/i },
      { name: "Go", categories: /Go \(Golang\)/i },
      { name: "Gin / Fiber", categories: /Go \(Golang\)/i },
      { name: "Laravel (PHP)", categories: /PHP/i },
      { name: ".NET" },
    ],
  },
  mobile: {
    key: "mobile",
    title: "Mobile",
    exclusive: true,
    techs: [
      { name: "Android (Kotlin)", categories: /^Android/i },
      { name: "iOS (Swift)", categories: /^iOS/i },
      { name: "Flutter", categories: /Flutter/i },
      { name: "React Native", categories: /React Native/i },
    ],
  },
  data: {
    key: "data",
    title: "Data",
    exclusive: false,
    techs: [
      { name: "Spark" },
      { name: "Kafka" },
      { name: "Flink" },
      { name: "Airflow / dbt" },
      { name: "Snowflake / BigQuery" },
      { name: "Power BI / Tableau" },
    ],
  },
  devops: {
    key: "devops",
    title: "Cloud & DevOps",
    exclusive: false,
    techs: [
      { name: "AWS" },
      { name: "GCP" },
      { name: "Azure" },
      { name: "Kubernetes" },
      { name: "Docker" },
      { name: "Terraform" },
    ],
  },
  aiml: {
    key: "aiml",
    title: "AI / GenAI",
    exclusive: false,
    techs: [
      { name: "PyTorch" },
      { name: "LangChain" },
      { name: "Hugging Face" },
      { name: "RAG / Vector DBs" },
      { name: "LLM Serving (vLLM)" },
    ],
  },
};

/** Optional backend framework chip(s) matching the candidate's single chosen coding language. */
const BACKEND_FRAMEWORKS_BY_LANGUAGE: Record<string, { name: string; categories?: RegExp }[]> = {
  java: [{ name: "Spring Boot", categories: /Java & JVM/i }],
  python: [{ name: "Django / FastAPI", categories: /Python Ecosystem/i }],
  "javascript / ts": [{ name: "Node.js / Express", categories: /Node\.js/i }],
  javascript: [{ name: "Node.js / Express", categories: /Node\.js/i }],
  typescript: [{ name: "Node.js / Express", categories: /Node\.js/i }],
  nodejs: [{ name: "Node.js / Express", categories: /Node\.js/i }],
  go: [{ name: "Gin / Fiber", categories: /Go \(Golang\)/i }],
  php: [{ name: "Laravel (PHP)", categories: /PHP/i }],
  "c#": [{ name: ".NET" }],
  csharp: [{ name: ".NET" }],
};

/** Returns true when `name` is one of the backend framework chips (used to drop stale chips on language switch). */
export function isBackendFrameworkChip(name: string): boolean {
  const n = name.toLowerCase();
  return (
    n === "node.js" ||
    Object.values(BACKEND_FRAMEWORKS_BY_LANGUAGE)
      .flat()
      .some((t) => t.name.toLowerCase() === n)
  );
}

/** Allowed backend framework chip names for the currently selected coding language. */
export function backendFrameworksForLanguage(codingLanguage?: string | null): { name: string; categories?: RegExp }[] {
  const key = (codingLanguage ?? "").trim().toLowerCase();
  return BACKEND_FRAMEWORKS_BY_LANGUAGE[key] ?? [];
}

/**
 * Which technology groups to show for a role (aligned with the 23 DB curriculum domains).
 * Avoids duplicating `Preferred coding language`: SDE / Backend / Fullstack only see the
 * optional framework matching their chosen language instead of 6 competing backend ecosystems.
 */
export function techGroupsForRole(role: string, codingLanguage?: string | null): TechGroup[] {
  const r = role.toLowerCase();
  const groups: TechGroup[] = [];
  if (/engineering manager/.test(r)) return [];

  const filteredBackend = (): TechGroup | null => {
    const fw = backendFrameworksForLanguage(codingLanguage);
    if (!fw.length) return null;
    return {
      key: "backend",
      title: "Backend framework",
      exclusive: true,
      techs: fw,
    };
  };

  if (/fullstack|full stack/.test(r)) {
    groups.push({ ...TECH_GROUPS.frontend, required: false });
    const bk = filteredBackend();
    if (bk) groups.push(bk);
    return groups;
  }
  if (/frontend|front end|\bui\b/.test(r)) {
    return [{ ...TECH_GROUPS.frontend, required: true }];
  }
  if (/mobile|ios|android/.test(r)) return [TECH_GROUPS.mobile];
  if (/data engineer|big data|etl/.test(r)) return [TECH_GROUPS.data];
  if (/devops|sre|cloud|platform|infrastructure/.test(r)) return [TECH_GROUPS.devops];
  if (/genai|machine learning|\bml\b|\bai\b/.test(r)) return [TECH_GROUPS.aiml];
  if (/backend|back end|sde|software engineer|architect/.test(r)) {
    const bk = filteredBackend();
    return bk ? [bk] : [];
  }
  return [];
}

/** Sensible default coding language for a role (the candidate can change it). */
export function defaultCodingLanguage(role: string, technologies: string[] = []): string {
  const r = role.toLowerCase();
  const t = technologies.join(" ").toLowerCase();
  if (/spring|java/.test(t)) return "Java";
  if (/node|react|next|angular|vue/.test(t) || /frontend|fullstack/.test(r)) return "JavaScript / TS";
  if (/\bgo\b/.test(t)) return "Go";
  if (/data|machine learning|\bml\b|\bai\b|scientist|analyst/.test(r)) return "Python";
  return "Java";
}

/** Curriculum categories for the technologies the candidate picked (ranked first at equal priority). */
export function chosenStackCategory(technologies: string[]): (categoryName: string) => boolean {
  const chosen = new Set(technologies.map((t) => t.toLowerCase()));
  const keep = Object.values(TECH_GROUPS)
    .flatMap((g) => g.techs)
    .filter((t) => t.categories && chosen.has(t.name.toLowerCase()))
    .map((t) => t.categories!);
  return (name: string) => keep.some((re) => re.test(name));
}

/**
 * Curriculum categories to push out of Must do, given the technologies a candidate chose:
 * in each exclusive group where they picked something, every category of a tech they didn't pick.
 */
export function deprioritisedCategory(technologies: string[]): (categoryName: string) => boolean {
  const chosen = new Set(technologies.map((t) => t.toLowerCase()));
  const drop: RegExp[] = [];
  for (const g of Object.values(TECH_GROUPS)) {
    if (!g.exclusive) continue;
    const picked = g.techs.filter((t) => chosen.has(t.name.toLowerCase()));
    if (!picked.length) continue;
    // A pick with categories keeps them; picks without any (e.g. .NET) keep nothing extra.
    const keep = picked.map((t) => t.categories).filter((x): x is RegExp => Boolean(x));
    for (const t of g.techs) {
      if (t.categories && !keep.some((k) => k.source === t.categories!.source)) drop.push(t.categories);
    }
  }
  return (name: string) => drop.some((re) => re.test(name));
}

/**
 * Language & framework domains derived from the candidate's setup.
 * Enforces STRICT single-language selection from `codingLanguage` so a candidate never gets
 * bloated with multiple competing language domains (e.g., java + nodejs + go).
 */
const PRIMARY_LANGUAGE_DOMAIN: Record<string, string> = {
  java: "java",
  python: "python",
  go: "go",
  php: "php",
  "c#": "csharp",
  csharp: "csharp",
  "javascript / ts": "javascript",
  javascript: "javascript",
  typescript: "typescript",
  nodejs: "nodejs",
};

const FRAMEWORK_DOMAINS: { slug: string; technologies: string[] }[] = [
  { slug: "react", technologies: ["react", "next.js"] },
  { slug: "nextjs", technologies: ["next.js"] },
  { slug: "angular", technologies: ["angular"] },
  { slug: "vue", technologies: ["vue / nuxt"] },
];

/** Single primary language domain + any explicitly chosen frontend framework domain(s). */
export function chosenLanguageDomains(profile: Record<string, unknown> | null | undefined): string[] {
  const coding = String(profile?.codingLanguage ?? "").trim().toLowerCase();
  const techs = new Set(Array.isArray(profile?.languages) ? profile.languages.map((t) => String(t).toLowerCase()) : []);
  const out: string[] = [];

  const primary = PRIMARY_LANGUAGE_DOMAIN[coding];
  if (primary) {
    // If JS/TS candidate explicitly picked Node.js / Express, focus nodejs; otherwise javascript.
    if (primary === "javascript" && (techs.has("node.js / express") || techs.has("node.js"))) {
      out.push("nodejs");
    } else {
      out.push(primary);
    }
  }

  for (const fw of FRAMEWORK_DOMAINS) {
    if (fw.technologies.some((t) => techs.has(t)) && !out.includes(fw.slug)) {
      out.push(fw.slug);
    }
  }
  return out;
}

/** Adds the chosen language domains to a candidate's areas, right after Backend (or at the end). */
export function withLanguageDomains(slugs: string[], profile: Record<string, unknown> | null | undefined): string[] {
  const add = chosenLanguageDomains(profile).filter((s) => !slugs.includes(s));
  if (!add.length) return slugs;
  const at = slugs.indexOf("backend-engineering");
  return at === -1 ? [...slugs, ...add] : [...slugs.slice(0, at + 1), ...add, ...slugs.slice(at + 1)];
}
