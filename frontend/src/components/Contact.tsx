import { useState } from 'react';
import { ArrowUpRight, Check, Copy, Github, Linkedin, Mail } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';

export function Contact() {
  const {
    data: { profile: PROFILE }
  } = usePortfolio();
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback for restricted clipboard contexts
      const textArea = document.createElement('textarea');
      textArea.value = PROFILE.email;
      textArea.style.position = 'fixed';
      textArea.style.opacity = '0';
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <section id="contact" className="py-20 sm:py-24 lg:py-28">
      <div className="mx-auto max-w-6xl px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-6">
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#5EEAD4]">
              04 / Contact
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-[-0.03em] text-[#F2F4F7] sm:text-4xl">
              Let&apos;s build something meaningful.
            </h2>
            <p className="mt-4 max-w-lg text-[15.5px] leading-relaxed text-[#9BA3B0]">
              Open to software engineering opportunities, technical collaboration,
              and discussions around full-stack web, mobile applications, and
              applied AI projects.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href={`mailto:${PROFILE.email}`}
                className="inline-flex items-center gap-2 rounded-md bg-[#F2F4F7] px-5 py-2.5 text-sm font-medium text-[#0B0C0E] transition-colors hover:bg-white"
              >
                <Mail className="h-4 w-4" />
                Send Email
              </a>
              <button
                type="button"
                onClick={handleCopyEmail}
                className="inline-flex items-center gap-2 rounded-md border border-white/[0.14] bg-[#111317] px-4 py-2.5 font-mono text-xs text-[#D0D5DD] transition-colors hover:border-white/[0.28] hover:text-[#F2F4F7]"
                aria-live="polite"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#5EEAD4]" />
                    Copied address
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5 text-[#6E7787]" />
                    {PROFILE.email}
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 lg:col-start-8">
            <div className="divide-y divide-white/[0.08] rounded-lg border border-white/[0.08] bg-[#111317]">
              <a
                href={`mailto:${PROFILE.email}`}
                className="group flex items-center justify-between px-5 py-4 transition-colors hover:bg-[#16191F]"
              >
                <div className="flex items-center gap-3.5">
                  <Mail className="h-4 w-4 text-[#6E7787] transition-colors group-hover:text-[#5EEAD4]" />
                  <div>
                    <p className="text-sm font-medium text-[#F2F4F7]">Email</p>
                    <p className="font-mono text-xs text-[#9BA3B0]">
                      {PROFILE.email}
                    </p>
                  </div>
                </div>
                <ArrowUpRight className="h-4 w-4 text-[#6E7787] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#F2F4F7]" />
              </a>

              <a
                href={PROFILE.github}
                target="_blank"
                rel="noreferrer"
                className="group flex items-center justify-between px-5 py-4 transition-colors hover:bg-[#16191F]"
              >
                <div className="flex items-center gap-3.5">
                  <Github className="h-4 w-4 text-[#6E7787] transition-colors group-hover:text-[#5EEAD4]" />
                  <div>
                    <p className="text-sm font-medium text-[#F2F4F7]">GitHub</p>
                    <p className="font-mono text-xs text-[#9BA3B0]">
                      github.com/{PROFILE.githubHandle}
                    </p>
                  </div>
                </div>
                <ArrowUpRight className="h-4 w-4 text-[#6E7787] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#F2F4F7]" />
              </a>

              <a
                href={PROFILE.linkedin}
                target="_blank"
                rel="noreferrer"
                className="group flex items-center justify-between px-5 py-4 transition-colors hover:bg-[#16191F]"
              >
                <div className="flex items-center gap-3.5">
                  <Linkedin className="h-4 w-4 text-[#6E7787] transition-colors group-hover:text-[#5EEAD4]" />
                  <div>
                    <p className="text-sm font-medium text-[#F2F4F7]">LinkedIn</p>
                    <p className="font-mono text-xs text-[#9BA3B0]">
                      in/{PROFILE.linkedinHandle}
                    </p>
                  </div>
                </div>
                <ArrowUpRight className="h-4 w-4 text-[#6E7787] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#F2F4F7]" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
