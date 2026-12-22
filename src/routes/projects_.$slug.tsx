import { ArrowLeft, ArrowRight } from "lucide-react";
import { createFileRoute, notFound } from "@tanstack/react-router";
import { Link } from "@tanstack/react-router";
import { navigateDocument } from "@/components/portfolio/document-navigation";
import { ProjectArtwork } from "@/components/portfolio/ProjectArtwork";
import { ProjectPreview } from "@/components/portfolio/ProjectPreview";
import { projectQuery, visibleProjectsQuery } from "@/lib/portfolio-data";
import { useSuspenseQuery } from "@tanstack/react-query";

export const Route = createFileRoute("/projects_/$slug")({
  loader: async ({ context, params }) => {
    const project = await context.queryClient.ensureQueryData(projectQuery(params.slug));
    if (!project) throw notFound();
    await context.queryClient.ensureQueryData(visibleProjectsQuery);
    return project;
  },
  head: ({ loaderData }) => {
    const title = loaderData ? `${loaderData.name} — Project by Faik Mahmud` : "Project not found — Faik Mahmud";
    const description = loaderData?.summary ?? "Explore selected projects by Faik Mahmud.";

    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: ProjectDetailPage,
});

function ProjectDetailPage() {
  const { slug } = Route.useParams();
  const { data: project } = useSuspenseQuery(projectQuery(slug));
  const { data: projects } = useSuspenseQuery(visibleProjectsQuery);
  if (!project) throw notFound();

  const currentIndex = projects.findIndex((item) => item.slug === project.slug);
  const nextProject = projects[(currentIndex + 1) % projects.length];

  return (
    <main className="page shell project-detail">
      <Link className="back-link" onClick={navigateDocument} to="/projects"><ArrowLeft aria-hidden="true" size={14} /> All projects</Link>
      <header className="detail-heading">
        <div className="detail-heading__meta"><span>{project.number} / {project.category}</span><span>{project.year}</span></div>
        <h1>{project.name}<em>.</em></h1>
        <p>{project.summary}</p>
        <span className="status-pill">{project.status}</span>
      </header>
      <div className="detail-art"><ProjectArtwork large project={project} /></div>
      <section className="detail-columns">
        <div>
          <span className="eyebrow">PROJECT NOTES</span>
          <h2>What it’s<br /><em>about.</em></h2>
        </div>
        <div className="detail-columns__content">
          <p>{project.overview}</p>
          <span className="eyebrow">TECHNOLOGIES</span>
          <div className="tech-list">{project.stack.map((item) => <span key={item}>{item}</span>)}</div>
          <div className="detail-note">{project.previewNote}</div>
        </div>
      </section>
      <ProjectPreview project={project} />
      {nextProject && (
        <Link className="next-project" onClick={navigateDocument} params={{ slug: nextProject.slug }} to="/projects/$slug">
          <span>Next project</span>
          <strong>{nextProject.name} <ArrowRight aria-hidden="true" size={14} /></strong>
        </Link>
      )}
    </main>
  );
}