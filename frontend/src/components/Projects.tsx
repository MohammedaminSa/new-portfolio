import { useMemo, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import type { Project } from '../data/portfolio';
import { ProjectDrawer } from './ProjectDrawer';

type FilterOption = 'All' | 'Web' | 'Mobile' | 'Backend' | 'In Development';

const FILTER_OPTIONS: FilterOption[] = [
  'All',
  'Web',
  'Mobile',
  'Backend',
  'In Development'
];

function StatusBadge({ status }: { status: Project['status'] }) {
  if (status === 'In Development') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#5EEAD4]/25 bg-[#5EEAD4]/[0.07] px-2.5 py-0.5 font-mono text-[11px] text-[#5EEAD4]">
        <span className="h-1.5 w-1.5 rounded-full bg-[#5EEAD4]" aria-hidden="true" />
        In Development
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-full border border-white/[0.08] bg-white/[0.03] px-2.5 py-0.5 font-mono text-[11px] text-[#9BA3B0]">
      {status}
    </span>
  );
}

function ProjectTags({ project }: { project: Project }) {
  const tags = project.stack.length > 0 ? project.stack : project.focusAreas;
  const isStack = project.stack.length > 0;

  return (
    <div className="flex flex-wrap gap-2">
      {tags.map((tag) => (
        <span
          key={tag}
          className={`rounded border px-2.5 py-1 font-mono text-[11px] ${
            isStack
              ? 'border-white/[0.12] bg-[#16191F] text-[#D0D5DD]'
              : 'border-white/[0.07] bg-transparent text-[#9BA3B0]'
          }`}
        >
          {tag}
        </span>
      ))}
    </div>
  );
}

export function Projects() {
  const {
    data: { projects: PROJECTS }
  } = usePortfolio();
  const [activeFilter, setActiveFilter] = useState<FilterOption>('All');
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  const filteredProjects = useMemo(() => {
    if (activeFilter === 'All') return PROJECTS;
    if (activeFilter === 'In Development') {
      return PROJECTS.filter((project) => project.status === 'In Development');
    }
    return PROJECTS.filter((project) => project.category === activeFilter);
  }, [PROJECTS, activeFilter]);

  const featuredProject =
    activeFilter === 'All'
      ? filteredProjects.find((project) => project.featured)
      : undefined;

  const gridProjects = featuredProject
    ? filteredProjects.filter((project) => project.id !== featuredProject.id)
    : filteredProjects;

  return (
    <section
      id="projects"
      className="border-b border-white/[0.08] py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-6xl px-6 lg:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#5EEAD4]">
              01 / Selected Work
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-[-0.03em] text-[#F2F4F7] sm:text-4xl">
              Featured Projects
            </h2>
            <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-[#9BA3B0]">
              Systems spanning construction operations, mobile exam preparation,
              structured Go APIs, and hospitality/business management.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter projects by domain"
            className="flex flex-wrap gap-1.5"
          >
            {FILTER_OPTIONS.map((option) => {
              const isActive = activeFilter === option;
              return (
                <button
                  key={option}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveFilter(option)}
                  className={`rounded-md border px-3 py-1.5 font-mono text-xs transition-colors ${
                    isActive
                      ? 'border-white/[0.24] bg-white/[0.08] text-[#F2F4F7]'
                      : 'border-white/[0.07] bg-transparent text-[#9BA3B0] hover:border-white/[0.15] hover:text-[#F2F4F7]'
                  }`}
                >
                  {option}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-12 space-y-5">
          {featuredProject && (
            <article className="group rounded-lg border border-white/[0.1] bg-[#111317] transition-colors hover:border-white/[0.22]">
              <button
                type="button"
                onClick={() => setSelectedProject(featuredProject)}
                className="grid w-full gap-8 p-6 text-left sm:p-8 lg:grid-cols-12 lg:items-center"
              >
                <div className="lg:col-span-8">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-mono text-xs text-[#6E7787]">
                      {featuredProject.index}
                    </span>
                    <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#9BA3B0]">
                      {featuredProject.categoryLabel}
                    </span>
                    <StatusBadge status={featuredProject.status} />
                  </div>

                  <h3 className="mt-4 text-2xl font-semibold tracking-[-0.025em] text-[#F2F4F7] sm:text-3xl">
                    {featuredProject.title}
                    <span className="ml-2.5 text-lg font-normal text-[#9BA3B0] sm:text-xl">
                      — {featuredProject.subtitle}
                    </span>
                  </h3>

                  <p className="mt-3.5 max-w-2xl text-[15px] leading-relaxed text-[#9BA3B0]">
                    {featuredProject.summary}
                  </p>

                  <div className="mt-6">
                    <ProjectTags project={featuredProject} />
                  </div>
                </div>

                <div className="flex flex-col justify-between gap-6 border-t border-white/[0.08] pt-6 lg:col-span-4 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#6E7787]">
                      Scope Highlights
                    </p>
                    <ul className="mt-3 space-y-2 text-sm text-[#9BA3B0]">
                      <li className="flex items-start gap-2">
                        <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#5EEAD4]" />
                        <span>Multi-project &amp; workforce coordination</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#5EEAD4]" />
                        <span>Materials, resources &amp; site operations</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#5EEAD4]" />
                        <span>Software Engineering graduation project</span>
                      </li>
                    </ul>
                  </div>

                  <span className="inline-flex items-center gap-1.5 text-sm font-medium text-[#F2F4F7] transition-colors group-hover:text-[#5EEAD4]">
                    Inspect project notes
                    <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </span>
                </div>
              </button>
            </article>
          )}

          <div className="grid gap-5 md:grid-cols-2">
            {gridProjects.map((project) => (
              <article
                key={project.id}
                className="group flex rounded-lg border border-white/[0.08] bg-[#111317] transition-colors hover:border-white/[0.2]"
              >
                <button
                  type="button"
                  onClick={() => setSelectedProject(project)}
                  className="flex w-full flex-col justify-between p-6 text-left sm:p-7"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span className="font-mono text-xs text-[#6E7787]">
                          {project.index}
                        </span>
                        <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#9BA3B0]">
                          {project.categoryLabel}
                        </span>
                      </div>
                      {project.status === 'In Development' && (
                        <StatusBadge status={project.status} />
                      )}
                    </div>

                    <h3 className="mt-4 text-xl font-semibold tracking-[-0.02em] text-[#F2F4F7]">
                      {project.title}
                    </h3>
                    <p className="mt-1 text-sm text-[#6E7787]">{project.subtitle}</p>

                    <p className="mt-4 text-[14.5px] leading-relaxed text-[#9BA3B0]">
                      {project.summary}
                    </p>
                  </div>

                  <div className="mt-7 flex flex-col gap-5">
                    <ProjectTags project={project} />
                    <div className="flex items-center justify-between border-t border-white/[0.06] pt-4">
                      <span className="font-mono text-[11px] uppercase tracking-[0.1em] text-[#6E7787]">
                        {project.stack.length > 0 ? 'Confirmed Stack' : 'Domain Focus'}
                      </span>
                      <span className="inline-flex items-center gap-1 text-sm font-medium text-[#D0D5DD] transition-colors group-hover:text-[#5EEAD4]">
                        Details
                        <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                      </span>
                    </div>
                  </div>
                </button>
              </article>
            ))}
          </div>
        </div>
      </div>

      <ProjectDrawer
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </section>
  );
}
