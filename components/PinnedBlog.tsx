import Link from "next/link";
import { getAllBlogs } from "@/lib/blogs";

const PINNED_SLUG = "git-under-the-hood";
const MONO = { fontFamily: '"JetBrains Mono", monospace' };

const TREE = [
  { name: ".git/", depth: 0, hl: true },
  { name: "HEAD", depth: 1 },
  { name: "config", depth: 1 },
  { name: "index", depth: 1 },
  { name: "objects/", depth: 1 },
  { name: "refs/", depth: 1 },
];

const PinIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="12" y1="17" x2="12" y2="22" />
    <path d="M5 17h14v-1.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V6h1a2 2 0 0 0 0-4H8a2 2 0 0 0 0 4h1v4.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24Z" />
  </svg>
);

export default function PinnedBlog() {
  const blog = getAllBlogs().find((b) => b.slug === PINNED_SLUG);
  if (!blog) return null;

  const date = new Date(blog.date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

  return (
    <section className="w-full px-6 pt-6 pb-6">
      <div className="max-w-3xl mx-auto">
        <p
          className="flex items-center gap-1.5 text-[11px] text-neutral-400 tracking-[0.2em] uppercase mb-6"
          style={MONO}
        >
          <PinIcon />
          pinned blog
        </p>

        <Link
          href={`/blogs/${blog.slug}`}
          className="group flex flex-col sm:flex-row rounded-lg border border-white/[0.06] bg-white/[0.02] overflow-hidden hover:border-emerald-500/15 transition-colors"
        >
          <div
            className="shrink-0 px-5 py-4 sm:w-48 border-b sm:border-b-0 sm:border-r border-white/[0.06] bg-black/30 text-[12px] leading-[1.9]"
            style={MONO}
            aria-hidden
          >
            {TREE.map((n) => (
              <div
                key={n.name}
                className={n.hl ? "text-emerald-400" : "text-neutral-500"}
                style={{ paddingLeft: `${n.depth * 14}px` }}
              >
                {n.name}
              </div>
            ))}
          </div>

          <div className="px-5 py-4 flex flex-col justify-center min-w-0">
            <span className="text-[11px] text-neutral-500 tracking-wide" style={MONO}>
              {date}
            </span>
            <h3 className="text-white text-[15px] font-medium mt-1" style={MONO}>
              {blog.title}
            </h3>
            <p className="text-neutral-400 text-[13px] leading-[1.6] mt-1.5" style={MONO}>
              {blog.description}
            </p>
            <span
              className="mt-3 text-[12px] text-neutral-500 group-hover:text-emerald-400 transition-colors"
              style={MONO}
            >
              read →
            </span>
          </div>
        </Link>
      </div>
    </section>
  );
}
