"use client";

import { useEffect, useState, type ComponentProps } from "react";
import type { Guide, Offer, Offers } from "../lib/guide-products";
import { AffiliateButton } from "./affiliate-button";
import styles from "./guide-offer.module.css";

// Only share in-flight requests. No local or session storage of Amazon content.
const requests = new Map<Guide, Promise<Offers>>();
function requestGuide(guide: Guide) {
  const pending = requests.get(guide);
  if (pending) return pending;
  const job: Promise<Offers> = fetch("/api/guide-products/" + guide, {
    cache: "no-store",
    signal: AbortSignal.timeout(12_000),
  }).then(response => response.ok ? response.json() : {})
    .catch(() => ({}))
    .finally(() => requests.delete(guide));
  requests.set(guide, job);
  return job;
}

type Props = ComponentProps<typeof AffiliateButton> & { guide: Guide; showPhoto?: boolean };

// A plain tagged anchor works before hydration, without JavaScript and on any API failure.
export function GuideOffer(props: Props) {
  // Navigating to another guide can reuse the component at this position.
  return <OfferLink key={props.guide + ":" + props.amazonAsin + ":" + props.affiliateTag} {...props} />;
}

function OfferLink({ guide, showPhoto = true, className = "", ...props }: Props) {
  const [item, setItem] = useState<Offer>();
  const [loaded, setLoaded] = useState(false);
  const { amazonAsin, affiliateTag } = props;
  useEffect(() => {
    let current = true;
    requestGuide(guide).then(offers => {
      if (!current) return;
      const offer = offers?.[amazonAsin];
      if (offer && new URL(offer.href).searchParams.get("tag") === affiliateTag) {
        setItem(offer);
      }
    }).catch(() => {
      // Keep the server-rendered link on an incomplete response.
    });
    return () => { current = false; };
  }, [guide, amazonAsin, affiliateTag]);

  // Campaign links carry Amazon-issued attribution fields absent from GetItems.
  // Use the API photo with the original campaign URL. Never splice or retag either URL.
  const ready = item && (!showPhoto || loaded);
  // Calendar readers can use Amazon's verified URL as soon as it arrives,
  // even on slow connections or when a browser blocks Amazon's image host.
  const href = item && (guide === "calendar" || ready) && !props.campaignId ? item.href : props.href;
  return (
    <AffiliateButton
      {...props}
      href={href}
      className={showPhoto && ready ? className + " " + styles.withPhoto : className}
      media={showPhoto && item?.image && (
        <span className={styles.frame} hidden={!ready}>
          {/* Amazon serves the original image directly, without optimization or a local copy. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={item.image} alt="" data-amazon-photo="true" width={500} height={500}
            fetchPriority="low" decoding="async"
            onLoad={() => setLoaded(true)}
            onError={() => {
              setLoaded(false);
              if (guide !== "calendar") setItem(undefined);
            }} />
        </span>
      )}
    />
  );
}
