"use client";

import { useEffect, useState } from "react";
import type { TocItem } from "@/lib/blogs";

export default function TableOfContents({
  items: all,
  level,
}: {
  items: TocItem[];
  level?: number;
}) {
  // use the given level, else the top-level (shallowest) sections
  const target = level ?? (all.length ? Math.min(...all.map((i) => i.level)) : 1);
  const items = all.filter((i) => i.level === target);

  const [active, setActive] = useState<string>(items[0]?.id ?? "");
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const headings = items
      .map((i) => document.getElementById(i.id))
      .filter((el): el is HTMLElement => el !== null);
    if (headings.length === 0) return;

    let frame = 0;
    const update = () => {
      frame = 0;
      const offset = 140; // treat a heading as "current" once it reaches here
      let current = headings[0].id;
      for (const h of headings) {
        if (h.getBoundingClientRect().top <= offset) current = h.id;
        else break;
      }
      // if scrolled to the very bottom, highlight the last section
      if (window.innerHeight + window.scrollY >= document.body.scrollHeight - 2) {
        current = headings[headings.length - 1].id;
      }
      setActive(current);
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [items]);

  const go = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    setOpen(false);
    const el = document.getElementById(id);
    if (!el) return;
    const y = el.getBoundingClientRect().top + window.scrollY - 110;
    window.scrollTo({ top: y, behavior: "smooth" });
  };

  if (items.length === 0) return null;

  const activeText = items.find((i) => i.id === active)?.text ?? items[0].text;

  const list = (
    <ul className="flex flex-col gap-1 border-l border-white/10">
      {items.map((item) => {
        const isActive = item.id === active;
        return (
          <li key={item.id}>
            <a
              href={`#${item.id}`}
              onClick={(e) => go(e, item.id)}
              className={[
                "block border-l -ml-px py-1 pl-3 text-[12px] leading-snug transition-colors",
                isActive
                  ? "border-emerald-400 text-emerald-300"
                  : "border-transparent text-neutral-500 hover:text-neutral-300",
              ].join(" ")}
            >
              {item.text}
            </a>
          </li>
        );
      })}
    </ul>
  );

  return (
    <>
      {/* desktop: fixed left rail */}
      <nav
        aria-label="Table of contents"
        className="hidden xl:block fixed top-32 left-6 w-56 max-h-[calc(100vh-10rem)] overflow-y-auto"
        style={{ fontFamily: '"JetBrains Mono", monospace' }}
      >
        <p className="text-[10px] uppercase tracking-[0.2em] text-neutral-600 mb-4">
          On this page
        </p>
        {list}
      </nav>

      {/* mobile: collapsible bar under the nav */}
      <nav
        aria-label="Table of contents"
        className="xl:hidden sticky top-[48px] z-30 -mx-6 mb-8 border-y border-white/[0.06]"
        style={{
          fontFamily: '"JetBrains Mono", monospace',
          background: "rgba(10,10,10,0.8)",
          backdropFilter: "blur(16px)",
          WebkitBackdropFilter: "blur(16px)",
        }}
      >
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className="w-full flex items-center justify-between gap-3 px-6 py-3 text-left"
        >
          <span className="flex items-center gap-2 min-w-0">
            <span className="text-[10px] uppercase tracking-[0.2em] text-neutral-600 shrink-0">
              On this page
            </span>
            <span className="text-[12px] text-emerald-300 truncate">{activeText}</span>
          </span>
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={`shrink-0 text-neutral-500 transition-transform ${open ? "rotate-180" : ""}`}
          >
            <path d="M6 9l6 6 6-6" />
          </svg>
        </button>
        {open && (
          <div className="px-6 pb-4 max-h-[60vh] overflow-y-auto">{list}</div>
        )}
      </nav>
    </>
  );
}
