import { createClient } from "next-sanity";

export const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
export const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || "production";
export const apiVersion = process.env.NEXT_PUBLIC_SANITY_API_VERSION || "2026-02-01";

// Server-only read token. NEVER prefix with NEXT_PUBLIC_ — Next.js strips non-public
// env from the browser bundle, and this module is only imported server-side (lib/data.ts).
// This project requires a token to read DOCUMENTS via the API even on a public dataset
// (image assets stay public on the CDN). Create a "Viewer" token in sanity.io/manage.
const readToken = process.env.SANITY_API_READ_TOKEN;

const PLACEHOLDER_IDS = new Set(["", "il-tuo-project-id", "your-project-id"]);

/** true only when Sanity is configured AND a read token is present; otherwise the
 * site uses the local JSON, so it never sits empty during setup. */
export const hasSanity =
  Boolean(projectId) &&
  !PLACEHOLDER_IDS.has(projectId as string) &&
  Boolean(readToken);

export const client = createClient({
  projectId: projectId || "placeholder",
  dataset,
  apiVersion,
  // Public reads go through the Sanity CDN (fast, cheap on the free tier). Freshness is
  // driven by Next's tag-based cache: queries are tagged ('property'/'testimonial') and a
  // Sanity webhook hits /api/revalidate -> revalidateTag on edit (3600s time fallback).
  useCdn: true,
  token: readToken,
  perspective: "published",
});
