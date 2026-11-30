import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site.config";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes = [
    "",
    "/marketplace",
    "/auctions",
    "/dealers",
    "/market-overview",
    "/heritage",
    "/about",
    "/contact",
    "/faq",
    "/terms",
    "/privacy",
  ];

  return staticRoutes.map((route) => ({
    url: `${siteConfig.url}${route}`,
    changeFrequency: route === "" || route === "/marketplace" ? "daily" : "weekly",
    priority: route === "" ? 1 : 0.8,
  }));
}
