import { CaseStudy } from "../../../portfolio";

import { portfolioMetadata } from "../../../metadata";

export const metadata = portfolioMetadata("en", true);

export default function Page() {
  return <CaseStudy locale="en" />;
}
