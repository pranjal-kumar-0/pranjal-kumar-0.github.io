"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

const ExternalIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
    <polyline points="15 3 21 3 21 9" />
    <line x1="10" y1="14" x2="21" y2="3" />
  </svg>
);

const GithubSmall = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0 1 12 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z" />
  </svg>
);

const ICON = (slug: string, color: string) =>
  `https://cdn.simpleicons.org/${slug}/${color}`;

interface StackItem {
  name: string;
  icon?: string;
}

interface Project {
  title: string;
  stack: StackItem[];
  description: string;
  image: string;
  live?: string;
  github?: string;
  portrait?: boolean;
}

const PROJECTS: Project[] = [
  {
    title: "Chesslark",
    stack: [
      { name: "TypeScript", icon: ICON("typescript", "3178C6") },
      { name: "Express",    icon: ICON("express", "ffffff") },
      { name: "PostgreSQL", icon: ICON("postgresql", "4169E1") },
      { name: "Prisma",     icon: ICON("prisma", "ffffff") },
      { name: "Python",     icon: ICON("python", "3776AB") },
      { name: "Docker",     icon: ICON("docker", "2496ED") },
      { name: "Stockfish", icon: "/tech/stockfish.png" },
      { name: "Better Auth", icon: ICON("betterauth", "ffffff") },
      { name: "Vitest",     icon: ICON("vitest", "6E9F18") },
      { name: "LiveKit",    icon: ICON("livekit", "ffffff") },
      { name: "Soniox",     icon: "/tech/soniox.png" },
      { name: "Next.js",    icon: ICON("nextdotjs", "ffffff") },
      { name: "Cloudflare R2", icon: ICON("cloudflare", "F38020") },
      { name: "Cloudflare Workers", icon: ICON("cloudflareworkers", "F38020") },
      { name: "OCI Queue", icon: "/tech/oracle.svg" },
      { name: "AWS EC2", icon: "/tech/ec2.svg" },
      { name: "AWS Lambda", icon: "/tech/lambda.svg" },
      { name: "Neon",       icon: ICON("neon", "00E599") },
      { name: "Caddy",      icon: ICON("caddy", "1F88C0") },
      { name: "GitHub Actions", icon: ICON("githubactions", "2088FF") },
      { name: "Discord",    icon: ICON("discord", "5865F2") },
    ],
    description:
      "Chess coach that studies the games you've already played, from chess.com, lichess or over the board, and finds the mistakes you keep repeating. It shows how many rating points fixing each weakness is worth, then builds a personalised course, daily plan and drills around it. Learn from narrated voice lessons where the board moves with the words, or talk to a live voice coach mid-lesson. Also scout opponents before a match, ask an AI coach about any move, play bots, and compete in community tournaments and leaderboards.",
    image: "/zugli.webp",
    live: "https://chesslark.com/",
  },
  {
    title: "Vercel Clone",
    stack: [
      { name: "Node.js",   icon: ICON("nodedotjs", "5FA04E") },
      { name: "Express",   icon: ICON("express", "ffffff") },
      { name: "Docker",    icon: ICON("docker", "2496ED") },
      { name: "Redis",     icon: ICON("redis", "FF4438") },
      { name: "Socket.IO", icon: ICON("socketdotio", "ffffff") },
      { name: "MinIO",     icon: ICON("minio", "C72E49") },
      { name: "Prisma",    icon: ICON("prisma", "ffffff") },
    ],
    description:
      "Deploy any public GitHub repo from a URL. Each build runs in an isolated Docker container that clones, builds and uploads the output to S3-compatible storage (MinIO), streaming live build logs to the browser over Redis pub/sub and Socket.IO. A reverse proxy serves every project on its own subdomain. Still in progress..",
    image: "/vercel-clone.webp",
    github: "https://github.com/pranjal-kumar-0/vercel-clone",
  },
  {
    title: "ClubSync",
    stack: [
      { name: "Next.js",  icon: ICON("nextdotjs", "ffffff") },
      { name: "Firebase", icon: ICON("firebase", "FFCA28") },
    ],
    description:
      "Centralized platform for college clubs with role-based access, progress tracking, and structured work updates.",
    image: "/clubsync.png",
    live: "https://clubsync.pranjalk.com/",
    github: "https://github.com/pranjal-kumar-0/tracking",
  },
  {
    title: "Events",
    stack: [
      { name: "Next.js",    icon: ICON("nextdotjs", "ffffff") },
      { name: "Gmail",      icon: ICON("gmail", "EA4335") },
      { name: "Gemini",     icon: ICON("googlegemini", "8E75B2") },
    ],
    description:
      "Automated pipeline that fetches college emails, classifies campus events with Gemini, and surfaces them on a dashboard.",
    image: "/events.png",
    live: "https://events.pranjalk.com/",
    github: "https://github.com/pranjal-kumar-0/mail-event-pipeline",
  },
   {
    title: "LearnAbility",
    stack: [
      { name: "Flutter", icon: ICON("flutter", "02569B") },
    ],
    description:
      "Converts educational content into accessible formats for specially-abled learners.",
    image: "/learnability.png",
    github: "https://github.com/pranjal-kumar-0/LearnAbility",
  },
  {
    title: "FacePay",
    stack: [
      { name: "Next.js",  icon: ICON("nextdotjs", "ffffff") },
      { name: "Supabase", icon: ICON("supabase", "3ECF8E") },
      { name: "faceapi.js" },
    ],
    description:
      "Peer-to-peer payment concept using real-time facial recognition to retrieve a recipient's UPI ID.",
    image: "/facepay.png",
    live: "https://face-scan-pay.vercel.app/",
    github: "https://github.com/pranjal-kumar-0/facepay",
  },
];

const INITIAL_COUNT = 4;

function Description({
  text,
  expanded,
  onToggle,
}: {
  text: string;
  expanded: boolean;
  onToggle: () => void;
}) {
  const ref = useRef<HTMLParagraphElement>(null);
  const [clamped, setClamped] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const check = () => {
      if (!expanded) setClamped(el.scrollHeight > el.clientHeight + 1);
    };
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, [text, expanded]);

  return (
    <>
      <p
        ref={ref}
        className={`text-neutral-400 text-[13px] leading-[1.6] ${expanded ? "" : "line-clamp-3"}`}
        style={{ fontFamily: '"JetBrains Mono", monospace' }}
      >
        {text}
      </p>
      {(clamped || expanded) && (
        <button
          onClick={onToggle}
          className="mt-1 text-[11px] text-neutral-500 hover:text-emerald-400 transition-colors cursor-pointer"
          style={{ fontFamily: '"JetBrains Mono", monospace' }}
        >
          {expanded ? "show less" : "read more"}
        </button>
      )}
    </>
  );
}

export default function Projects() {
  const [showAll, setShowAll] = useState(false);
  const [descExpanded, setDescExpanded] = useState(false);

  const visible = showAll ? PROJECTS : PROJECTS.slice(0, INITIAL_COUNT);

  const hasMore = PROJECTS.length > INITIAL_COUNT;

  return (
    <section className="w-full px-6 pt-6 pb-6">
      <div className="max-w-3xl mx-auto">
        <p
          className="text-[11px] text-neutral-400 tracking-[0.2em] uppercase mb-6"
          style={{ fontFamily: '"JetBrains Mono", monospace' }}
        >
          projects
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {visible.map((project) => {
            const href = project.live || project.github || "#";
            return (
              <div
                key={project.title}
                className="group rounded-lg border border-white/[0.06] bg-white/[0.02]"
              >
                <Link
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block relative w-full overflow-hidden rounded-t-lg bg-neutral-900 aspect-[16/10]"
                >
                  <Image
                    src={project.image}
                    alt={project.title}
                    fill
                    sizes="(max-width: 640px) 100vw, 50vw"
                    className="object-cover object-top"
                  />
                </Link>

                <div className="px-4 py-3">
                  <div className="flex items-center justify-between mb-1.5">
                    <h3
                      className="text-white text-[15px] font-medium"
                      style={{ fontFamily: '"JetBrains Mono", monospace' }}
                    >
                      {project.title}
                    </h3>
                    
                    <div className="flex items-center gap-2.5">
                      {project.github && (
                        <Link
                          href={project.github}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${project.title} GitHub`}
                          className="text-neutral-600 hover:text-white transition-colors"
                        >
                          <GithubSmall />
                        </Link>
                      )}
                      {project.live && (
                        <Link
                          href={project.live}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${project.title} live`}
                          className="text-neutral-600 hover:text-emerald-400 transition-colors"
                        >
                          <ExternalIcon />
                        </Link>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5 mb-2">
                    {project.stack.map((tech, i) =>
                      tech.icon ? (
                        <span key={tech.name} className="relative group/tip flex">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={tech.icon}
                            alt={tech.name}
                            width={14}
                            height={14}
                          />
                          <span
                            className={`pointer-events-none absolute bottom-full ${i >= project.stack.length / 2 ? "right-0" : "left-0"} mb-1.5 whitespace-nowrap rounded border border-white/10 bg-neutral-900 px-1.5 py-0.5 text-[10px] text-neutral-200 opacity-0 group-hover/tip:opacity-100 z-10`}
                            style={{ fontFamily: '"JetBrains Mono", monospace' }}
                          >
                            {tech.name}
                          </span>
                        </span>
                      ) : (
                        <span
                          key={tech.name}
                          className="text-[9px] text-neutral-400 tracking-wide px-1.5 py-0.5 rounded border border-white/10 bg-white/5"
                          style={{ fontFamily: '"JetBrains Mono", monospace' }}
                        >
                          {tech.name}
                        </span>
                      )
                    )}
                  </div>

                  <Description
                    text={project.description}
                    expanded={descExpanded}
                    onToggle={() => setDescExpanded((v) => !v)}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {hasMore && (
          <button
            onClick={() => setShowAll(!showAll)}
            className="mt-6 text-[12px] text-neutral-500 tracking-[0.1em] hover:text-emerald-400 transition-colors cursor-pointer"
            style={{ fontFamily: '"JetBrains Mono", monospace' }}
          >
            {showAll ? "↑ show less" : "↓ view more projects"}
          </button>
        )}

      </div>
    </section>
  );
}
