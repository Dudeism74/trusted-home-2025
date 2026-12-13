import { pageMetadata } from "../lib/page-metadata";
import { ResourcePage } from "../components/resource-page";
import { getResource } from "../lib/resources";
import { DraftSelector } from "./draft-selector";

const resource = getResource("stop-drafts-from-windows-without-replacement")!;

export const metadata = pageMetadata({
  path: `/${resource.slug}`,
  title: resource.metaTitle,
  description: resource.metaDescription,
  published: "2026-08-27",
  modified: resource.reviewedDate,
});

export default function WindowDraftsPage() {
  return <ResourcePage resource={resource}><DraftSelector /></ResourcePage>;
}
