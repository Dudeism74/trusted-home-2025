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

type Props = ComponentProps<typeof AffiliateButton> & { guide: Guide };

// A plain tagged anchor works before hydration, without JavaScript and on any API failure.
export function GuideOffer({ guide, className = "", ...props }: Props) {
  const [item, setItem] = useState<Offer>();
  const [loaded, setLoaded] = useState(false);
  const { amazonAsin } = props;
  useEffect(() => {
    let current = true;
    requestGuide(guide).then(offers => {
      if (current) setItem(offers?.[amazonAsin]);
    });
    return () => { current = false; };
  }, [guide, amazonAsin]);

  const ready = item && loaded;
  return (
    <AffiliateButton
      {...props}
      href={ready ? item.href : props.href}
      className={ready ? className + " " + styles.withPhoto : className}
      media={item && (
        <span className={styles.frame} hidden={!ready}>
          {/* Amazon serves the original image directly, without optimization or a local copy. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={item.image} alt="" data-amazon-photo="true" width={500} height={500}
            fetchPriority="low" decoding="async"
            onLoad={() => setLoaded(true)}
            onError={() => { setLoaded(false); setItem(undefined); }} />
        </span>
      )}
    />
  );
}
