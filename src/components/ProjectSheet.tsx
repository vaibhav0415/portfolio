import type { Project } from "../data/types";
import { ExternalLink } from "./ExternalLink";
import { LivePreview } from "./LivePreview";
import { TagList } from "./TagList";

export function ProjectSheet({ project, figure }: { project: Project; figure: number }) {
  const { title, description, highlights, tech, codeUrl, demoUrl } = project;

  return (
    <article className="sheet grid gap-6 p-6 md:grid-cols-2">
      <div className="flex flex-col gap-4">
        <p className="font-mono text-xs text-muted">FIG. {figure}</p>
        <h3 className="text-2xl font-bold">{title}</h3>
        <p className="text-muted">{description}</p>
        <ul className="space-y-1 text-sm">
          {highlights.map((highlight) => (
            <li key={highlight} className="flex gap-2">
              <span aria-hidden className="text-highlight">▸</span>
              {highlight}
            </li>
          ))}
        </ul>
        <TagList label={`${title} technologies`} tags={tech} />
        <div className="mt-auto flex gap-5 font-medium text-accent">
          <ExternalLink href={codeUrl} className="hover:underline">
            Code<span className="sr-only"> for {title}</span> ↗
          </ExternalLink>
          {demoUrl && (
            <ExternalLink href={demoUrl} className="hover:underline">
              Live demo<span className="sr-only"> of {title}</span> ↗
            </ExternalLink>
          )}
        </div>
      </div>
      {demoUrl && <LivePreview title={title} url={demoUrl} />}
    </article>
  );
}
