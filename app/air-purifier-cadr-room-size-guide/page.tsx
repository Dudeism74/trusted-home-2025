import { pageMetadata } from "../lib/page-metadata";
import { ResourcePage } from "../components/resource-page";
import { getResource } from "../lib/resources";
import { RoomCalculator } from "./room-calculator";

const resource = getResource("air-purifier-cadr-room-size-guide")!;

export const metadata = pageMetadata({
  path: `/${resource.slug}`,
  title: resource.metaTitle,
  description: resource.metaDescription,
  published: "2026-08-27",
  modified: resource.reviewedDate,
});

export default function AirPurifierCadrPage() {
  return <ResourcePage resource={resource}><RoomCalculator /></ResourcePage>;
}
