import { pageMetadata } from "../lib/page-metadata";
import { ResourcePage } from "../components/resource-page";
import { getResource } from "../lib/resources";

const resource = getResource("bathroom-exhaust-fan-cfm-sizing")!;

export const metadata = pageMetadata({
  path: `/${resource.slug}`,
  title: resource.metaTitle,
  description: resource.metaDescription,
  published: "2026-08-27",
  modified: resource.reviewedDate,
});

export default function BathroomFanSizingPage() {
  return <ResourcePage resource={resource} />;
}
