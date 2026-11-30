import ExecutionsList from "@/features/dashboard/components/ExecutionsList";
import { buildMetadata } from "@/lib/page-metadata";

export const metadata = buildMetadata({
  title: "Executions",
  description: "Every reported automation run, with full per-test results for each one.",
  path: "/dashboard/executions",
  // Live data rendered client-side: the server HTML is nearly identical
  // across these views, so Google treats them as duplicates. Only
  // /dashboard is meant to be indexed.
  noIndex: true,
});

export default function Page() {
  return <ExecutionsList />;
}
