import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { SiteDocument } from "../../document";

export function generateStaticParams() {
  return [{ locale: "fa" }, { locale: "ar" }];
}

export default async function Layout({ children, params }: { children: ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (locale !== "fa" && locale !== "ar") notFound();
  return <SiteDocument locale={locale}>{children}</SiteDocument>;
}
