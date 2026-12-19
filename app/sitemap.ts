import type { MetadataRoute } from "next";
import { products, REVIEWED_DATE, SITE_URL } from "./lib/products";
import { RESOURCE_REVIEWED_DATE, resources } from "./lib/resources";
import { homeSystemsInspectionResource } from "./lib/home-systems-inspection-resource";
import { ovenIgniterResource } from "./lib/oven-igniter-resource";
import {
  CORDLESS_TOOLS_UPDATED_DATE,
  CORDLESS_TOOLS_SLUG,
} from "./lib/cordless-tools-guide";
import {
  HOME_MAINTENANCE_UPDATED_DATE,
  HOME_MAINTENANCE_SLUG,
} from "./lib/home-maintenance-checklist";

const OVEN_IGNITER_SLUG = "whirlpool-oven-igniter-glows-but-wont-heat";
const CORDLESS_TOOLS_UPDATED_AT = new Date(
  CORDLESS_TOOLS_UPDATED_DATE + "T12:00:00Z",
);
const HOME_MAINTENANCE_UPDATED_AT = new Date(
  HOME_MAINTENANCE_UPDATED_DATE + "T12:00:00Z",
);
const DIAGNOSTIC_METHOD_PUBLISHED_AT = new Date("2026-09-18T12:00:00Z");
const FLOOR_GUIDES_UPDATED_AT = new Date("2026-12-12T12:00:00Z");
const CALENDAR_RELEASED_AT = new Date("2026-12-19T12:00:00Z");
const curatedResources = [
  ...resources,
  homeSystemsInspectionResource,
  ovenIgniterResource,
];
const indexableProducts = products.filter((product) => product.slug === "dreame-pm20");

export default function sitemap(): MetadataRoute.Sitemap {
  const productLastModified = new Date(`${REVIEWED_DATE}T12:00:00Z`);
  const resourceLastModified = new Date(`${RESOURCE_REVIEWED_DATE}T12:00:00Z`);
  const staticPages = [
    {
      path: "/guides/best-vacuum-for-long-hair",
      priority: 0.8,
      changeFrequency: "monthly" as const,
      lastModified: FLOOR_GUIDES_UPDATED_AT,
    },
    {
      path: "/guides/hard-floor-mops",
      priority: 0.8,
      changeFrequency: "monthly" as const,
      lastModified: new Date("2026-12-16T12:00:00Z"),
    },
    {
      path: "/guides/sleep-earbuds-snoring",
      priority: 0.7,
      changeFrequency: "monthly" as const,
      lastModified: FLOOR_GUIDES_UPDATED_AT,
    },
    {
      path: "/guides/outdoor-security-cameras-without-subscription",
      priority: 0.85,
      changeFrequency: "monthly" as const,
      lastModified: new Date("2026-12-15T12:00:00Z"),
    },
    {
      path: "",
      priority: 1,
      changeFrequency: "weekly" as const,
      lastModified: CALENDAR_RELEASED_AT,
    },
    {
      path: "/troubleshooting",
      priority: 0.95,
      changeFrequency: "weekly" as const,
      lastModified: new Date("2026-09-19T12:00:00Z"),
    },
    {
      path: "/guides",
      priority: 0.75,
      changeFrequency: "weekly" as const,
      lastModified: FLOOR_GUIDES_UPDATED_AT,
    },
    {
      path: "/" + CORDLESS_TOOLS_SLUG,
      priority: 0.95,
      changeFrequency: "monthly" as const,
      lastModified: CORDLESS_TOOLS_UPDATED_AT,
    },
    {
      path: "/" + HOME_MAINTENANCE_SLUG,
      priority: 0.95,
      changeFrequency: "monthly" as const,
      lastModified: HOME_MAINTENANCE_UPDATED_AT,
    },
    {
      path: "/home-maintenance-calendar",
      priority: 0.95,
      changeFrequency: "monthly" as const,
      lastModified: CALENDAR_RELEASED_AT,
    },
    {
      path: "/diagnostic-method",
      priority: 0.95,
      changeFrequency: "monthly" as const,
      lastModified: DIAGNOSTIC_METHOD_PUBLISHED_AT,
    },
    {
      path: "/about",
      priority: 0.7,
      changeFrequency: "monthly" as const,
      lastModified: resourceLastModified,
    },
    {
      path: "/contact",
      priority: 0.4,
      changeFrequency: "monthly" as const,
      lastModified: new Date("2026-09-08T12:00:00Z"),
    },
    {
      path: "/editorial-policy",
      priority: 0.7,
      changeFrequency: "monthly" as const,
      lastModified: resourceLastModified,
    },
    {
      path: "/affiliate-disclosure",
      priority: 0.4,
      changeFrequency: "yearly" as const,
      lastModified: productLastModified,
    },
    {
      path: "/privacy",
      priority: 0.4,
      changeFrequency: "yearly" as const,
      lastModified: CALENDAR_RELEASED_AT,
    },
  ];

  return [
    ...staticPages.map((page) => ({
      url: `${SITE_URL}${page.path}`,
      lastModified: page.lastModified,
      changeFrequency: page.changeFrequency,
      priority: page.priority,
    })),
    ...curatedResources.map((resource) => ({
      url: `${SITE_URL}/${resource.slug}`,
      lastModified: new Date(
        `${resource.reviewedDate ?? RESOURCE_REVIEWED_DATE}T12:00:00Z`,
      ),
      changeFrequency: "monthly" as const,
      priority: resource.slug === OVEN_IGNITER_SLUG ? 0.95 : 0.9,
    })),
    ...indexableProducts.map((product) => ({
      url: `${SITE_URL}/guides/${product.slug}`,
      lastModified: new Date(
        `${product.reviewedDate ?? REVIEWED_DATE}T12:00:00Z`,
      ),
      changeFrequency: "monthly" as const,
      priority: product.slug === "dreame-pm20" ? 0.85 : 0.65,
    })),
  ];
}
