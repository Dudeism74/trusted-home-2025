import { pageMetadata } from "../../lib/page-metadata";
import { GuidePage } from "../../components/guide-page";
import { getProduct } from "../../lib/products";

const product = getProduct("dreame-pm20")!;

export const metadata = pageMetadata({
  path: `/guides/${product.slug}`,
  title: product.metaTitle,
  description: product.metaDescription,
  published: product.publishedDate,
  modified: product.reviewedDate,
  image: { url: product.image, width: 2000, height: 2000, alt: product.alt },
});

export default function DreamePm20Guide() {
  return <GuidePage product={product} />;
}
