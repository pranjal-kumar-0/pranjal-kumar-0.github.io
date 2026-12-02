const TECH = [
  { name: "TypeScript",   icon: "https://cdn.simpleicons.org/typescript/3178C6"  },
  { name: "Python",       icon: "https://cdn.simpleicons.org/python/3776AB"      },
  { name: "React",        icon: "https://cdn.simpleicons.org/react/61DAFB"       },
  { name: "Next.js",      icon: "https://cdn.simpleicons.org/nextdotjs/ffffff"   },
  { name: "Node.js",      icon: "https://cdn.simpleicons.org/nodedotjs/5FA04E"   },
  { name: "Express.js",   icon: "https://cdn.simpleicons.org/express/ffffff"     },
  { name: "PostgreSQL",   icon: "https://cdn.simpleicons.org/postgresql/4169E1"  },
  { name: "Docker",       icon: "https://cdn.simpleicons.org/docker/2496ED"      },
  { name: "Socket.IO",    icon: "https://cdn.simpleicons.org/socketdotio/ffffff" },
  { name: "Cloudflare",   icon: "https://cdn.simpleicons.org/cloudflare/F38020"  },
  { name: "AWS",          icon: "/tech/aws.svg"                                  },
  { name: "Flutter",      icon: "https://cdn.simpleicons.org/flutter/02569B"     },
  { name: "Arduino",      icon: "https://cdn.simpleicons.org/arduino/00878A"     },
];

export default function Tech() {
  return (
    <section className="w-full px-6 pt-8 pb-6">
      <div className="max-w-3xl mx-auto">
        <p
          className="text-[11px] text-neutral-400 tracking-[0.2em] uppercase mb-5"
          style={{ fontFamily: '"JetBrains Mono", monospace' }}
        >
          tech stack
        </p>

        <div className="flex flex-wrap gap-2">
          {TECH.map(({ name, icon }) => (
            <div
              key={name}
              className="flex items-center gap-2 px-3 py-1.5 rounded-md border border-white/[0.07] bg-white/[0.02] text-neutral-300 text-[13px] tracking-wide hover:border-emerald-500/20 hover:bg-emerald-500/[0.04] transition-colors cursor-default"
              style={{ fontFamily: '"JetBrains Mono", monospace' }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={icon} alt={name} width={13} height={13} className="shrink-0" />
              {name}
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
