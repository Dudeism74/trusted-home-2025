type AffiliateButtonProps = {
  href: string;
  productName: string;
  amazonAsin: string;
  affiliateTag: string;
  campaignId?: string;
  linkId?: string;
  placementId?: string;
  children?: React.ReactNode;
  media?: React.ReactNode;
  inline?: boolean;
  className?: string;
};

export function AffiliateButton({
  href,
  productName,
  amazonAsin,
  affiliateTag,
  campaignId,
  linkId,
  placementId,
  media,
  inline = false,
  children = "Check current Amazon listing",
  className = "",
}: AffiliateButtonProps) {
  return (
    <a
      className={inline ? className : `button button-dark ${className}`.trim()}
      href={href}
      rel="sponsored nofollow noopener"
      target="_blank"
      aria-label={inline ? undefined : `${children} for ${productName}`}
      data-product-name={productName}
      data-amazon-asin={amazonAsin}
      data-affiliate-tag={affiliateTag}
      data-campaign-id={campaignId}
      data-link-id={linkId}
      data-placement-id={placementId}
    >
      {media}
      {children}
    </a>
  );
}
