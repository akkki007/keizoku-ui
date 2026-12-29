import type { Metadata } from "next";
import { Host_Grotesk } from "next/font/google";
import { CommandMenuProvider } from "@/components/docs/command-menu";
import { collectNavigation, getDocsPageMap } from "@/components/docs/navigation";
import { Deeper } from "@/components/landing/deeper";
import { Features } from "@/components/landing/features";
import { Hero } from "@/components/landing/hero";
import { LandingFooter } from "@/components/landing/landing-footer";
import { LandingNav } from "@/components/landing/landing-nav";
import { Showcase } from "@/components/landing/showcase";
import { Stack } from "@/components/landing/stack";
import { Strings } from "@/components/landing/strings";
import { absoluteUrl, site } from "@/lib/site";
import "./landing.css";

const hostGrotesk = Host_Grotesk({
  subsets: ["latin"],
  variable: "--font-host-grotesk",
  display: "swap",
});

export const metadata: Metadata = {
  // The root layout's template would append the site name twice here, so the
  // home page states its own title outright.
  title: { absolute: `${site.name} — ${site.tagline}` },
  alternates: { canonical: "/" },
};

/* Structured data. Two things a crawler cannot infer from the markup: that
   this is a free developer library rather than a product page, and who
   publishes it. */
const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": absoluteUrl("/#website"),
      url: site.url,
      name: site.name,
      description: site.description,
      inLanguage: "en",
      publisher: { "@id": absoluteUrl("/#author") },
    },
    {
      "@type": "Person",
      "@id": absoluteUrl("/#author"),
      name: site.author,
      url: site.repository,
    },
    {
      "@type": "SoftwareApplication",
      name: site.name,
      applicationCategory: "DeveloperApplication",
      operatingSystem: "Any",
      description: site.description,
      url: site.url,
      codeRepository: site.repository,
      license: "https://opensource.org/licenses/MIT",
      author: { "@id": absoluteUrl("/#author") },
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    },
  ],
};

export default async function Home() {
  const navigation = collectNavigation(await getDocsPageMap());

  return (
    <div className={hostGrotesk.variable}>
      <script
        type="application/ld+json"
        // Serialised from a literal defined above, never from user input.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <CommandMenuProvider navigation={navigation}>
        <LandingNav />
        <main>
          <Hero />
          <Stack />
          <Strings />
          <Features />
          <Showcase />
          <Deeper />
        </main>
        <LandingFooter />
      </CommandMenuProvider>
    </div>
  );
}
