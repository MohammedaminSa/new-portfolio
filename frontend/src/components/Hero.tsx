import { ArrowDownRight, ArrowUpRight, Mail } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';

export function Hero() {
  const {
    data: { profile: PROFILE }
  } = usePortfolio();
  return (
    <section
      id="top"
      className="relative overflow-hidden border-b border-white/[0.08] pb-20 pt-16 sm:pb-24 sm:pt-24 lg:pb-28 lg:pt-28"
    >
      <div className="hero-grid pointer-events-none absolute inset-0" aria-hidden="true" />

      <div className="relative mx-auto max-w-6xl px-6 lg:px-8">
        <div className="grid gap-14 lg:grid-cols-12 lg:items-end lg:gap-10">
          <div className="lg:col-span-7">
            <p className="mb-6 flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-xs uppercase tracking-[0.14em] text-[#9BA3B0]">
              <span
                className="inline-block h-1.5 w-1.5 rounded-full bg-[#5EEAD4]"
                aria-hidden="true"
              />
              <span>{PROFILE.role}</span>
              <span className="text-[#6E7787]" aria-hidden="true">
                /
              </span>
              <span>{PROFILE.location}</span>
              <span className="text-[#6E7787]" aria-hidden="true">
                /
              </span>
              <span>{PROFILE.university}</span>
            </p>

            <h1 className="text-4xl font-semibold tracking-[-0.035em] text-[#F2F4F7] sm:text-5xl lg:text-[3.5rem] lg:leading-[1.08]">
              {PROFILE.name}
            </h1>

            <p className="mt-5 max-w-xl text-xl font-normal leading-snug tracking-[-0.015em] text-[#D0D5DD] sm:text-2xl">
              {PROFILE.headline}
            </p>

            <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-[#9BA3B0] sm:text-base">
              {PROFILE.heroBio}
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-3.5">
              <a
                href="#projects"
                className="inline-flex items-center gap-2 rounded-md bg-[#F2F4F7] px-5 py-2.5 text-sm font-medium text-[#0B0C0E] transition-colors hover:bg-white"
              >
                View Projects
                <ArrowDownRight className="h-4 w-4" />
              </a>
              <a
                href="#contact"
                className="inline-flex items-center gap-2 rounded-md border border-white/[0.14] bg-[#111317] px-5 py-2.5 text-sm font-medium text-[#F2F4F7] transition-colors hover:border-white/[0.28] hover:bg-[#16191F]"
              >
                Get in Touch
              </a>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2.5 text-sm text-[#9BA3B0]">
              <a
                href={PROFILE.github}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 transition-colors hover:text-[#F2F4F7]"
              >
                GitHub
                <ArrowUpRight className="h-3.5 w-3.5 text-[#6E7787]" />
              </a>
              <a
                href={PROFILE.linkedin}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 transition-colors hover:text-[#F2F4F7]"
              >
                LinkedIn
                <ArrowUpRight className="h-3.5 w-3.5 text-[#6E7787]" />
              </a>
              <a
                href={`mailto:${PROFILE.email}`}
                className="inline-flex items-center gap-1.5 font-mono text-xs text-[#9BA3B0] transition-colors hover:text-[#5EEAD4]"
              >
                <Mail className="h-3.5 w-3.5 text-[#6E7787]" />
                {PROFILE.email}
              </a>
            </div>
          </div>

          <aside
            aria-label="Engineering summary"
            className="lg:col-span-5 lg:pl-6"
          >
            <div className="rounded-lg border border-white/[0.08] bg-[#111317]/80">
              <div className="flex items-center justify-between border-b border-white/[0.08] px-5 py-3">
                <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#6E7787]">
                  Profile Index
                </span>
                <span className="font-mono text-[11px] text-[#5EEAD4]">
                  B.Sc. Track
                </span>
              </div>
              <dl className="divide-y divide-white/[0.06]">
                {PROFILE.overviewLedger.map((entry) => (
                  <div
                    key={entry.label}
                    className="grid grid-cols-1 gap-1 px-5 py-3.5 sm:grid-cols-12 sm:items-baseline sm:gap-3"
                  >
                    <dt className="font-mono text-[11px] uppercase tracking-[0.1em] text-[#6E7787] sm:col-span-4">
                      {entry.label}
                    </dt>
                    <dd className="text-sm text-[#D0D5DD] sm:col-span-8">
                      {entry.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
