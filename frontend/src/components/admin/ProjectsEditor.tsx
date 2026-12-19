import { useState, type FormEvent } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Pencil,
  Plus,
  Save,
  Star,
  Trash2,
  X
} from 'lucide-react';
import { api } from '../../api/client';
import { usePortfolio } from '../../context/PortfolioContext';
import type { Project, ProjectCategory, ProjectStatus } from '../../data/portfolio';
import { Field, StatusNotice, TagEditor, inputClass, textareaClass } from './AdminUI';

type ProjectDraft = Omit<Project, 'id' | 'index' | 'sortOrder'>;

const EMPTY_PROJECT: ProjectDraft = {
  slug: '',
  title: '',
  subtitle: '',
  category: 'Web',
  categoryLabel: '',
  status: 'Project',
  featured: false,
  summary: '',
  problem: '',
  solution: '',
  architectureNotes: [],
  stack: [],
  focusAreas: [],
  repoUrl: '',
  liveUrl: ''
};

export function ProjectsEditor() {
  const { data, refresh } = usePortfolio();
  const projects = data.projects;

  const [editingId, setEditingId] = useState<string | 'new' | null>(null);
  const [draft, setDraft] = useState<ProjectDraft>(EMPTY_PROJECT);
  const [notesText, setNotesText] = useState('');
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(
    null
  );

  const openNew = () => {
    setNotice(null);
    setDraft(EMPTY_PROJECT);
    setNotesText('');
    setEditingId('new');
  };

  const openEdit = (project: Project) => {
    setNotice(null);
    setDraft({
      slug: project.slug ?? '',
      title: project.title,
      subtitle: project.subtitle,
      category: project.category,
      categoryLabel: project.categoryLabel,
      status: project.status,
      featured: Boolean(project.featured),
      summary: project.summary,
      problem: project.problem,
      solution: project.solution,
      architectureNotes: [...project.architectureNotes],
      stack: [...project.stack],
      focusAreas: [...project.focusAreas],
      repoUrl: project.repoUrl ?? '',
      liveUrl: project.liveUrl ?? ''
    });
    setNotesText(project.architectureNotes.join('\n'));
    setEditingId(project.id);
  };

  const handleSave = async (event: FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setNotice(null);

    const payload: ProjectDraft = {
      ...draft,
      architectureNotes: notesText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean)
    };

    try {
      if (editingId === 'new') {
        await api.createProject(payload);
        setNotice({ type: 'success', message: `Created "${payload.title}".` });
      } else if (editingId) {
        await api.updateProject(editingId, payload);
        setNotice({ type: 'success', message: `Updated "${payload.title}".` });
      }
      await refresh();
      setEditingId(null);
    } catch (err) {
      setNotice({
        type: 'error',
        message: err instanceof Error ? err.message : 'Failed to save project.'
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (project: Project) => {
    if (!window.confirm(`Delete "${project.title}"? This cannot be undone.`)) return;
    setBusyId(project.id);
    setNotice(null);
    try {
      await api.deleteProject(project.id);
      await refresh();
      if (editingId === project.id) setEditingId(null);
      setNotice({ type: 'success', message: `Deleted "${project.title}".` });
    } catch (err) {
      setNotice({
        type: 'error',
        message: err instanceof Error ? err.message : 'Failed to delete project.'
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleMove = async (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= projects.length) return;
    const ids = projects.map((p) => p.id);
    [ids[index], ids[target]] = [ids[target], ids[index]];
    setBusyId(projects[index].id);
    setNotice(null);
    try {
      await api.reorderProjects(ids);
      await refresh();
    } catch (err) {
      setNotice({
        type: 'error',
        message: err instanceof Error ? err.message : 'Failed to reorder projects.'
      });
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-5">
        <div>
          <h2 className="text-xl font-semibold tracking-[-0.02em] text-[#F2F4F7]">
            Projects
          </h2>
          <p className="mt-1 text-sm text-[#9BA3B0]">
            Add, edit, reorder, and attach real tech stacks, repo links, or live URLs.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 rounded-md bg-[#F2F4F7] px-4 py-2 text-sm font-medium text-[#0B0C0E] transition-colors hover:bg-white"
        >
          <Plus className="h-4 w-4" />
          New Project
        </button>
      </div>

      <StatusNotice notice={notice} />

      {editingId && (
        <form
          onSubmit={handleSave}
          className="space-y-5 rounded-lg border border-[#5EEAD4]/25 bg-[#111317] p-6"
        >
          <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
            <h3 className="text-base font-semibold text-[#F2F4F7]">
              {editingId === 'new' ? 'Create Project' : `Edit ${draft.title || 'Project'}`}
            </h3>
            <button
              type="button"
              onClick={() => setEditingId(null)}
              aria-label="Cancel editing"
              className="rounded-md border border-white/[0.1] p-1.5 text-[#9BA3B0] hover:text-[#F2F4F7]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Title">
              <input
                type="text"
                required
                value={draft.title}
                onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                className={inputClass}
                placeholder="BuildFlow"
              />
            </Field>
            <Field label="Subtitle">
              <input
                type="text"
                value={draft.subtitle}
                onChange={(e) => setDraft({ ...draft, subtitle: e.target.value })}
                className={inputClass}
                placeholder="Construction Management Platform"
              />
            </Field>
            <Field label="Slug" hint="Optional — auto-derived from title">
              <input
                type="text"
                value={draft.slug ?? ''}
                onChange={(e) => setDraft({ ...draft, slug: e.target.value })}
                className={inputClass}
                placeholder="buildflow"
              />
            </Field>
            <Field label="Category Label">
              <input
                type="text"
                value={draft.categoryLabel}
                onChange={(e) => setDraft({ ...draft, categoryLabel: e.target.value })}
                className={inputClass}
                placeholder="Web Platform · Graduation Project"
              />
            </Field>
            <Field label="Category">
              <select
                value={draft.category}
                onChange={(e) =>
                  setDraft({ ...draft, category: e.target.value as ProjectCategory })
                }
                className={inputClass}
              >
                <option value="Web">Web</option>
                <option value="Mobile">Mobile</option>
                <option value="Backend">Backend</option>
              </select>
            </Field>
            <Field label="Status">
              <select
                value={draft.status}
                onChange={(e) =>
                  setDraft({ ...draft, status: e.target.value as ProjectStatus })
                }
                className={inputClass}
              >
                <option value="In Development">In Development</option>
                <option value="Project">Project</option>
                <option value="Completed">Completed</option>
              </select>
            </Field>
          </div>

          <label className="flex items-center gap-2.5 text-sm text-[#D0D5DD]">
            <input
              type="checkbox"
              checked={Boolean(draft.featured)}
              onChange={(e) => setDraft({ ...draft, featured: e.target.checked })}
              className="h-4 w-4 rounded border-white/20 bg-[#0B0C0E] accent-[#5EEAD4]"
            />
            Feature as full-width lead project on portfolio
          </label>

          <Field label="Summary">
            <textarea
              rows={2}
              required
              value={draft.summary}
              onChange={(e) => setDraft({ ...draft, summary: e.target.value })}
              className={textareaClass}
            />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Problem Context">
              <textarea
                rows={3}
                value={draft.problem}
                onChange={(e) => setDraft({ ...draft, problem: e.target.value })}
                className={textareaClass}
              />
            </Field>
            <Field label="Solution Overview">
              <textarea
                rows={3}
                value={draft.solution}
                onChange={(e) => setDraft({ ...draft, solution: e.target.value })}
                className={textareaClass}
              />
            </Field>
          </div>

          <Field
            label="Architecture Notes"
            hint="One bullet point per line"
          >
            <textarea
              rows={4}
              value={notesText}
              onChange={(e) => setNotesText(e.target.value)}
              className={textareaClass}
              placeholder="Modular domain boundaries..."
            />
          </Field>

          <div className="grid gap-5 sm:grid-cols-2">
            <TagEditor
              label="Tech Stack"
              placeholder="Go, Gin, PostgreSQL"
              values={draft.stack}
              onChange={(next) => setDraft({ ...draft, stack: next })}
            />
            <TagEditor
              label="Focus Areas"
              placeholder="API Architecture, EdTech"
              values={draft.focusAreas}
              onChange={(next) => setDraft({ ...draft, focusAreas: next })}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="GitHub Repository URL" hint="Optional">
              <input
                type="url"
                value={draft.repoUrl ?? ''}
                onChange={(e) => setDraft({ ...draft, repoUrl: e.target.value })}
                className={inputClass}
                placeholder="https://github.com/MohammedaminSa/..."
              />
            </Field>
            <Field label="Live Demo URL" hint="Optional">
              <input
                type="url"
                value={draft.liveUrl ?? ''}
                onChange={(e) => setDraft({ ...draft, liveUrl: e.target.value })}
                className={inputClass}
                placeholder="https://..."
              />
            </Field>
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-white/[0.08] pt-4">
            <button
              type="button"
              onClick={() => setEditingId(null)}
              className="rounded-md border border-white/[0.12] px-4 py-2 text-sm text-[#9BA3B0] hover:text-[#F2F4F7]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-md bg-[#F2F4F7] px-4 py-2 text-sm font-medium text-[#0B0C0E] hover:bg-white disabled:opacity-60"
            >
              <Save className="h-4 w-4" />
              {saving ? 'Saving...' : 'Save Project'}
            </button>
          </div>
        </form>
      )}

      <div className="divide-y divide-white/[0.08] rounded-lg border border-white/[0.08] bg-[#111317]">
        {projects.length === 0 ? (
          <p className="p-8 text-center text-sm text-[#6E7787]">
            No projects yet. Click &ldquo;New Project&rdquo; to add one.
          </p>
        ) : (
          projects.map((project, idx) => (
            <div
              key={project.id}
              className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="font-mono text-xs text-[#6E7787]">
                    {project.index}
                  </span>
                  <h3 className="text-sm font-semibold text-[#F2F4F7]">
                    {project.title}
                  </h3>
                  {project.featured && (
                    <span className="inline-flex items-center gap-1 rounded border border-[#5EEAD4]/30 bg-[#5EEAD4]/[0.07] px-2 py-0.5 font-mono text-[10px] text-[#5EEAD4]">
                      <Star className="h-2.5 w-2.5" />
                      Featured
                    </span>
                  )}
                  <span className="rounded border border-white/[0.08] px-2 py-0.5 font-mono text-[10px] text-[#9BA3B0]">
                    {project.category} · {project.status}
                  </span>
                </div>
                <p className="truncate text-xs text-[#9BA3B0]">{project.subtitle}</p>
                {project.stack.length > 0 && (
                  <p className="font-mono text-[11px] text-[#6E7787]">
                    {project.stack.join(' · ')}
                  </p>
                )}
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  disabled={idx === 0 || busyId === project.id}
                  onClick={() => void handleMove(idx, -1)}
                  aria-label={`Move ${project.title} up`}
                  className="rounded-md border border-white/[0.1] p-2 text-[#9BA3B0] hover:border-white/[0.24] hover:text-[#F2F4F7] disabled:opacity-30"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  disabled={idx === projects.length - 1 || busyId === project.id}
                  onClick={() => void handleMove(idx, 1)}
                  aria-label={`Move ${project.title} down`}
                  className="rounded-md border border-white/[0.1] p-2 text-[#9BA3B0] hover:border-white/[0.24] hover:text-[#F2F4F7] disabled:opacity-30"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => openEdit(project)}
                  className="inline-flex items-center gap-1.5 rounded-md border border-white/[0.12] bg-[#16191F] px-3 py-1.5 text-xs font-medium text-[#F2F4F7] hover:border-white/[0.28]"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Edit
                </button>
                <button
                  type="button"
                  disabled={busyId === project.id}
                  onClick={() => void handleDelete(project)}
                  aria-label={`Delete ${project.title}`}
                  className="rounded-md border border-white/[0.1] p-2 text-[#9BA3B0] hover:border-red-500/40 hover:text-red-300 disabled:opacity-40"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
