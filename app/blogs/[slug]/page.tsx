import { getAllSlugs, getBlogBySlug } from "@/lib/blogs";
import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import TableOfContents from "@/components/TableOfContents";
import { SITE, sameAs } from "@/lib/site";

export async function generateStaticParams() {
  return getAllSlugs();
}

export async function generateMetadata(props: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await props.params;
  const blog = await getBlogBySlug(slug);
  if (!blog) return {};

  const url = `${SITE.url}/blogs/${slug}`;
  return {
    title: blog.title,
    description: blog.description,
    keywords: blog.tags,
    authors: [{ name: SITE.author, url: SITE.url }],
    alternates: { canonical: `/blogs/${slug}` },
    openGraph: {
      type: "article",
      url,
      title: blog.title,
      description: blog.description,
      siteName: SITE.title,
      locale: SITE.locale,
      publishedTime: new Date(blog.date).toISOString(),
      authors: [SITE.author],
      tags: blog.tags,
    },
    twitter: {
      card: "summary_large_image",
      title: blog.title,
      description: blog.description,
    },
  };
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export default async function BlogPost(props: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await props.params;
  const blog = await getBlogBySlug(slug);
  if (!blog) notFound();

  const url = `${SITE.url}/blogs/${slug}`;
  const published = new Date(blog.date).toISOString();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: blog.title,
    description: blog.description,
    datePublished: published,
    dateModified: published,
    keywords: blog.tags.join(", "),
    url,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    author: {
      "@type": "Person",
      name: SITE.author,
      url: SITE.url,
      sameAs,
    },
    publisher: {
      "@type": "Person",
      name: SITE.author,
      url: SITE.url,
    },
  };

  return (
    <main className="w-full px-6 pt-28 pb-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="relative isolate mx-auto max-w-3xl lg:max-w-4xl xl:mx-0 xl:ml-[max(17rem,calc((100vw-56rem)/2))]">
        {/* frosted reading panel, a backdrop layer only so the fixed TOC keeps working */}
        <div
          aria-hidden
          className="pointer-events-none absolute -z-10 -inset-x-4 sm:-inset-x-8 xl:-inset-x-6 -top-8 -bottom-6 rounded-xl border border-white/[0.07] bg-[#0b0b0b]/60 backdrop-blur-xl backdrop-saturate-150 shadow-[0_0_80px_-20px_rgba(52,211,153,0.12)]"
        >
          <div className="absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-emerald-400/40 to-transparent" />
        </div>
        {/* Back link */}
        <Link
          href="/blogs"
          className="inline-flex items-center gap-2 text-neutral-600 hover:text-neutral-300 transition-colors mb-12 text-[12px] tracking-[0.1em]"
          style={{ fontFamily: '"JetBrains Mono", monospace' }}
        >
          <svg
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M19 12H5M12 5l-7 7 7 7" />
          </svg>
          back
        </Link>

        {/* Date */}
        <div className="mb-2">
          <span
            className="text-[11px] text-neutral-600 tracking-[0.12em]"
            style={{ fontFamily: '"JetBrains Mono", monospace' }}
          >
            {formatDate(blog.date)}
          </span>
        </div>

        {/* Title */}
        <h1
          className="text-white text-[24px] leading-snug mb-10 font-normal"
          style={{ fontFamily: '"JetBrains Mono", monospace', fontWeight: 400 }}
        >
          {blog.title}
        </h1>

        <TableOfContents items={blog.toc} level={blog.tocLevel} />

        {/* Markdown content */}
        <article
          className="prose-blog"
          dangerouslySetInnerHTML={{ __html: blog.contentHtml }}
        />
      </div>
    </main>
  );
}

