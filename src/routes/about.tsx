import { ArrowUpRight } from "lucide-react";
import { createFileRoute } from "@tanstack/react-router";
import { Link } from "@tanstack/react-router";
import { navigateDocument } from "@/components/portfolio/document-navigation";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About Faik Mahmud — Web Developer & Vibe Coder" },
      { name: "description", content: "Meet Faik Mahmud, an independent web developer and digital builder from Bangladesh." },
      { property: "og:title", content: "About Faik Mahmud" },
      { property: "og:description", content: "A little about Faik’s approach to web development, product ideas, and useful digital experiences." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AboutPage,
});

function AboutPage() {
  return (
    <main className="page shell">
      <header className="page-intro about-intro">
        <span className="eyebrow">A LITTLE INTRODUCTION</span>
        <h1 className="page-title">Curious by nature.<br /><em>Builder by choice.</em></h1>
        <p className="page-intro__copy">I’m Faik Mahmud, a web developer and vibe coder from Bangladesh. I enjoy taking an idea from a blank page to something people can actually use.</p>
      </header>

      <section className="about-layout">
        <div aria-label="Faik Mahmud initials" className="about-mark">
          <strong>FM</strong>
          <span>THINK · BUILD · REFINE</span>
        </div>
        <div className="about-copy">
          <span className="eyebrow">THE SHORT VERSION</span>
          <p>I work across web development, product ideas, and digital experiences. I enjoy learning new tools, solving practical problems, and shaping interfaces that feel considered rather than overcomplicated.</p>
          <p>My process is simple: understand the problem, make a clear plan, build in small steps, test the details, and keep improving.</p>
          <h2>Things I’m drawn to</h2>
          <div className="skill-list">
            <span>Web applications</span>
            <span>AI products</span>
            <span>Automation</span>
            <span>Interface design</span>
            <span>Digital storytelling</span>
          </div>
          <p><Link className="text-link" onClick={navigateDocument} to="/contact">Get in touch <ArrowUpRight aria-hidden="true" size={14} /></Link></p>
        </div>
      </section>
    </main>
  );
}