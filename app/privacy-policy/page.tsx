import type { Metadata } from "next";

import { PublicPage } from "@/components/public/PublicPage";
import { PAGES } from "@/lib/i18n/pages";
import { canonicalMetadata } from "@/lib/seo/site";

const content = PAGES.uz.privacy;

export const metadata: Metadata = {
  ...canonicalMetadata("/privacy-policy"),
  title: `${content.title} | Solider`,
  description: content.description,
  openGraph: {
    title: `${content.title} | Solider`,
    description: content.description,
    type: "website",
  },
};

export const dynamic = "force-static";

export default function Page() {
  return <PublicPage page="privacy" />;
}
