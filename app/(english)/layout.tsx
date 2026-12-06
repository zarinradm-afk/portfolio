import type { ReactNode } from "react";
import { SiteDocument } from "../document";

import { portfolioMetadata } from "../metadata";

export const metadata = portfolioMetadata("en");

export default function Layout({ children }: { children: ReactNode }) {
  return <SiteDocument locale="en">{children}</SiteDocument>;
}
