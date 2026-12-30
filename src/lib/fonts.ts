import { Host_Grotesk } from "next/font/google";

/** The display face of the site's own chrome and landing page. */
export const hostGrotesk = Host_Grotesk({
  subsets: ["latin"],
  variable: "--font-host-grotesk",
  display: "swap",
});
