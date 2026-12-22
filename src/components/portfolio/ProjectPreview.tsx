import { ArrowUpRight, Maximize2, Minimize2, Monitor, Smartphone } from "lucide-react";
import type { PortfolioProject } from "@/lib/projects";

export function ProjectPreview({ project }: { project: PortfolioProject }) {
  const sizeControlName = `preview-size-${project.slug}`;
  const fullscreenControlId = `preview-fullscreen-${project.slug}`;

  return (
    <section aria-label={`${project.name} website preview`} className="preview-section">
      <div className="preview-section__heading">
        <div>
          <span className="eyebrow">WEBSITE PREVIEW</span>
          <p>{project.previewType === "bundled" ? "Included with this portfolio · not a production domain" : "No hosted website was supplied"}</p>
        </div>
        {project.previewUrl && (
          <a
            className="text-link"
            href={project.previewUrl}
            rel="noopener noreferrer"
            target="_blank"
          >
            Open in new tab <ArrowUpRight aria-hidden="true" size={15} />
          </a>
        )}
      </div>

      {project.previewUrl ? (
        <>
          <div className="preview-toolbar">
            <div className="preview-toolbar__modes" role="group" aria-label="Preview size">
              <label className="preview-mode">
                <input className="preview-size-input" defaultChecked name={sizeControlName} type="radio" value="wide" />
                <span className="preview-mode__label"><Monitor aria-hidden="true" size={15} /> Wide</span>
              </label>
              <label className="preview-mode">
                <input className="preview-size-input" name={sizeControlName} type="radio" value="narrow" />
                <span className="preview-mode__label"><Smartphone aria-hidden="true" size={15} /> Narrow</span>
              </label>
            </div>
            <label className="preview-fullscreen" htmlFor={fullscreenControlId}>
              <input className="preview-fullscreen-input" id={fullscreenControlId} type="checkbox" />
              <span className="preview-fullscreen__enter"><Maximize2 aria-hidden="true" size={15} /> Full screen</span>
              <span className="preview-fullscreen__exit"><Minimize2 aria-hidden="true" size={15} /> Exit full screen</span>
            </label>
          </div>

          <div className="preview-stage">
            <div className="preview-browserbar">
              <div className="preview-browserbar__lights"><i /><i /><i /></div>
              <span>{project.previewType === "bundled" ? "local portfolio preview" : "website preview"}</span>
              <span className="preview-browserbar__secure">PREVIEW</span>
              <label className="preview-exit-fullscreen" htmlFor={fullscreenControlId}>Exit full screen</label>
            </div>
            <iframe
              allow="fullscreen"
              className="preview-iframe"
              loading="lazy"
              referrerPolicy="no-referrer"
              sandbox="allow-scripts allow-forms allow-popups allow-popups-to-escape-sandbox"
              src={project.previewUrl}
              title={`${project.name} website preview`}
            />
          </div>
        </>
      ) : (
        <div className="preview-unavailable">
          <div aria-hidden="true" className="preview-unavailable__mark">{project.mark}</div>
          <div>
            <strong>Preview not available yet</strong>
            <p>{project.previewNote}</p>
          </div>
        </div>
      )}

      <p className="preview-note">{project.previewNote}</p>
    </section>
  );
}