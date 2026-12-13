import { pageMetadata } from "../lib/page-metadata";
import { ResourcePage } from "../components/resource-page";
import { FanRecord } from "./fan-record";
import { getResource } from "../lib/resources";

const resource = getResource("bathroom-exhaust-fan-repair-or-replace")!;

export const metadata = pageMetadata({
  path: `/${resource.slug}`,
  title: resource.metaTitle,
  description: resource.metaDescription,
  published: "2026-08-27",
  modified: resource.reviewedDate,
});

export default function BathroomFanRepairDecisionPage() {
  return <ResourcePage resource={resource}><FanRecord /></ResourcePage>;
}
