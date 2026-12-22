import { ArrowUpRight } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { navigateDocument } from "./document-navigation";
import type { PortfolioProject } from "@/lib/projects";
import { ProjectArtwork } from "./ProjectArtwork";

export function ProjectCard({ project }: { project: PortfolioProject }) {
  return (
    <Link
      aria-label={`View ${project.name} project details`}
      className={`project-card project-card--${project.slug}`}
      onClick={navigateDocument}
      params={{ slug: project.slug }}
      to="/projects/$slug"
    >
      <ProjectArtwork project={project} />
      <div className="project-card__details">
        <div className="project-card__meta">
          <span>{project.category}</span>
          <span className="project-status">{project.status}</span>
        </div>
        <div className="project-card__title-row">
          <h3>{project.name}</h3>
          <ArrowUpRight aria-hidden="true" size={18} strokeWidth={1.5} />
        </div>
        <p>{project.summary}</p>
      </div>
    </Link>
  );
}