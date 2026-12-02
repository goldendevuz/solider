"use client";

import Link from "next/link";
import { ExternalLink } from "lucide-react";

import { SoliderMark } from "@/components/icons/solider-mark";
import { LanguageSwitcher } from "@/app/components/LanguageSwitcher";
import { useI18n } from "@/app/contexts/I18nContext";
import { GITHUB_URL, ISSUES_URL } from "@/lib/seo/site";

const linkClassName =
  "inline-flex items-center gap-1.5 rounded-sm text-sm text-muted-foreground hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none";

export function PublicSiteFooter() {
  const { t } = useI18n();
  const year = new Date().getFullYear();

  const columns = [
    {
      title: t("footer.project"),
      links: [
        { href: "/product", label: t("footer.about") },
        { href: GITHUB_URL, label: t("footer.source"), external: true },
        { href: ISSUES_URL, label: t("footer.issues"), external: true },
      ],
    },
    {
      title: t("footer.legal"),
      links: [
        { href: "/trust", label: t("footer.trust") },
        { href: "/privacy-policy", label: t("footer.privacy") },
        { href: "/terms-of-service", label: t("footer.terms") },
      ],
    },
  ];

  return (
    <footer className="border-t border-border/80">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 md:grid-cols-[1.6fr_1fr_1fr]">
          <div className="space-y-4">
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-md focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
              aria-label="Solider"
            >
              <SoliderMark scale={0.18} />
              <span className="text-lg font-semibold text-foreground">
                Solider
              </span>
            </Link>
            <p className="max-w-xs text-sm text-muted-foreground">
              {t("footer.rights")}
            </p>
            <LanguageSwitcher />
          </div>
          {columns.map((column) => (
            <nav key={column.title} aria-label={column.title}>
              <h2 className="text-sm font-medium text-foreground">
                {column.title}
              </h2>
              <ul className="mt-4 space-y-3">
                {column.links.map((link) => (
                  <li key={link.href}>
                    {"external" in link && link.external ? (
                      <a
                        href={link.href}
                        target="_blank"
                        rel="noreferrer"
                        className={linkClassName}
                      >
                        {link.label}
                        <ExternalLink className="size-3.5" aria-hidden="true" />
                      </a>
                    ) : (
                      <Link href={link.href} className={linkClassName}>
                        {link.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <p className="mt-12 border-t border-border/80 pt-6 text-xs text-muted-foreground">
          &copy; {year} Solider
        </p>
      </div>
    </footer>
  );
}
