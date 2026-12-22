import { createFileRoute } from "@tanstack/react-router";
import { ProjectCard } from "@/components/portfolio/ProjectCard";
import { visibleProjectsQuery } from "@/lib/portfolio-data";
import { useSuspenseQuery } from "@tanstack/react-query";

export const Route = createFileRoute("/projects")({
  loader: ({ context }) => context.queryClient.ensureQueryData(visibleProjectsQuery),
  head: () => ({
    meta: [
      { title: "Selected Work — Faik Mahmud" },
      { name: "description", content: "Explore the projects, product concepts, and local website preview in Faik Mahmud’s portfolio." },
      { property: "og:title", content: "Selected Work — Faik Mahmud" },
      { property: "og:description", content: "Six project pages with verified preview and deployment status." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ProjectsPage,
});

function ProjectsPage() {
  const { data: projects } = useSuspenseQuery(visibleProjectsQuery);

  return (
    <main className="page shell">
      <header className="page-intro">
        <span className="eyebrow">PROJECT INDEX / 2026</span>
        <h1 className="page-title">A little of what<br />I’ve <em>been building.</em></h1>
        <p className="page-intro__copy">Products, platforms, and early ideas from the portfolio source. Open any project for its overview, tools, status, and a real preview where one was supplied.</p>
      </header>
      <div className="project-grid">
        {projects.map((project) => <ProjectCard key={project.slug} project={project} />)}
      </div>
    </main>
  );
}