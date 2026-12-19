import { usePortfolio } from '../context/PortfolioContext';

export function About() {
  const {
    data: { profile: PROFILE, principles: PRINCIPLES }
  } = usePortfolio();

  const PROFILE_FACTS = [
    { label: 'Name', value: PROFILE.name },
    { label: 'Location', value: PROFILE.location },
    { label: 'University', value: PROFILE.university },
    { label: 'Discipline', value: PROFILE.degree },
    { label: 'Focus', value: 'Full-Stack · Mobile · AI/ML' }
  ];
  return (
    <section
      id="about"
      className="border-b border-white/[0.08] py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-6xl px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#5EEAD4]">
              03 / Profile
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-[-0.03em] text-[#F2F4F7] sm:text-4xl">
              About Me
            </h2>

            <dl className="mt-8 divide-y divide-white/[0.08] rounded-lg border border-white/[0.08] bg-[#111317]">
              {PROFILE_FACTS.map((fact) => (
                <div
                  key={fact.label}
                  className="flex items-baseline justify-between gap-4 px-5 py-3.5 text-sm"
                >
                  <dt className="font-mono text-[11px] uppercase tracking-[0.1em] text-[#6E7787]">
                    {fact.label}
                  </dt>
                  <dd className="text-right text-[#D0D5DD]">{fact.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="space-y-5 lg:col-span-7 lg:pt-8">
            {PROFILE.aboutParagraphs.map((paragraph) => (
              <p
                key={paragraph}
                className="text-[15.5px] leading-[1.75] text-[#9BA3B0]"
              >
                {paragraph}
              </p>
            ))}
          </div>
        </div>

        <div className="mt-16 grid gap-8 border-t border-white/[0.08] pt-12 md:grid-cols-3 md:gap-10">
          {PRINCIPLES.map((principle) => (
            <div key={principle.index}>
              <span className="font-mono text-xs text-[#6E7787]">
                {principle.index}
              </span>
              <h3 className="mt-2.5 text-base font-semibold tracking-[-0.015em] text-[#F2F4F7]">
                {principle.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#9BA3B0]">
                {principle.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
