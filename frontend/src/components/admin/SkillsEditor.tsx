import { useState, type FormEvent } from 'react';
import { ArrowDown, ArrowUp, Pencil, Plus, Save, Trash2, X } from 'lucide-react';
import { api } from '../../api/client';
import { usePortfolio } from '../../context/PortfolioContext';
import type { SkillGroup } from '../../data/portfolio';
import { Field, StatusNotice, TagEditor, inputClass, textareaClass } from './AdminUI';

type SkillDraft = Omit<SkillGroup, 'id' | 'index' | 'sortOrder'>;

const EMPTY_SKILL: SkillDraft = {
  title: '',
  description: '',
  items: []
};

export function SkillsEditor() {
  const { data, refresh } = usePortfolio();
  const groups = data.skillGroups;

  const [editingId, setEditingId] = useState<string | 'new' | null>(null);
  const [draft, setDraft] = useState<SkillDraft>(EMPTY_SKILL);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(
    null
  );

  const openNew = () => {
    setNotice(null);
    setDraft(EMPTY_SKILL);
    setEditingId('new');
  };

  const openEdit = (group: SkillGroup) => {
    setNotice(null);
    setDraft({
      title: group.title,
      description: group.description,
      items: [...group.items]
    });
    setEditingId(group.id);
  };

  const handleSave = async (event: FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setNotice(null);
    try {
      if (editingId === 'new') {
        await api.createSkillGroup(draft);
        setNotice({ type: 'success', message: `Created "${draft.title}".` });
      } else if (editingId) {
        await api.updateSkillGroup(editingId, draft);
        setNotice({ type: 'success', message: `Updated "${draft.title}".` });
      }
      await refresh();
      setEditingId(null);
    } catch (err) {
      setNotice({
        type: 'error',
        message: err instanceof Error ? err.message : 'Failed to save skill group.'
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (group: SkillGroup) => {
    if (!window.confirm(`Delete skill category "${group.title}"?`)) return;
    setBusyId(group.id);
    setNotice(null);
    try {
      await api.deleteSkillGroup(group.id);
      await refresh();
      if (editingId === group.id) setEditingId(null);
      setNotice({ type: 'success', message: `Deleted "${group.title}".` });
    } catch (err) {
      setNotice({
        type: 'error',
        message: err instanceof Error ? err.message : 'Failed to delete skill group.'
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleMove = async (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= groups.length) return;
    const ids = groups.map((g) => g.id);
    [ids[index], ids[target]] = [ids[target], ids[index]];
    setBusyId(groups[index].id);
    setNotice(null);
    try {
      await api.reorderSkillGroups(ids);
      await refresh();
    } catch (err) {
      setNotice({
        type: 'error',
        message: err instanceof Error ? err.message : 'Failed to reorder skill groups.'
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
            Technical Skills
          </h2>
          <p className="mt-1 text-sm text-[#9BA3B0]">
            Manage capability categories, descriptions, and technology tags.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 rounded-md bg-[#F2F4F7] px-4 py-2 text-sm font-medium text-[#0B0C0E] hover:bg-white"
        >
          <Plus className="h-4 w-4" />
          New Category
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
              {editingId === 'new' ? 'Create Skill Category' : `Edit ${draft.title}`}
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

          <Field label="Category Title">
            <input
              type="text"
              required
              value={draft.title}
              onChange={(e) => setDraft({ ...draft, title: e.target.value })}
              className={inputClass}
              placeholder="Backend"
            />
          </Field>

          <Field label="Description">
            <textarea
              rows={2}
              value={draft.description}
              onChange={(e) => setDraft({ ...draft, description: e.target.value })}
              className={textareaClass}
            />
          </Field>

          <TagEditor
            label="Skills / Technologies"
            placeholder="Go, Gin, Node.js, PostgreSQL"
            values={draft.items}
            onChange={(next) => setDraft({ ...draft, items: next })}
          />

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
              {saving ? 'Saving...' : 'Save Category'}
            </button>
          </div>
        </form>
      )}

      <div className="divide-y divide-white/[0.08] rounded-lg border border-white/[0.08] bg-[#111317]">
        {groups.map((group, idx) => (
          <div
            key={group.id}
            className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="min-w-0 space-y-1.5">
              <div className="flex items-center gap-2.5">
                <span className="font-mono text-xs text-[#6E7787]">{group.index}</span>
                <h3 className="text-sm font-semibold text-[#F2F4F7]">{group.title}</h3>
              </div>
              <p className="text-xs text-[#9BA3B0]">{group.description}</p>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {group.items.map((item) => (
                  <span
                    key={item}
                    className="rounded border border-white/[0.08] bg-[#0B0C0E] px-2 py-0.5 font-mono text-[10.5px] text-[#D0D5DD]"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                disabled={idx === 0 || busyId === group.id}
                onClick={() => void handleMove(idx, -1)}
                aria-label={`Move ${group.title} up`}
                className="rounded-md border border-white/[0.1] p-2 text-[#9BA3B0] hover:border-white/[0.24] hover:text-[#F2F4F7] disabled:opacity-30"
              >
                <ArrowUp className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                disabled={idx === groups.length - 1 || busyId === group.id}
                onClick={() => void handleMove(idx, 1)}
                aria-label={`Move ${group.title} down`}
                className="rounded-md border border-white/[0.1] p-2 text-[#9BA3B0] hover:border-white/[0.24] hover:text-[#F2F4F7] disabled:opacity-30"
              >
                <ArrowDown className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => openEdit(group)}
                className="inline-flex items-center gap-1.5 rounded-md border border-white/[0.12] bg-[#16191F] px-3 py-1.5 text-xs font-medium text-[#F2F4F7] hover:border-white/[0.28]"
              >
                <Pencil className="h-3.5 w-3.5" />
                Edit
              </button>
              <button
                type="button"
                disabled={busyId === group.id}
                onClick={() => void handleDelete(group)}
                aria-label={`Delete ${group.title}`}
                className="rounded-md border border-white/[0.1] p-2 text-[#9BA3B0] hover:border-red-500/40 hover:text-red-300 disabled:opacity-40"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
