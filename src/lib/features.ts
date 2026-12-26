/**
 * Launch switches. NEXT_PUBLIC_* values are fixed at build time, so changing one needs a new build.
 *
 * SHOW_ALL turns on every switch below, to see the whole product while developing: `npm run dev:full` here and in the
 * backend (which also turns on AI, see its src/server/config/features.ts). Production builds ignore it.
 */
const SHOW_ALL = process.env.NODE_ENV !== "production" && process.env.NEXT_PUBLIC_SHOW_ALL_FEATURES === "true";

/**
 * INTERVIEWS_ENABLED covers everything where the AI interviews the candidate: mock interviews, the Interview tab on
 * topic pages, the cloud voice session and the AI assessment. Off for MVP 1. The code stays; set
 * NEXT_PUBLIC_ENABLE_INTERVIEWS="true" to bring it all back.
 */
export const INTERVIEWS_ENABLED = SHOW_ALL || process.env.NEXT_PUBLIC_ENABLE_INTERVIEWS === "true";

/**
 * ALL_AREAS_ENABLED: opens all curriculum areas and turns ON experience-based ranking and
 * time-budgeted Must do / If time allows / Skip for now bucketing (see src/lib/prepPlan.ts).
 * Enabled on this branch unless explicitly set to NEXT_PUBLIC_ENABLE_ALL_AREAS="false".
 */
export const ALL_AREAS_ENABLED = SHOW_ALL || process.env.NEXT_PUBLIC_ENABLE_ALL_AREAS !== "false";

/**
 * RESULTS_ENABLED: the Evaluation and Revision pages. Off for MVP 1 because they still fall back to sample data.
 * Set NEXT_PUBLIC_ENABLE_RESULTS="true" to show them once they read the candidate's own results.
 */
export const RESULTS_ENABLED = SHOW_ALL || process.env.NEXT_PUBLIC_ENABLE_RESULTS === "true";

/**
 * AREA_BUCKETS_ENABLED: which page opens for an area (/prepare/<area>). Off for MVP 1: the learning path
 * (AreaPathWorkspace). On: the time-budgeted page with Must do / If time allows / Skip for now (AreaDetailWorkspace).
 * Set NEXT_PUBLIC_ENABLE_AREA_BUCKETS="true" to bring it back.
 */
export const AREA_BUCKETS_ENABLED = SHOW_ALL || process.env.NEXT_PUBLIC_ENABLE_AREA_BUCKETS !== "false";

/**
 * SETUP_REQUIRED: the first-time "Set up your interview preparation plan" form. Enabled on this branch
 * (default on unless explicitly set to NEXT_PUBLIC_ENABLE_SETUP="false").
 */
export const SETUP_REQUIRED = SHOW_ALL || process.env.NEXT_PUBLIC_ENABLE_SETUP !== "false";
/**
 * PLAN_ENABLED: the My Plan page (/preparation-plan). Enabled on this branch
 * (default on unless explicitly set to NEXT_PUBLIC_ENABLE_PLAN="false").
 */
export const PLAN_ENABLED = SHOW_ALL || process.env.NEXT_PUBLIC_ENABLE_PLAN !== "false";

/**
 * USE_BACKEND_MILESTONES: when true, My Plan renders the backend `weeklyMilestones` generated
 * from the candidate's profile, stack, target companies, resume, and JD. Set to "false" to fall
 * back to the static frontend week scheduler in `usePlanOverview.ts`.
 */
export const USE_BACKEND_MILESTONES = SHOW_ALL || process.env.NEXT_PUBLIC_USE_BACKEND_MILESTONES !== "false";

/** PRICING_ENABLED: the Pricing menu item and the Pricing section on the landing page. Off for now; set NEXT_PUBLIC_ENABLE_PRICING="true" to bring them back. */
export const PRICING_ENABLED = SHOW_ALL || process.env.NEXT_PUBLIC_ENABLE_PRICING === "true";

/** Where sign-in and sign-up send a candidate. */
export const AFTER_AUTH_URL = SETUP_REQUIRED ? "/dashboard?setup=true" : "/dashboard";

/** Where "revise" links go: the Revision page, or the candidate's finished topics while that page is off. */
export const REVISE_HREF = RESULTS_ENABLED ? "/revision" : "/preparation-plan/topics?status=done";
