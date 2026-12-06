import type { MetadataRoute } from "next";
import { DOCS } from "@/lib/help-data";

const BASE = "https://support-chatbot-blond.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${BASE}/`, priority: 1 },
    { url: `${BASE}/help`, priority: 0.8 },
    ...DOCS.map((d) => ({ url: `${BASE}/help/${d.slug}`, priority: 0.6 })),
  ];
}
