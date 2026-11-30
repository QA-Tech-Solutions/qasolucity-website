import AnalyticsContent from "@/features/dashboard/components/AnalyticsContent";
import { buildMetadata } from "@/lib/page-metadata";

export const metadata = buildMetadata({
  title: "Analytics",
  description: "Pass rate trend, run duration, and desktop vs. mobile results from our daily automation runs.",
  path: "/dashboard/analytics",
  // Live data rendered client-side: the server HTML is nearly identical
  // across these views, so Google treats them as duplicates. Only
  // /dashboard is meant to be indexed.
  noIndex: true,
});

export default function Page() {
  return <AnalyticsContent />;
}
