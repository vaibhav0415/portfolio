import { CopyButton } from "./components/CopyButton";
import { ExternalLink } from "./components/ExternalLink";
import { ProjectSheet } from "./components/ProjectSheet";
import { Sheet } from "./components/Sheet";
import { TagList } from "./components/TagList";
import { certifications, profile, skillGroups, timeline } from "./data/profile";
import { projects } from "./data/projects";
import { useTheme } from "./hooks/useTheme";
import { Backdrop } from "./scene/Backdrop";
import { prefersReducedMotion, supportsWebGL } from "./scene/support";

const links = ["about", "skills", "projects", "experience", "certifications", "contact"];
const button = "rounded-sm border border-border px-5 py-3 font-medium hover:border-accent";
const primaryButton = "rounded-sm bg-accent px-5 py-3 font-medium text-background hover:opacity-90";

export default function App() {
  const { dark, toggle } = useTheme();

  return (
    <>
      <Backdrop dark={dark} />

      <header className="sticky top-0 z-10 border-b border-border bg-background/85 backdrop-blur">
        <nav aria-label="Main" className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-6 py-3">
          <a href="#top" aria-label="Back to top">
            <img src="/icon.svg" alt="" width={36} height={36} />
          </a>
          <ul className="order-last flex w-full flex-wrap justify-center gap-x-4 gap-y-1 font-mono text-xs uppercase md:order-none md:w-auto">
            {links.map((link) => (
              <li key={link}>
                <a href={`#${link}`} className="text-muted hover:text-accent">
                  {link}
                </a>
              </li>
            ))}
          </ul>
          <button type="button" onClick={toggle} aria-label="Toggle light and dark theme" className="rounded-sm border border-border px-3 py-1 hover:border-accent">
            {dark ? "☀" : "☾"}
          </button>
        </nav>
      </header>

      <main id="top" className="mx-auto max-w-6xl px-6">
        <section className="flex min-h-[85vh] flex-col justify-center py-16">
          <div className="max-w-xl space-y-6">
            {profile.photo && (
              <img src={profile.photo} alt={profile.name} width={96} height={96} className="size-24 rounded-sm border-2 border-accent" />
            )}
            <p className="font-mono text-sm text-highlight uppercase">{profile.role}</p>
            <h1 className="text-5xl font-extrabold tracking-tight sm:text-7xl">{profile.name}</h1>
            <p className="text-lg text-muted">{profile.tagline}</p>
            <div className="flex flex-wrap gap-3">
              <a href="#projects" className={primaryButton}>View projects</a>
              {profile.resumeUrl && (
                <ExternalLink href={profile.resumeUrl} className={button}>Résumé ↗</ExternalLink>
              )}
            </div>
            <p className="font-mono text-xs text-muted">Fig. 0: client → API gateway → function → database.
              {/* Only invite scrolling when there is a drawing that moves. */}
              {supportsWebGL() && !prefersReducedMotion() && " Scroll to inspect."}
            </p>
          </div>
        </section>

        <Sheet id="about" number={1} title="About">
          <div className="sheet max-w-2xl space-y-4 p-6 text-muted">
            {profile.about.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </Sheet>

        <Sheet id="skills" number={2} title="Bill of materials">
          <dl className="sheet max-w-3xl divide-y divide-border">
            {skillGroups.map(({ title, skills }) => (
              <div key={title} className="grid gap-3 p-4 sm:grid-cols-[13rem_1fr]">
                <dt className="font-mono text-sm text-accent uppercase">{title}</dt>
                <dd>
                  <TagList label={title} tags={skills} />
                </dd>
              </div>
            ))}
          </dl>
        </Sheet>

        <Sheet id="projects" number={3} title="Projects">
          <div className="space-y-8">
            {projects.map((project, index) => (
              <ProjectSheet key={project.title} project={project} figure={index + 1} />
            ))}
          </div>
        </Sheet>

        <Sheet id="experience" number={4} title="Revision history">
          <ol className="max-w-3xl space-y-4">
            {timeline.map(({ title, place, period, detail }) => (
              <li key={`${title}-${period}`} className="sheet p-5">
                <p className="font-mono text-xs text-highlight">{period}</p>
                <h3 className="mt-1 text-lg font-semibold">{title}</h3>
                <p>{place}</p>
                <p className="text-sm text-muted">{detail}</p>
              </li>
            ))}
          </ol>
        </Sheet>

        <Sheet id="certifications" number={5} title="Certifications">
          <ul className="grid gap-5 sm:grid-cols-3">
            {certifications.map(({ title, issuer, url }) => (
              <li key={url}>
                <ExternalLink href={url} className="sheet flex h-full flex-col gap-2 p-5 hover:border-accent">
                  <span className="font-mono text-xs text-muted uppercase">{issuer}</span>
                  <span className="font-semibold">{title}</span>
                  <span className="mt-auto text-sm text-accent">View certificate ↗</span>
                </ExternalLink>
              </li>
            ))}
          </ul>
        </Sheet>

        <Sheet id="contact" number={6} title="Get in touch">
          <div className="sheet space-y-6 p-8">
            <p className="max-w-md text-muted">Have a role or a project in mind? Send me an email.</p>
            <div className="flex flex-wrap gap-3">
              <a href={`mailto:${profile.email}`} className={`${primaryButton} break-all`}>{profile.email}</a>
              <CopyButton text={profile.email} label="Copy email" />
            </div>
            <ul className="flex flex-wrap gap-5 font-mono text-sm">
              {profile.links.map(({ label, url }) => (
                <li key={label}>
                  <ExternalLink href={url} className="hover:text-accent">{label} ↗</ExternalLink>
                </li>
              ))}
            </ul>
          </div>
        </Sheet>
      </main>

      <footer className="border-t border-border py-6 text-center font-mono text-xs text-muted">
        Drawn by {profile.name}
      </footer>
    </>
  );
}
