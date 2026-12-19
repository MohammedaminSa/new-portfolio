import { useState, type FormEvent } from 'react';
import { KeyRound } from 'lucide-react';
import { api } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { Field, StatusNotice, inputClass } from './AdminUI';

export function SecurityPanel() {
  const { user } = useAuth();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(
    null
  );

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setNotice(null);

    if (newPassword.length < 8) {
      setNotice({ type: 'error', message: 'New password must be at least 8 characters.' });
      return;
    }
    if (newPassword !== confirmPassword) {
      setNotice({ type: 'error', message: 'New passwords do not match.' });
      return;
    }

    setSaving(true);
    try {
      await api.changePassword(currentPassword, newPassword);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setNotice({ type: 'success', message: 'Admin password updated successfully.' });
    } catch (err) {
      setNotice({
        type: 'error',
        message: err instanceof Error ? err.message : 'Failed to update password.'
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-xl space-y-8">
      <div className="border-b border-white/[0.08] pb-5">
        <h2 className="text-xl font-semibold tracking-[-0.02em] text-[#F2F4F7]">
          Account &amp; Security
        </h2>
        <p className="mt-1 text-sm text-[#9BA3B0]">
          Signed in as <span className="font-mono text-[#D0D5DD]">{user?.email}</span>.
          Passwords are stored using bcrypt (cost 12) in PostgreSQL.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-lg border border-white/[0.08] bg-[#111317] p-6"
      >
        <div className="flex items-center gap-2 text-sm font-semibold text-[#F2F4F7]">
          <KeyRound className="h-4 w-4 text-[#5EEAD4]" />
          <span>Change Password</span>
        </div>

        <StatusNotice notice={notice} />

        <Field label="Current Password">
          <input
            type="password"
            required
            autoComplete="current-password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            className={inputClass}
          />
        </Field>

        <Field label="New Password" hint="Minimum 8 characters">
          <input
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className={inputClass}
          />
        </Field>

        <Field label="Confirm New Password">
          <input
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className={inputClass}
          />
        </Field>

        <button
          type="submit"
          disabled={saving}
          className="mt-2 inline-flex items-center justify-center rounded-md bg-[#F2F4F7] px-4 py-2.5 text-sm font-medium text-[#0B0C0E] transition-colors hover:bg-white disabled:opacity-60"
        >
          {saving ? 'Updating...' : 'Update Password'}
        </button>
      </form>
    </div>
  );
}
