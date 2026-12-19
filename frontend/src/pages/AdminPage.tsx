import { useState, type ReactNode } from 'react';
import {
  ArrowLeft,
  Compass,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  ShieldCheck,
  UserCircle2,
  Wrench
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { usePortfolio } from '../context/PortfolioContext';
import { AdminLogin } from '../components/admin/AdminLogin';
import { ProfileEditor } from '../components/admin/ProfileEditor';
import { ProjectsEditor } from '../components/admin/ProjectsEditor';
import { SkillsEditor } from '../components/admin/SkillsEditor';
import { PrinciplesEditor } from '../components/admin/PrinciplesEditor';
import { SecurityPanel } from '../components/admin/SecurityPanel';

type AdminTab = 'overview' | 'projects' | 'skills' | 'profile' | 'principles' | 'security';

const TABS: { id: AdminTab; label: string; icon: ReactNode }[] = [
  { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="h-4 w-4" /> },
  { id: 'projects', label: 'Projects', icon: <FolderKanban className="h-4 w-4" /> },
  { id: 'skills', label: 'Skills', icon: <Wrench className="h-4 w-4" /> },
  { id: 'profile', label: 'Profile & About', icon: <UserCircle2 className="h-4 w-4" /> },
  { id: 'principles', label: 'Principles', icon: <Compass className="h-4 w-4" /> },
  { id: 'security', label: 'Security', icon: <ShieldCheck className="h-4 w-4" /> }
];

interface AdminPageProps {
  onBack: () => void;
}

export function AdminPage({ onBack }: AdminPageProps) {
  const { user, loading, logout } = useAuth();
  const { data, source } = usePortfolio();
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0B0C0E] text-sm text-[#9BA3B0]">
        Checking session...
      </div>
    );
  }

  if (!user) {
    return <AdminLogin onBack={onBack} />;
  }

  return (
    <div className="min-h-screen bg-[#0B0C0E] text-[#F2F4F7]">
      <header className="sticky top-0 z-30 border-b border-white/[0.08] bg-[#0B0C0E]/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 rounded-md border border-white/[0.1] bg-[#111317] px-3 py-1.5 font-mono text-xs text-[#9BA3B0] transition-colors hover:border-white/[0.24] hover:text-[#F2F4F7]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Portfolio
            </button>
            <div className="hidden items-center gap-2 sm:flex">
              <span className="h-1.5 w-1.5 rounded-full bg-[#5EEAD4]" />
              <span className="text-sm font-medium text-[#F2F4F7]">Admin CMS</span>
              <span className="font-mono text-[11px] uppercase tracking-[0.1em] text-[#6E7787]">
                / {source === 'api' ? 'PostgreSQL Live' : 'Fallback Data'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <span className="hidden font-mono text-xs text-[#6E7787] md:inline">
              {user.email}
            </span>
            <button
              type="button"
              onClick={() => void logout()}
              className="inline-flex items-center gap-1.5 rounded-md border border-white/[0.12] px-3 py-1.5 text-xs text-[#D0D5DD] transition-colors hover:border-white/[0.28] hover:text-[#F2F4F7]"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign out
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-6xl gap-8 px-6 py-8 lg:grid-cols-12 lg:px-8">
        <aside className="lg:col-span-3">
          <nav aria-label="Admin sections" className="flex flex-wrap gap-1.5 lg:flex-col">
            {TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2.5 rounded-md border px-3.5 py-2.5 text-left text-sm transition-colors ${
                    isActive
                      ? 'border-white/[0.2] bg-[#16191F] font-medium text-[#F2F4F7]'
                      : 'border-transparent text-[#9BA3B0] hover:bg-white/[0.04] hover:text-[#F2F4F7]'
                  }`}
                >
                  <span className={isActive ? 'text-[#5EEAD4]' : 'text-[#6E7787]'}>
                    {tab.icon}
                  </span>
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </aside>

        <main className="min-w-0 lg:col-span-9">
          {activeTab === 'overview' && (
            <div className="space-y-8">
              <div className="border-b border-white/[0.08] pb-5">
                <h1 className="text-2xl font-semibold tracking-[-0.025em] text-[#F2F4F7]">
                  Portfolio Overview
                </h1>
                <p className="mt-1 text-sm text-[#9BA3B0]">
                  Every change you save is written directly to PostgreSQL through the Go + Gin API
                  and reflected on the live portfolio.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <button
                  type="button"
                  onClick={() => setActiveTab('projects')}
                  className="rounded-lg border border-white/[0.08] bg-[#111317] p-5 text-left transition-colors hover:border-white/[0.22]"
                >
                  <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#6E7787]">
                    Projects
                  </span>
                  <p className="mt-2 text-3xl font-semibold text-[#F2F4F7]">
                    {data.projects.length}
                  </p>
                  <p className="mt-1 text-xs text-[#9BA3B0]">Manage portfolio work →</p>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('skills')}
                  className="rounded-lg border border-white/[0.08] bg-[#111317] p-5 text-left transition-colors hover:border-white/[0.22]"
                >
                  <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#6E7787]">
                    Skill Categories
                  </span>
                  <p className="mt-2 text-3xl font-semibold text-[#F2F4F7]">
                    {data.skillGroups.length}
                  </p>
                  <p className="mt-1 text-xs text-[#9BA3B0]">Edit stack &amp; tags →</p>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('principles')}
                  className="rounded-lg border border-white/[0.08] bg-[#111317] p-5 text-left transition-colors hover:border-white/[0.22]"
                >
                  <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#6E7787]">
                    Principles
                  </span>
                  <p className="mt-2 text-3xl font-semibold text-[#F2F4F7]">
                    {data.principles.length}
                  </p>
                  <p className="mt-1 text-xs text-[#9BA3B0]">Update approach →</p>
                </button>
              </div>

              <div className="rounded-lg border border-white/[0.08] bg-[#111317] p-6">
                <h2 className="text-sm font-semibold text-[#F2F4F7]">Quick Actions</h2>
                <div className="mt-4 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => setActiveTab('projects')}
                    className="rounded-md bg-[#F2F4F7] px-4 py-2 text-sm font-medium text-[#0B0C0E] hover:bg-white"
                  >
                    Edit Projects
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('skills')}
                    className="rounded-md border border-white/[0.14] bg-[#16191F] px-4 py-2 text-sm font-medium text-[#F2F4F7] hover:border-white/[0.28]"
                  >
                    Edit Skills
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('profile')}
                    className="rounded-md border border-white/[0.14] bg-[#16191F] px-4 py-2 text-sm font-medium text-[#F2F4F7] hover:border-white/[0.28]"
                  >
                    Edit Profile &amp; Bio
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'projects' && <ProjectsEditor />}
          {activeTab === 'skills' && <SkillsEditor />}
          {activeTab === 'profile' && <ProfileEditor />}
          {activeTab === 'principles' && <PrinciplesEditor />}
          {activeTab === 'security' && <SecurityPanel />}
        </main>
      </div>
    </div>
  );
}
