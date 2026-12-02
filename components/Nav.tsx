"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Nav() {
  const pathname = usePathname();

  const links = [
    { href: "/", label: "home" },
    { href: "/blogs", label: "blogs" },
  ];

  return (
    <nav
      className="fixed top-0 left-0 right-0 z-50 flex justify-center"
      aria-label="Main navigation"
      style={{
        background: "rgba(10,10,10,0.7)",
        backdropFilter: "blur(16px)",
        WebkitBackdropFilter: "blur(16px)",
        borderBottom: "1px solid rgba(255,255,255,0.05)",
      }}
    >
      <div
        className="flex items-center gap-8 px-6 py-4"
      >
        {links.map(({ href, label }) => {
          const isActive =
            href === "/"
              ? pathname === "/"
              : pathname === href || pathname.startsWith(href + "/");

          return (
            <Link
              key={href}
              href={href}
              className="relative text-[11px] tracking-[0.12em] transition-colors duration-200"
              style={{
                fontFamily: '"JetBrains Mono", monospace',
                color: isActive
                  ? "rgba(255,255,255,0.85)"
                  : "rgba(255,255,255,0.35)",
              }}
            >
              {label}
              {isActive && (
                <span
                  className="absolute -bottom-[3px] left-0 right-0 h-px rounded-full"
                  style={{
                    background:
                      "linear-gradient(90deg, transparent, rgba(52,211,153,0.7), transparent)",
                  }}
                />
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
