import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = getSiteUrl();

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/dashboard",
          "/en/dashboard",
          "/editor",
          "/en/editor",
          "/admin",
          "/en/admin",
          "/api/",
          "/auth/",
          "/login",
          "/en/login",
          "/signup",
          "/en/signup",
          "/forgot-password",
          "/en/forgot-password",
          "/reset-password",
          "/en/reset-password",
        ],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
    host: baseUrl,
  };
}
