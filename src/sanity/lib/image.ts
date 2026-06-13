import createImageUrlBuilder from "@sanity/image-url";
import { projectId, dataset } from "./client";

// The queries already return ready-to-use URLs (images[].asset->url), so components
// work unchanged. Use this only when you want cropped/optimised URLs from the focal point.
const builder = createImageUrlBuilder({ projectId: projectId || "placeholder", dataset });
export const urlFor = (source: Parameters<typeof builder.image>[0]) => builder.image(source);
