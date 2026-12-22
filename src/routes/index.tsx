import { ArrowRight, ArrowUpRight } from "lucide-react";
import { createFileRoute } from "@tanstack/react-router";
import { Link } from "@tanstack/react-router";
import { navigateDocument } from "@/components/portfolio/document-navigation";
import { ProjectCard } from "@/components/portfolio/ProjectCard";
import f4fLogo from "@/assets/f4f-logo.png.asset.json";
import { portfolioSettingsQuery, visibleProjectsQuery } from "@/lib/portfolio-data";
import { useSuspenseQuery } from "@tanstack/react-query";

export const Route = createFileRoute("/")({
  loader: ({ context }) => Promise.all([
    context.queryClient.ensureQueryData(portfolioSettingsQuery),
    context.queryClient.ensureQueryData(visibleProjectsQuery),
  ]),
  head: () => ({
    meta: [
      { title: "Faik Mahmud — Web Developer & Vibe Coder" },
      { name: "description", content: "Thoughtful websites and useful digital products by Faik Mahmud, a web developer and vibe coder from Bangladesh." },
      { property: "og:title", content: "Faik Mahmud — Web Developer & Vibe Coder" },
      { property: "og:description", content: "A personal portfolio of websites, products, and experiments by Faik Mahmud." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  const { data: settings } = useSuspenseQuery(portfolioSettingsQuery);
  const { data: projects } = useSuspenseQuery(visibleProjectsQuery);

  return (
    <main>
      <section className="hero shell">
        <div className="hero-copy fade-in">
          <div className="hero-kicker">
            <span className="availability-dot" />
            <span>{settings.heroKicker}</span>
          </div>
          <h1>{settings.heroHeadline}<br /><em>{settings.heroEmphasis}</em></h1>
          <p className="hero-lede">{settings.heroIntro}</p>
          <div className="hero-actions">
            <Link className="button-primary" onClick={navigateDocument} to="/projects">
              Explore selected work <ArrowUpRight aria-hidden="true" size={15} />
            </Link>
            <Link className="button-secondary" onClick={navigateDocument} to="/about">
              A little about me <ArrowRight aria-hidden="true" size={14} />
            </Link>
          </div>
          <div className="hero-caption">
            <span>Web developer & vibe coder</span>
            <span>Bangladesh · working worldwide</span>
          </div>
        </div>

        <Link aria-label="Explore the F4F Arena local preview" className="hero-feature" onClick={navigateDocument} params={{ slug: "f4f-arena" }} to="/projects/$slug">
          <div className="hero-feature__top">
            <span>Selected project / 02</span>
            <span>Preview included</span>
          </div>
          <div className="hero-feature__screen">
            <span className="hero-feature__stamp">FEARLESS FOR THE FIGHT</span>
            <img alt="F4F Arena logo" className="hero-feature__image" fetchPriority="high" src={f4fLogo.url} />
            <div className="hero-feature__caption">
              <strong>F4F Arena</strong>
              <small>Esports<br />community</small>
            </div>
          </div>
          <div className="hero-feature__bottom">
            <span>Bundled website · not a live domain</span>
            <ArrowUpRight aria-hidden="true" size={15} />
          </div>
        </Link>
      </section>

      <section className="section shell" id="work">
        <div className="section-head">
          <div>
            <span className="eyebrow">01 — SELECTED WORK</span>
            <h2 className="section-title">Built with <em>purpose.</em></h2>
          </div>
          <p className="section-head__intro">A growing collection of platforms, product ideas, and experiments — with every preview clearly labeled.</p>
        </div>
        <div className="project-grid">
          {projects.map((project) => <ProjectCard key={project.slug} project={project} />)}
        </div>
        <div className="section-endnote">
          <span>Six projects · honest status · no invented live demos</span>
          <Link className="text-link" onClick={navigateDocument} to="/projects">Project index <ArrowUpRight aria-hidden="true" size={14} /></Link>
        </div>
      </section>

      <section className="approach shell">
        <div className="approach__grid">
          <div>
            <span className="eyebrow">02 — HOW I WORK</span>
            <h2>{settings.approachHeading}</h2>
          </div>
          <div className="approach__copy">
            <p>{settings.approachCopy}</p>
            <Link className="text-link" onClick={navigateDocument} to="/about">More about my approach <ArrowRight aria-hidden="true" size={14} /></Link>
          </div>
        </div>
      </section>

      <section className="cta-band shell">
        <div>
          <span className="eyebrow">03 — HAVE AN IDEA?</span>
          <h2 className="section-title">Let’s make it <em>work.</em></h2>
          <p>Tell me what you’re building, what feels stuck, or where you’d like to begin.</p>
        </div>
        <Link className="button-primary" onClick={navigateDocument} to="/contact">Start a conversation <ArrowUpRight aria-hidden="true" size={15} /></Link>
      </section>
    </main>
  );
}
