"use client";

import Link from "next/link";
import { useState } from "react";

const ExternalIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
    <polyline points="15 3 21 3 21 9" />
    <line x1="10" y1="14" x2="21" y2="3" />
  </svg>
);

const ChevronIcon = ({ isOpen }: { isOpen: boolean }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="12"
    height="12"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={`transition-transform duration-300 ${isOpen ? "rotate-180 text-emerald-400" : "text-neutral-400"}`}
  >
    <path d="m6 9 6 6 6-6" />
  </svg>
);

const EXPERIENCES = [
  {
    id: "exam",
    company: "Exam Software Platform",
    role: "Frontend Developer",
    period: "May - Aug 2025",
    type: "Freelance",
    url: "https://pte-software-frontend.vercel.app/",
    desc: "Built a frontend-heavy mock test platform using Next.js featuring over 2000+ mock questions. Created practice modules for reading, listening, writing, and speaking that match the production-grade exam softwares.",
  },
  {
    id: "vectr",
    company: "Vectr",
    role: "Frontend Developer",
    period: "Nov 2024 - Aug 2025",
    type: "Freelance",
    url: "https://vectr.co.in",
    desc: "Built the main landing page for the startup using Next.js.",
  },
];

export default function Experience() {
  const [openId, setOpenId] = useState<string | null>(null);

  const toggleOpen = (id: string) => {
    setOpenId(openId === id ? null : id);
  };

  return (
    <section className="w-full px-6 pt-6 pb-6">
      <div className="max-w-3xl mx-auto">

        <p
          className="text-[11px] text-neutral-300 tracking-[0.2em] uppercase mb-5"
          style={{ fontFamily: '"JetBrains Mono", monospace' }}
        >
          experience
        </p>

        <div className="relative pl-6">
          <div className="absolute left-[5px] top-2 bottom-2 w-px bg-white/[0.06]" />

          <div className="flex flex-col gap-4">
            {EXPERIENCES.map((exp, i) => {
              const isOpen = openId === exp.id;

              return (
                <div
                  key={exp.company}
                  className="relative flex items-start justify-between px-4 py-3 rounded-lg border border-white/10 bg-black/40"
                >
                  <div className="absolute -left-6 top-[28px] -translate-y-1/2 flex items-center justify-center">
                    <div className={`w-[11px] h-[11px] rounded-full border-2 ${i === 0 ? "border-emerald-500 bg-emerald-500/20" : "border-neutral-700 bg-[#0e0e0e]"}`} />
                  </div>

                  <div className="min-w-0 mt-0.5 flex-1 pr-4">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => toggleOpen(exp.id)}
                        className="text-white text-[15px] font-medium truncate hover:text-emerald-400 transition-colors cursor-pointer text-left"
                        style={{ fontFamily: '"JetBrains Mono", monospace' }}
                      >
                        {exp.company}
                      </button>
                      {exp.url && (
                        <Link
                          href={exp.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-neutral-500 hover:text-emerald-400 transition-colors shrink-0"
                        >
                          <ExternalIcon />
                        </Link>
                      )}
                    </div>
                    <p
                      className="text-neutral-300 text-[12px] truncate mt-0.5"
                      style={{ fontFamily: '"JetBrains Mono", monospace' }}
                    >
                      {exp.role}
                      <span className="text-emerald-500/50 mx-1.5">·</span>
                      {exp.type}
                    </p>

                    <div className={`grid transition-[grid-template-rows,opacity,margin] duration-300 ease-in-out ${isOpen ? "grid-rows-[1fr] opacity-100 mt-2.5" : "grid-rows-[0fr] opacity-0 mt-0"}`}>
                      <div className="overflow-hidden">
                        {(exp as any).desc && (
                          <p
                            className="text-neutral-200 text-[13px] leading-relaxed whitespace-normal pb-1"
                            style={{ fontFamily: '"JetBrains Mono", monospace' }}
                          >
                            {(exp as any).desc}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col items-end shrink-0 gap-1 mt-0.5">
                    {exp.period && (
                      <span
                        className="text-[11px] text-neutral-400 tracking-wide hidden sm:block"
                        style={{ fontFamily: '"JetBrains Mono", monospace' }}
                      >
                        {exp.period}
                      </span>
                    )}
                    <button
                      onClick={() => toggleOpen(exp.id)}
                      className="p-1 hover:bg-white/[0.05] rounded transition-colors mt-auto sm:mt-1 cursor-pointer"
                      aria-label="Toggle details"
                    >
                      <ChevronIcon isOpen={isOpen} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>
    </section>
  );
}
