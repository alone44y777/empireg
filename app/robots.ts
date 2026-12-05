import type { MetadataRoute } from "next";

const BASE_URL = "https://nexgen-community.vercel.app";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: [
        "/",
        "/explore",
        "/about",
        "/privacy",
        "/terms",
      ],
      disallow: [
        "/dashboard/",
        "/admin/",
        "/login",
        "/register",
      ],
    },
    sitemap: `${BASE_URL}/sitemap.xml`,
  };
}
