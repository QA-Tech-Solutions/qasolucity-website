import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MDXRemote } from "next-mdx-remote/rsc";
import remarkGfm from "remark-gfm";
import rehypeSlug from "rehype-slug";

import JobDetailContent from "@/features/careers/components/JobDetailContent";
import { mdxComponents } from "@/components/mdx/MDXComponents";
import { getJobBySlug, getJobSlugs, getRelatedJobs, isJobOpen } from "@/lib/careers";
import { SITE_URL } from "@/lib/site-config";
import { buildMetadata } from "@/lib/page-metadata";
import { buildBreadcrumbJsonLd } from "@/components/seo/Breadcrumbs";

interface JobPageProps {
  params: Promise<{ slug: string }>;
}

const EMPLOYMENT_TYPE_SCHEMA: Record<string, string> = {
  "Full-time": "FULL_TIME",
  "Part-time": "PART_TIME",
  Contract: "CONTRACTOR",
  Internship: "INTERN",
};

// Same reasoning as app/careers/(list)/page.tsx - open/closed here partly depends
// on today's date vs. each posting's deadline, so this route must actually
// re-check on every visit rather than freeze that check at build time.
// generateStaticParams below still lets Next.js know every valid slug
// up front; this just stops it from caching each one's rendered HTML.
export const dynamic = "force-dynamic";

export async function generateStaticParams() {
  return getJobSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: JobPageProps): Promise<Metadata> {
  const { slug } = await params;
  const job = getJobBySlug(slug);

  if (!job) {
    return {};
  }

  const open = isJobOpen(job);

  return buildMetadata({
    title: open ? job.title : `${job.title} (Closed)`,
    description: job.summary,
    path: `/careers/${slug}`,
    type: "article",
    publishedTime: job.postedDate,
    // Closed postings stay reachable (a shared or bookmarked link
    // shouldn't just 404 once a role fills or its deadline passes), but
    // not indexed as if they were still an open listing.
    noIndex: !open,
  });
}

export default async function JobPage({ params }: JobPageProps) {
  const { slug } = await params;
  const job = getJobBySlug(slug);

  if (!job) {
    notFound();
  }

  const relatedJobs = getRelatedJobs(job);

  // Google Jobs expects JobPosting markup only for postings actually
  // accepting applications - omit it entirely once a role is closed or
  // its deadline has passed.
  const jsonLd = !isJobOpen(job) ? null : {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title: job.title,
    description: job.summary,
    datePosted: job.postedDate,
    ...(job.deadline ? { validThrough: job.deadline } : {}),
    employmentType: EMPLOYMENT_TYPE_SCHEMA[job.type] ?? "OTHER",
    hiringOrganization: {
      "@type": "Organization",
      name: "QA Solucity",
      sameAs: SITE_URL,
      logo: `${SITE_URL}/images/logos/qa-solucity-logo.png`,
    },
    ...(job.workMode === "Remote"
      ? {
          jobLocationType: "TELECOMMUTE",
          applicantLocationRequirements: {
            "@type": "Country",
            name: "Nigeria",
          },
        }
      : {
          jobLocation: {
            "@type": "Place",
            address: {
              "@type": "PostalAddress",
              addressLocality: job.location,
              addressCountry: "NG",
            },
          },
        }),
    directApply: false,
  };

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { label: "Home", href: "/" },
    { label: "Careers", href: "/careers" },
    { label: job.title },
  ]);

  return (
    <>
      {jsonLd && (
        <script
          type="application/ld+json"
          // eslint-disable-next-line react/no-danger
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      )}
      <script
        type="application/ld+json"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <JobDetailContent job={job} relatedJobs={relatedJobs}>
        <MDXRemote
          source={job.content}
          components={mdxComponents}
          options={{
            mdxOptions: {
              remarkPlugins: [remarkGfm],
              rehypePlugins: [rehypeSlug],
            },
          }}
        />
      </JobDetailContent>
    </>
  );
}
