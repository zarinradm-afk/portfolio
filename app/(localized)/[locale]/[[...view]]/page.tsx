import { notFound } from "next/navigation";
import { CaseStudy, Portfolio } from "../../../portfolio";
import { portfolioMetadata } from "../../../metadata";

type Params = { locale: string; view?: string[] };

export function generateStaticParams() {
  return [{ view: [] }, { view: ["work", "marzieh-azizi"] }];
}

function route({ locale, view = [] }: Params): { locale: "fa" | "ar"; project: boolean } {
  if (locale !== "fa" && locale !== "ar") notFound();
  const project = view.join("/") === "work/marzieh-azizi";
  if (view.length && !project) notFound();
  return { locale, project };
}

export async function generateMetadata({ params }: { params: Promise<Params> }) {
  const { locale, project } = route(await params);
  return portfolioMetadata(locale, project);
}

export default async function Page({ params }: { params: Promise<Params> }) {
  const { locale, project } = route(await params);
  return project ? <CaseStudy locale={locale} /> : <Portfolio locale={locale} />;
}
