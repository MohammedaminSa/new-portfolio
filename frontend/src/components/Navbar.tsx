import { useEffect, useState } from 'react';
import { Github, Linkedin, Menu, X } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';

const NAV_LINKS = [
  { label: 'Projects', href: '#projects' },
  { label: 'Skills', href: '#skills' },
  { label: 'About', href: '#about' },
  { label: 'Contact', href: '#contact' }
];

export function Navbar() {
  const {
    data: { profile: PROFILE }
  } = usePortfolio();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 12);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [menuOpen]);

  return (
    <header
      className={`sticky top-0 z-40 w-full transition-colors duration-200 ${
        scrolled || menuOpen
          ? 'border-b border-white/[0.08] bg-[#0B0C0E]/90 backdrop-blur-md'
          : 'border-b border-transparent bg-transparent'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6 lg:px-8">
        <a
          href="#top"
          className="group flex items-center gap-3 text-sm font-medium text-[#F2F4F7] transition-opacity hover:opacity-90"
          aria-label={`${PROFILE.name} — Back to top`}
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-md border border-white/[0.14] bg-[#111317] font-mono text-xs font-medium tracking-tight text-[#F2F4F7] transition-colors group-hover:border-[#5EEAD4]/50 group-hover:text-[#5EEAD4]">
            {PROFILE.shortMark}
          </span>
          <span className="hidden sm:inline">{PROFILE.name}</span>
        </a>

        <nav aria-label="Primary navigation" className="hidden items-center gap-8 md:flex">
          <ul className="flex items-center gap-7">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  className="text-sm text-[#9BA3B0] transition-colors hover:text-[#F2F4F7]"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>

          <div className="h-4 w-px bg-white/[0.1]" aria-hidden="true" />

          <div className="flex items-center gap-3">
            <a
              href={PROFILE.github}
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub profile"
              className="rounded-md p-1.5 text-[#9BA3B0] transition-colors hover:bg-white/[0.06] hover:text-[#F2F4F7]"
            >
              <Github className="h-4 w-4" />
            </a>
            <a
              href={PROFILE.linkedin}
              target="_blank"
              rel="noreferrer"
              aria-label="LinkedIn profile"
              className="rounded-md p-1.5 text-[#9BA3B0] transition-colors hover:bg-white/[0.06] hover:text-[#F2F4F7]"
            >
              <Linkedin className="h-4 w-4" />
            </a>
          </div>
        </nav>

        <button
          type="button"
          className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-white/[0.1] text-[#9BA3B0] transition-colors hover:border-white/[0.2] hover:text-[#F2F4F7] md:hidden"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-controls="mobile-nav"
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
        >
          {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {menuOpen && (
        <div
          id="mobile-nav"
          className="border-t border-white/[0.08] bg-[#0B0C0E] px-6 pb-6 pt-4 md:hidden"
        >
          <ul className="space-y-1">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className="block rounded-md px-3 py-2.5 text-sm text-[#9BA3B0] transition-colors hover:bg-white/[0.05] hover:text-[#F2F4F7]"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex items-center gap-4 border-t border-white/[0.08] px-3 pt-4">
            <a
              href={PROFILE.github}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 text-sm text-[#9BA3B0] transition-colors hover:text-[#F2F4F7]"
            >
              <Github className="h-4 w-4" />
              GitHub
            </a>
            <a
              href={PROFILE.linkedin}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 text-sm text-[#9BA3B0] transition-colors hover:text-[#F2F4F7]"
            >
              <Linkedin className="h-4 w-4" />
              LinkedIn
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
