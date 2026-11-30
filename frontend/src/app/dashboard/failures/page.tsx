import FailuresList from "@/features/dashboard/components/FailuresList";
import { buildMetadata } from "@/lib/page-metadata";

export const metadata = buildMetadata({
  title: "Failures",
  description: "Everything currently failing or flaky across our most recent automation runs.",
  path: "/dashboard/failures",
  // Live data rendered client-side: the server HTML is nearly identical
  // across these views, so Google treats them as duplicates. Only
  // /dashboard is meant to be indexed.
  noIndex: true,
});

export default function Page() {
  return <FailuresList />;
}
