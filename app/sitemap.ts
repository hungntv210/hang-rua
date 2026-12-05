import type { MetadataRoute } from "next";

import {
  BRACKET_COMPETITIONS,
  COMPETITIONS,
  STANDINGS_COMPETITIONS,
} from "@/lib/config";

const baseUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "https://hang-rua.vercel.app");

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "/",
    "/football",
    ...COMPETITIONS.map((c) => `/football/league/${c.slug}`),
    "/football/standings",
    ...STANDINGS_COMPETITIONS.map((c) => `/football/standings/${c.slug}`),
    "/football/bracket",
    ...BRACKET_COMPETITIONS.map((c) => `/football/bracket/${c.slug}`),
    "/save-reader",
    "/save-reader/fc26",
    "/save-reader/fc27",
  ];

  return paths.map((path) => ({
    url: `${baseUrl}${path}`,
  }));
}
