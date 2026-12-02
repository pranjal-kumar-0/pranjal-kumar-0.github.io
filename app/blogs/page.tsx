import Link from "next/link";
import { getAllBlogs } from "@/lib/blogs";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Blogs",
  description:
    "Writing on web development, creative coding, and things I find interesting.",
};

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default function BlogsPage() {
  const posts = getAllBlogs();

  return (
    <main className="w-full px-6 pt-28 pb-16">
      <div className="max-w-3xl mx-auto">
        <p
          className="text-neutral-400 text-[14px] leading-relaxed mb-12"
          style={{ fontFamily: '"JetBrains Mono", monospace', fontWeight: 300 }}
        >
          Occasional notes on things I build or find interesting.
        </p>

        <ul className="flex flex-col gap-4">
          {posts.map((blog) => (
            <li key={blog.slug}>
              <Link
                href={`/blogs/${blog.slug}`}
                className="group flex flex-col gap-3 p-5 border border-white/10 bg-white/[0.04] backdrop-blur-md hover:border-emerald-400/30 hover:bg-emerald-400/[0.04] transition-colors"
              >
                <div className="flex items-start justify-between gap-6">
                  <h2
                    className="text-neutral-100 text-[15px] leading-snug group-hover:text-white transition-colors"
                    style={{ fontFamily: '"JetBrains Mono", monospace', fontWeight: 400 }}
                  >
                    {blog.title}
                  </h2>
                  <span
                    className="text-neutral-400 text-[11px] tracking-[0.06em] shrink-0 mt-0.5"
                    style={{ fontFamily: '"JetBrains Mono", monospace' }}
                  >
                    {formatDate(blog.date)}
                  </span>
                </div>

                <p
                  className="text-neutral-300 text-[13px] leading-[1.75]"
                  style={{ fontFamily: '"JetBrains Mono", monospace', fontWeight: 300 }}
                >
                  {blog.description}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
