import type { Metadata } from "next";

import { PublicPage } from "@/components/public/PublicPage";
import { PAGES } from "@/lib/i18n/pages";
import { canonicalMetadata } from "@/lib/seo/site";

const content = PAGES.uz.terms;

export const metadata: Metadata = {
  ...canonicalMetadata("/terms-of-service"),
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
  return <PublicPage page="terms" />;
}
