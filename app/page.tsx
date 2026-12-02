import Hero from "@/components/Hero";
import Tech from "@/components/Tech";
import Experience from "@/components/Experience";
import Projects from "@/components/Projects";
import PinnedBlog from "@/components/PinnedBlog";

export default function Home() {
  return (
    <main>
      <Hero />
      <Tech />
      <Experience />
      <Projects />
      <PinnedBlog />
      
      <footer className="w-full pb-8 pt-4 text-center">
        <p
          className="text-[12px] text-neutral-600 tracking-[0.1em]"
          style={{ fontFamily: '"JetBrains Mono", monospace' }}
        >
          Pranjal Kumar © 2026
        </p>
      </footer>
    </main>
  );
}
