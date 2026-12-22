import f4fLogo from "@/assets/f4f-logo.png.asset.json";
import type { PortfolioProject } from "@/lib/projects";

export function ProjectArtwork({ project, large = false }: { project: PortfolioProject; large?: boolean }) {
  return (
    <div className={`project-art project-art--${project.slug}${large ? " project-art--large" : ""}`}>
      <div className="project-art__topline">
        <span>{project.number} / PROJECT FILE</span>
        <span>{project.year}</span>
      </div>
      <div className="project-art__composition">
        <div aria-hidden="true" className="project-art__orbit" />
        {project.slug === "f4f-arena" ? (
          <img alt="F4F Arena logo" className="project-art__logo" src={f4fLogo.url} />
        ) : (
          <span aria-label={`${project.name} typographic mark`} className="project-art__mark">
            {project.mark}
          </span>
        )}
        <span className="project-art__name">{project.name}</span>
        <span className="project-art__category">{project.category}</span>
      </div>
      <div className="project-art__bottomline">
        <span>{project.previewType === "bundled" ? "BUNDLED WEBSITE PREVIEW" : "CASE STUDY · STATUS VERIFIED"}</span>
        <span className="project-art__index">FM / {project.number}</span>
      </div>
    </div>
  );
}