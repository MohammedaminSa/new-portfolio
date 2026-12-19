import { ArrowUp, Lock } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';

interface FooterProps {
  onOpenAdmin?: () => void;
}

export function Footer({ onOpenAdmin }: FooterProps) {
  const {
    data: { profile }
  } = usePortfolio();
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-white/[0.08] py-8">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-6 sm:flex-row sm:items-center lg:px-8">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#6E7787]">
          <span>
            © {year} {profile.name}
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-mono">React · Go · PostgreSQL</span>
        </div>

        <div className="flex items-center gap-5">
          {onOpenAdmin && (
            <button
              type="button"
              onClick={onOpenAdmin}
              className="inline-flex items-center gap-1.5 font-mono text-xs text-[#6E7787] transition-colors hover:text-[#D0D5DD]"
            >
              <Lock className="h-3 w-3" />
              Admin
            </button>
          )}
          <a
            href="#top"
            className="inline-flex items-center gap-1.5 font-mono text-xs text-[#9BA3B0] transition-colors hover:text-[#F2F4F7]"
          >
            Back to top
            <ArrowUp className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </footer>
  );
}
