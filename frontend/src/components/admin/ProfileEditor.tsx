import { useState, type FormEvent } from 'react';
import { Plus, Save, Trash2 } from 'lucide-react';
import { api } from '../../api/client';
import { usePortfolio } from '../../context/PortfolioContext';
import type { Profile } from '../../data/portfolio';
import { Field, StatusNotice, inputClass, textareaClass } from './AdminUI';

export function ProfileEditor() {
  const { data, refresh } = usePortfolio();
  const [form, setForm] = useState<Profile>(() => ({
    ...data.profile,
    aboutParagraphs: [...data.profile.aboutParagraphs],
    overviewLedger: data.profile.overviewLedger.map((item) => ({ ...item }))
  }));
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(
    null
  );

  const updateField = <K extends keyof Profile>(key: K, value: Profile[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = async (event: FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setNotice(null);
    try {
      await api.updateProfile({
        ...form,
        aboutParagraphs: form.aboutParagraphs.map((p) => p.trim()).filter(Boolean),
        overviewLedger: form.overviewLedger.filter(
          (row) => row.label.trim() !== '' && row.value.trim() !== ''
        )
      });
      await refresh();
      setNotice({ type: 'success', message: 'Profile saved to PostgreSQL.' });
    } catch (err) {
      setNotice({
        type: 'error',
        message: err instanceof Error ? err.message : 'Failed to save profile.'
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-5">
        <div>
          <h2 className="text-xl font-semibold tracking-[-0.02em] text-[#F2F4F7]">
            Profile &amp; About
          </h2>
          <p className="mt-1 text-sm text-[#9BA3B0]">
            Update your identity, hero messaging, contact links, and About section.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-md bg-[#F2F4F7] px-4 py-2 text-sm font-medium text-[#0B0C0E] transition-colors hover:bg-white disabled:opacity-60"
        >
          <Save className="h-4 w-4" />
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </div>

      <StatusNotice notice={notice} />

      <div className="grid gap-5 rounded-lg border border-white/[0.08] bg-[#111317] p-6 sm:grid-cols-2">
        <Field label="Full Name">
          <input
            type="text"
            required
            value={form.name}
            onChange={(e) => updateField('name', e.target.value)}
            className={inputClass}
          />
        </Field>
        <Field label="Monogram Mark" hint="2 chars">
          <input
            type="text"
            maxLength={3}
            value={form.shortMark}
            onChange={(e) => updateField('shortMark', e.target.value.toUpperCase())}
            className={inputClass}
          />
        </Field>
        <Field label="Role Title">
          <input
            type="text"
            required
            value={form.role}
            onChange={(e) => updateField('role', e.target.value)}
            className={inputClass}
          />
        </Field>
        <Field label="Location">
          <input
            type="text"
            value={form.location}
            onChange={(e) => updateField('location', e.target.value)}
            className={inputClass}
          />
        </Field>
        <Field label="University">
          <input
            type="text"
            value={form.university}
            onChange={(e) => updateField('university', e.target.value)}
            className={inputClass}
          />
        </Field>
        <Field label="Field / Degree">
          <input
            type="text"
            value={form.degree}
            onChange={(e) => updateField('degree', e.target.value)}
            className={inputClass}
          />
        </Field>
        <div className="sm:col-span-2">
          <Field label="Hero Headline">
            <input
              type="text"
              required
              value={form.headline}
              onChange={(e) => updateField('headline', e.target.value)}
              className={inputClass}
            />
          </Field>
        </div>
        <div className="sm:col-span-2">
          <Field label="Hero Bio">
            <textarea
              rows={3}
              value={form.heroBio}
              onChange={(e) => updateField('heroBio', e.target.value)}
              className={textareaClass}
            />
          </Field>
        </div>
      </div>

      <div className="grid gap-5 rounded-lg border border-white/[0.08] bg-[#111317] p-6 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <h3 className="text-sm font-semibold text-[#F2F4F7]">Contact &amp; Social Links</h3>
        </div>
        <div className="sm:col-span-2">
          <Field label="Email">
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => updateField('email', e.target.value)}
              className={inputClass}
            />
          </Field>
        </div>
        <Field label="GitHub URL">
          <input
            type="url"
            value={form.github}
            onChange={(e) => updateField('github', e.target.value)}
            className={inputClass}
          />
        </Field>
        <Field label="GitHub Handle">
          <input
            type="text"
            value={form.githubHandle}
            onChange={(e) => updateField('githubHandle', e.target.value)}
            className={inputClass}
          />
        </Field>
        <Field label="LinkedIn URL">
          <input
            type="url"
            value={form.linkedin}
            onChange={(e) => updateField('linkedin', e.target.value)}
            className={inputClass}
          />
        </Field>
        <Field label="LinkedIn Handle">
          <input
            type="text"
            value={form.linkedinHandle}
            onChange={(e) => updateField('linkedinHandle', e.target.value)}
            className={inputClass}
          />
        </Field>
      </div>

      <div className="space-y-4 rounded-lg border border-white/[0.08] bg-[#111317] p-6">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-[#F2F4F7]">Hero Profile Index Ledger</h3>
          <button
            type="button"
            onClick={() =>
              updateField('overviewLedger', [
                ...form.overviewLedger,
                { label: '', value: '' }
              ])
            }
            className="inline-flex items-center gap-1.5 rounded-md border border-white/[0.14] bg-[#16191F] px-3 py-1.5 text-xs font-medium text-[#F2F4F7] hover:border-white/[0.28]"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Row
          </button>
        </div>
        <div className="space-y-3">
          {form.overviewLedger.map((row, idx) => (
            <div key={idx} className="grid gap-3 sm:grid-cols-12">
              <input
                type="text"
                placeholder="Label (e.g. Focus)"
                value={row.label}
                onChange={(e) => {
                  const next = [...form.overviewLedger];
                  next[idx] = { ...next[idx], label: e.target.value };
                  updateField('overviewLedger', next);
                }}
                className={`${inputClass} sm:col-span-4`}
              />
              <input
                type="text"
                placeholder="Value"
                value={row.value}
                onChange={(e) => {
                  const next = [...form.overviewLedger];
                  next[idx] = { ...next[idx], value: e.target.value };
                  updateField('overviewLedger', next);
                }}
                className={`${inputClass} sm:col-span-7`}
              />
              <button
                type="button"
                aria-label="Remove ledger row"
                onClick={() =>
                  updateField(
                    'overviewLedger',
                    form.overviewLedger.filter((_, i) => i !== idx)
                  )
                }
                className="inline-flex items-center justify-center rounded-md border border-white/[0.1] p-2.5 text-[#9BA3B0] hover:border-red-500/40 hover:text-red-300 sm:col-span-1"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-4 rounded-lg border border-white/[0.08] bg-[#111317] p-6">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-[#F2F4F7]">About Paragraphs</h3>
          <button
            type="button"
            onClick={() =>
              updateField('aboutParagraphs', [...form.aboutParagraphs, ''])
            }
            className="inline-flex items-center gap-1.5 rounded-md border border-white/[0.14] bg-[#16191F] px-3 py-1.5 text-xs font-medium text-[#F2F4F7] hover:border-white/[0.28]"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Paragraph
          </button>
        </div>
        <div className="space-y-3">
          {form.aboutParagraphs.map((paragraph, idx) => (
            <div key={idx} className="flex gap-3">
              <textarea
                rows={3}
                value={paragraph}
                onChange={(e) => {
                  const next = [...form.aboutParagraphs];
                  next[idx] = e.target.value;
                  updateField('aboutParagraphs', next);
                }}
                className={textareaClass}
              />
              <button
                type="button"
                aria-label="Remove paragraph"
                onClick={() =>
                  updateField(
                    'aboutParagraphs',
                    form.aboutParagraphs.filter((_, i) => i !== idx)
                  )
                }
                className="inline-flex h-10 shrink-0 items-center justify-center rounded-md border border-white/[0.1] px-2.5 text-[#9BA3B0] hover:border-red-500/40 hover:text-red-300"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </form>
  );
}
