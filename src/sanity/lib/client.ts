import { createClient } from "next-sanity";

export const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
export const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || "production";
export const apiVersion = process.env.NEXT_PUBLIC_SANITY_API_VERSION || "2026-02-01";

/** Obvious placeholders from .env.local.example must not count as "configured". */
const PLACEHOLDER_IDS = new Set(["", "il-tuo-project-id", "your-project-id"]);

/** true only when Sanity is really configured; otherwise the site uses the local JSON. */
export const hasSanity = Boolean(projectId) && !PLACEHOLDER_IDS.has(projectId as string);

export const client = createClient({
  projectId: projectId || "placeholder",
  dataset,
  apiVersion,
  useCdn: true, // fast; use useCdn:false where build-time freshness is needed
});
