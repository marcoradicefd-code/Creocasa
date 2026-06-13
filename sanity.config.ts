import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { visionTool } from "@sanity/vision";
import { schemaTypes } from "./sanity/schemaTypes";

export default defineConfig({
  name: "creocasa",
  title: "Creocasa",
  basePath: "/studio",
  // projectId/dataset are public. Env in the Next app (NEXT_PUBLIC_*); hardcoded
  // fallback so the standalone Studio (Vite, which doesn't expose NEXT_PUBLIC_) also works.
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || "n6mgjsam",
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || "production",
  plugins: [structureTool(), visionTool()],
  schema: { types: schemaTypes },
});
