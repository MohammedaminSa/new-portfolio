import { useState, type FormEvent } from 'react';
import { ArrowDown, ArrowUp, Pencil, Plus, Save, Trash2, X } from 'lucide-react';
import { api } from '../../api/client';
import { usePortfolio } from '../../context/PortfolioContext';
import type { Principle } from '../../data/portfolio';
import { Field, StatusNotice, inputClass, textareaClass } from './AdminUI';

type PrincipleDraft = Omit<Principle, 'id' | 'index' | 'sortOrder'>;

const EMPTY_PRINCIPLE: PrincipleDraft = {
  title: '',
  description: ''
};

export function PrinciplesEditor() {
  const { data, refresh } = usePortfolio();
  const principles = data.principles;

  const [editingId, setEditingId] = useState<string | 'new' | null>(null);
  const [draft, setDraft] = useState<PrincipleDraft>(EMPTY_PRINCIPLE);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(
    null
  );

  const openNew = () => {
    setNotice(null);
    setDraft(EMPTY_PRINCIPLE);
    setEditingId('new');
  };

  const openEdit = (item: Principle) => {
    setNotice(null);
    setDraft({ title: item.title, description: item.description });
    setEditingId(item.id);
  };

  const handleSave = async (event: FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setNotice(null);
    try {
      if (editingId === 'new') {
        await api.createPrinciple(draft);
        setNotice({ type: 'success', message: `Created "${draft.title}".` });
      } else if (editingId) {
        await api.updatePrinciple(editingId, draft);
        setNotice({ type: 'success', message: `Updated "${draft.title}".` });
      }
      await refresh();
      setEditingId(null);
    } catch (err) {
      setNotice({
        type: 'error',
        message: err instanceof Error ? err.message : 'Failed to save principle.'
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item: Principle) => {
    if (!window.confirm(`Delete principle "${item.title}"?`)) return;
    setBusyId(item.id);
    setNotice(null);
    try {
      await api.deletePrinciple(item.id);
      await refresh();
      if (editingId === item.id) setEditingId(null);
      setNotice({ type: 'success', message: `Deleted "${item.title}".` });
    } catch (err) {
      setNotice({
        type: 'error',
        message: err instanceof Error ? err.message : 'Failed to delete principle.'
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleMove = async (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= principles.length) return;
    const ids = principles.map((p) => p.id);
    [ids[index], ids[target]] = [ids[target], ids[index]];
    setBusyId(principles[index].id);
    setNotice(null);
    try {
      await api.reorderPrinciples(ids);
      await refresh();
    } catch (err) {
      setNotice({
        type: 'error',
        message: err instanceof Error ? err.message : 'Failed to reorder principles.'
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
            Engineering Principles
          </h2>
          <p className="mt-1 text-sm text-[#9BA3B0]">
            The principles strip shown at the bottom of your About section.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 rounded-md bg-[#F2F4F7] px-4 py-2 text-sm font-medium text-[#0B0C0E] hover:bg-white"
        >
          <Plus className="h-4 w-4" />
          New Principle
        </button>
      </div>

      <StatusNotice notice={notice} />

      {editingId && (
        <form
          onSubmit={handleSave}
          className="space-y-4 rounded-lg border border-[#5EEAD4]/25 bg-[#111317] p-6"
        >
          <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
            <h3 className="text-base font-semibold text-[#F2F4F7]">
              {editingId === 'new' ? 'Create Principle' : `Edit ${draft.title}`}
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

          <Field label="Title">
            <input
              type="text"
              required
              value={draft.title}
              onChange={(e) => setDraft({ ...draft, title: e.target.value })}
              className={inputClass}
              placeholder="End-to-End Ownership"
            />
          </Field>

          <Field label="Description">
            <textarea
              rows={3}
              required
              value={draft.description}
              onChange={(e) => setDraft({ ...draft, description: e.target.value })}
              className={textareaClass}
            />
          </Field>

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
              {saving ? 'Saving...' : 'Save Principle'}
            </button>
          </div>
        </form>
      )}

      <div className="divide-y divide-white/[0.08] rounded-lg border border-white/[0.08] bg-[#111317]">
        {principles.map((item, idx) => (
          <div
            key={item.id}
            className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="min-w-0 space-y-1">
              <div className="flex items-center gap-2.5">
                <span className="font-mono text-xs text-[#6E7787]">{item.index}</span>
                <h3 className="text-sm font-semibold text-[#F2F4F7]">{item.title}</h3>
              </div>
              <p className="text-xs leading-relaxed text-[#9BA3B0]">{item.description}</p>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                disabled={idx === 0 || busyId === item.id}
                onClick={() => void handleMove(idx, -1)}
                aria-label={`Move ${item.title} up`}
                className="rounded-md border border-white/[0.1] p-2 text-[#9BA3B0] hover:border-white/[0.24] hover:text-[#F2F4F7] disabled:opacity-30"
              >
                <ArrowUp className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                disabled={idx === principles.length - 1 || busyId === item.id}
                onClick={() => void handleMove(idx, 1)}
                aria-label={`Move ${item.title} down`}
                className="rounded-md border border-white/[0.1] p-2 text-[#9BA3B0] hover:border-white/[0.24] hover:text-[#F2F4F7] disabled:opacity-30"
              >
                <ArrowDown className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => openEdit(item)}
                className="inline-flex items-center gap-1.5 rounded-md border border-white/[0.12] bg-[#16191F] px-3 py-1.5 text-xs font-medium text-[#F2F4F7] hover:border-white/[0.28]"
              >
                <Pencil className="h-3.5 w-3.5" />
                Edit
              </button>
              <button
                type="button"
                disabled={busyId === item.id}
                onClick={() => void handleDelete(item)}
                aria-label={`Delete ${item.title}`}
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
