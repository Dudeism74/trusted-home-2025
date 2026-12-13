import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { OpenAIAdsTracking } from "./components/openai-ads-tracking";
import "./globals.css";

const OPENAI_ADS_PIXEL_ID = "CJt53jFYSRyQWMHHfozm12";
const ADSENSE_PUBLISHER_ID = "ca-pub-2173466789348999";

// Third-party requests run asynchronously outside Next's hydration queue.
const advertisingSetup = `
(function () {
  var qa = window.__trustedEssentialsQa || new URLSearchParams(window.location.search).get("qa") === "1";
  try {
    if (qa) window.sessionStorage.setItem("the-qa-session-v1", "1");
    qa = qa || window.sessionStorage.getItem("the-qa-session-v1") === "1";
  } catch {}
  if (qa) {
    window.__trustedEssentialsQa = true;
    return;
  }
  if (window.__theAdvertisingInstalled) return;
  window.__theAdvertisingInstalled = true;
  var adsense = document.createElement("script");
  adsense.id = "adsense-bootstrap";
  adsense.async = true;
  adsense.crossOrigin = "anonymous";
  adsense.src = "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_PUBLISHER_ID}";
  document.head.appendChild(adsense);

(function (w, d, s, u) {
  if (w.oaiq) return;
  var q = function () {
    q.q.push(arguments);
  };
  q.q = [];
  w.oaiq = q;
  var js = d.createElement(s);
  js.async = true;
  js.src = u;
  var f = d.getElementsByTagName(s)[0];
  f.parentNode.insertBefore(js, f);
})(window, document, "script", "https://bzrcdn.openai.com/sdk/oaiq.min.js");

window.oaiq("init", {
  pixelId: "${OPENAI_ADS_PIXEL_ID}",
});
})();
`;

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.trustedhomeessentials.com"),
  title: {
    default: "Trusted Home Essentials | Practical Home Troubleshooting",
    template: "%s | Trusted Home Essentials",
  },
  description:
    "Practical home troubleshooting, maintenance guidance, and source-backed product analysis. Diagnose the problem before replacing what may be repairable.",
  other: {
    ...(process.env.VERCEL === "1" ? {} : { "codex-preview": "development" }),
    "msvalidate.01": "7F8CFB4C5FAE0A178EB5924E3B871CF3",
    "google-adsense-account": ADSENSE_PUBLISHER_ID,
  },
  verification: {
    google: "FlYTM9Sap79Z8WW7NmGJ1S3UTSU3h8Z-Km5IcBDWcGw",
  },
  icons: {
    icon: "/favicon.svg?v=2",
    shortcut: "/favicon.svg?v=2",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <script defer src="/the-analytics.js" />
        <script
          data-openai-ads-pixel={OPENAI_ADS_PIXEL_ID}
          dangerouslySetInnerHTML={{ __html: advertisingSetup }}
        />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
        <OpenAIAdsTracking />
      </body>
    </html>
  );
}
