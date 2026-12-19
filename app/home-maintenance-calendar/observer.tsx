"use client";

import { useEffect, useRef } from "react";

declare global {
  interface Window {
    __theObserveCalendar?: (root: HTMLElement) => (() => void) | undefined;
  }
}

// Re-observe after React commits each new selection. A visible recommendation
// can remain in place while its home settings or the other offers change.
export function useCalendarObserver(profile?: string, state?: string, offers?: string) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = ref.current;
    if (!root || !profile || !state || !offers) return;
    let stop: (() => void) | undefined;
    function attach() {
      if (ref.current === root && root) stop = window.__theObserveCalendar?.(root);
    }
    if (window.__theObserveCalendar) attach();
    else window.addEventListener("load", attach, { once: true });
    return () => {
      window.removeEventListener("load", attach);
      stop?.();
    };
  }, [profile, state, offers]);
  return ref;
}
