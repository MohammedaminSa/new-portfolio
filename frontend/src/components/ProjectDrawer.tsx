import { useEffect, useRef } from 'react';
import { ArrowUpRight, Github, Mail, X } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import type { Project } from '../data/portfolio';

interface ProjectDrawerProps {
  project: Project | null;
  onClose: () => void;
}

export function ProjectDrawer({ project, onClose }: ProjectDrawerProps) {
  const {
    data: { profile: PROFILE }
  } = usePortfolio();
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!project) return;

    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', handleKeyDown);
      previousFocusRef.current?.focus();
    };
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-[2px]"
      onClick={onClose}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-drawer-title"
        onClick={(event) => event.stopPropagation()}
        className="flex h-full w-full max-w-xl flex-col overflow-y-auto border-l border-white/[0.1] bg-[#0F1115] shadow-2xl"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-white/[0.08] bg-[#0F1115]/95 px-6 py-4 backdrop-blur-sm sm:px-8">
          <div className="flex items-center gap-2.5 font-mono text-xs uppercase tracking-[0.12em] text-[#9BA3B0]">
            <span className="text-[#6E7787]">{project.index}</span>
            <span aria-hidden="true">/</span>
            <span>{project.category}</span>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close project details"
            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-white/[0.1] text-[#9BA3B0] transition-colors hover:border-white/[0.24] hover:text-[#F2F4F7]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-8 px-6 py-8 sm:px-8">
          <header>
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#5EEAD4]">
                {project.categoryLabel}
              </span>
              {project.status === 'In Development' && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#5EEAD4]/25 bg-[#5EEAD4]/[0.07] px-2.5 py-0.5 font-mono text-[11px] text-[#5EEAD4]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#5EEAD4]" />
                  In Development
                </span>
              )}
            </div>

            <h2
              id="project-drawer-title"
              className="mt-3 text-2xl font-semibold tracking-[-0.025em] text-[#F2F4F7] sm:text-3xl"
            >
              {project.title}
            </h2>
            <p className="mt-1 text-base text-[#9BA3B0]">{project.subtitle}</p>
          </header>

          <section className="space-y-2.5">
            <h3 className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#6E7787]">
              Problem Context
            </h3>
            <p className="text-[15px] leading-relaxed text-[#D0D5DD]">
              {project.problem}
            </p>
          </section>

          <section className="space-y-2.5">
            <h3 className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#6E7787]">
              Solution Overview
            </h3>
            <p className="text-[15px] leading-relaxed text-[#D0D5DD]">
              {project.solution}
            </p>
          </section>

          <section className="space-y-3">
            <h3 className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#6E7787]">
              Architecture &amp; Engineering Focus
            </h3>
            <ul className="space-y-2.5 border-l border-white/[0.08] pl-4">
              {project.architectureNotes.map((note) => (
                <li
                  key={note}
                  className="text-[14.5px] leading-relaxed text-[#9BA3B0]"
                >
                  {note}
                </li>
              ))}
            </ul>
          </section>

          {project.stack.length > 0 ? (
            <section className="space-y-3">
              <h3 className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#6E7787]">
                Technologies Used
              </h3>
              <div className="flex flex-wrap gap-2">
                {project.stack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded border border-white/[0.12] bg-[#16191F] px-3 py-1 font-mono text-xs text-[#F2F4F7]"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </section>
          ) : (
            <section className="space-y-3">
              <h3 className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#6E7787]">
                Focus Areas
              </h3>
              <div className="flex flex-wrap gap-2">
                {project.focusAreas.map((area) => (
                  <span
                    key={area}
                    className="rounded border border-white/[0.08] bg-white/[0.02] px-3 py-1 font-mono text-xs text-[#D0D5DD]"
                  >
                    {area}
                  </span>
                ))}
              </div>
            </section>
          )}
        </div>

        <footer className="sticky bottom-0 flex flex-wrap items-center gap-3 border-t border-white/[0.08] bg-[#0F1115]/95 px-6 py-4 backdrop-blur-sm sm:px-8">
          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-md bg-[#F2F4F7] px-4 py-2 text-sm font-medium text-[#0B0C0E] transition-colors hover:bg-white"
            >
              Live Demo
              <ArrowUpRight className="h-4 w-4" />
            </a>
          )}
          <a
            href={project.repoUrl ?? PROFILE.github}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-md border border-white/[0.14] bg-[#16191F] px-4 py-2 text-sm font-medium text-[#F2F4F7] transition-colors hover:border-white/[0.28]"
          >
            <Github className="h-4 w-4" />
            {project.repoUrl ? 'View Repository' : 'GitHub Profile'}
          </a>
          <a
            href={`mailto:${PROFILE.email}?subject=${encodeURIComponent(
              `Inquiry regarding ${project.title}`
            )}`}
            className="inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm text-[#9BA3B0] transition-colors hover:text-[#5EEAD4]"
          >
            <Mail className="h-4 w-4" />
            Ask about this project
          </a>
        </footer>
      </div>
    </div>
  );
}
