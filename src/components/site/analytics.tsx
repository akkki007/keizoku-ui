"use client";

import { Analytics } from "@vercel/analytics/next";

/** Vercel Web Analytics. It sets no cookies, and sends nothing in development.
 *
 *  The docs show sections through frames of /preview pages, so anything loaded
 *  in a frame is left out: it would count one visit many times over. */
export function SiteAnalytics() {
  return <Analytics beforeSend={(event) => (window.self === window.top ? event : null)} />;
}
