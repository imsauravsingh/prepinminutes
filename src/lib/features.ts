/**
 * Launch switches. NEXT_PUBLIC_* values are fixed at build time, so changing one needs a new build.
 *
 * INTERVIEWS_ENABLED covers everything where the AI interviews the candidate: mock interviews, the Interview tab on
 * topic pages, the cloud voice session and the AI assessment. Off for MVP 1. The code stays; set
 * NEXT_PUBLIC_ENABLE_INTERVIEWS="true" to bring it all back.
 */
export const INTERVIEWS_ENABLED = process.env.NEXT_PUBLIC_ENABLE_INTERVIEWS === "true";

/**
 * ALL_AREAS_ENABLED: MVP 1 teaches System Design only; every other area shows "coming soon". While it is off, plans and
 * topic lists also leave out System Design topics that have no lesson yet (see src/lib/launch.ts).
 * Set NEXT_PUBLIC_ENABLE_ALL_AREAS="true" to open everything.
 */
export const ALL_AREAS_ENABLED = process.env.NEXT_PUBLIC_ENABLE_ALL_AREAS === "true";

/**
 * RESULTS_ENABLED: the Evaluation and Revision pages. Off for MVP 1 because they still fall back to sample data.
 * Set NEXT_PUBLIC_ENABLE_RESULTS="true" to show them once they read the candidate's own results.
 */
export const RESULTS_ENABLED = process.env.NEXT_PUBLIC_ENABLE_RESULTS === "true";

/** Where "revise" links go: the Revision page, or the candidate's finished topics while that page is off. */
export const REVISE_HREF = RESULTS_ENABLED ? "/revision" : "/preparation-plan/topics?status=done";
