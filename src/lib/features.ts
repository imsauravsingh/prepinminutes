/**
 * Launch switches. NEXT_PUBLIC_* values are fixed at build time, so changing one needs a new build.
 *
 * INTERVIEWS_ENABLED covers everything where the AI interviews the candidate: mock interviews, the Interview tab on
 * topic pages, the cloud voice session and the AI assessment. Off for MVP 1. The code stays; set
 * NEXT_PUBLIC_ENABLE_INTERVIEWS="true" to bring it all back.
 */
export const INTERVIEWS_ENABLED = process.env.NEXT_PUBLIC_ENABLE_INTERVIEWS === "true";
