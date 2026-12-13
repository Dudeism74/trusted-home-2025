import type { Metadata } from "next";
import { SITE_NAME, SITE_URL } from "./products";

type PageInfo = {
  path: string;
  title: string;
  description: string;
  absoluteTitle?: string;
  published?: string;
  modified?: string;
  image?: { url: string; width: number; height: number; alt: string };
};

// Use the same canonical page and image for every sharing surface.
export function pageMetadata({
  path, title, description, absoluteTitle, published, modified, image,
}: PageInfo): Metadata {
  const slug = path.split("/").pop() || "home";
  const preview = image ?? {
    url: "/social/" + slug + ".png",
    width: 1200,
    height: 630,
    alt: title + " · " + SITE_NAME,
  };
  const imageUrl = new URL(preview.url, SITE_URL).href;
  const common = {
    title,
    description,
    siteName: SITE_NAME,
    locale: "en_US",
    url: new URL(path, SITE_URL).href,
    images: [{ ...preview, url: imageUrl }],
  };

  return {
    title: absoluteTitle ? { absolute: absoluteTitle } : title,
    description,
    alternates: { canonical: path },
    openGraph: published
      ? { ...common, type: "article", publishedTime: published, modifiedTime: modified ?? published }
      : { ...common, type: "website" },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [{ url: imageUrl, alt: preview.alt }],
    },
  };
}
