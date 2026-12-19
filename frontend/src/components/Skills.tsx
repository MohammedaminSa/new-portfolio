import { usePortfolio } from '../context/PortfolioContext';

export function Skills() {
  const {
    data: { skillGroups: SKILL_GROUPS }
  } = usePortfolio();
  return (
    <section
      id="skills"
      className="border-b border-white/[0.08] py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-6xl px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#5EEAD4]">
            02 / Capabilities
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-[-0.03em] text-[#F2F4F7] sm:text-4xl">
            Technical Stack
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-[#9BA3B0]">
            Core technologies and engineering disciplines across frontend, backend
            APIs, mobile development, data storage, and applied machine learning.
          </p>
        </div>

        <div className="mt-12 grid gap-px overflow-hidden rounded-lg border border-white/[0.08] bg-white/[0.08] sm:grid-cols-2 lg:grid-cols-3">
          {SKILL_GROUPS.map((group) => (
            <div
              key={group.index}
              className="flex flex-col justify-between bg-[#0E1014] p-6 transition-colors hover:bg-[#111318] sm:p-7"
            >
              <div>
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-semibold tracking-[-0.015em] text-[#F2F4F7]">
                    {group.title}
                  </h3>
                  <span className="font-mono text-[11px] text-[#6E7787]">
                    {group.index}
                  </span>
                </div>

                <p className="mt-2.5 text-sm leading-relaxed text-[#9BA3B0]">
                  {group.description}
                </p>
              </div>

              <ul className="mt-6 flex flex-wrap gap-2">
                {group.items.map((item) => (
                  <li
                    key={item}
                    className="rounded border border-white/[0.08] bg-[#16191F]/80 px-2.5 py-1 font-mono text-[11.5px] text-[#D0D5DD]"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
