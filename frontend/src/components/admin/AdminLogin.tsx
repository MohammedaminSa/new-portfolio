import { useState, type FormEvent } from 'react';
import { ArrowLeft, Lock, RefreshCw, ServerOff } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Field, StatusNotice, inputClass } from './AdminUI';

interface AdminLoginProps {
  onBack: () => void;
}

export function AdminLogin({ onBack }: AdminLoginProps) {
  const { login, backendReachable, recheck } = useAuth();
  const [email, setEmail] = useState('mhmmdmnsdk@gmail.com');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState<{ type: 'error' | 'success'; message: string } | null>(
    null
  );

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setNotice(null);
    setSubmitting(true);
    try {
      await login(email.trim(), password);
    } catch (err) {
      setNotice({
        type: 'error',
        message: err instanceof Error ? err.message : 'Unable to sign in.'
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col justify-between bg-[#0B0C0E] px-6 py-8 text-[#F2F4F7]">
      <div>
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 font-mono text-xs text-[#9BA3B0] transition-colors hover:text-[#F2F4F7]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to portfolio
        </button>
      </div>

      <div className="mx-auto w-full max-w-md">
        <div className="rounded-lg border border-white/[0.1] bg-[#111317] p-7 sm:p-8">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-md border border-white/[0.14] bg-[#0B0C0E] text-[#5EEAD4]">
              <Lock className="h-4 w-4" />
            </span>
            <div>
              <h1 className="text-lg font-semibold tracking-[-0.02em] text-[#F2F4F7]">
                Admin Console
              </h1>
              <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#6E7787]">
                Go · Gin · PostgreSQL · JWT
              </p>
            </div>
          </div>

          {!backendReachable && (
            <div className="mt-6 space-y-3 rounded-md border border-amber-500/30 bg-amber-500/[0.06] p-4 text-xs text-amber-100">
              <div className="flex items-center gap-2 font-medium">
                <ServerOff className="h-4 w-4 shrink-0 text-amber-300" />
                <span>Backend API is not reachable right now.</span>
              </div>
              <p className="leading-relaxed text-amber-200/80">
                Start PostgreSQL and the Go API server (`backend/cmd/api`) with your `.env`
                configured, then retry.
              </p>
              <button
                type="button"
                onClick={() => void recheck()}
                className="inline-flex items-center gap-1.5 rounded border border-amber-400/30 bg-amber-500/10 px-2.5 py-1.5 font-mono text-[11px] text-amber-100 hover:bg-amber-500/20"
              >
                <RefreshCw className="h-3 w-3" />
                Retry connection
              </button>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <StatusNotice notice={notice} />

            <Field label="Email">
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={inputClass}
                placeholder="you@example.com"
              />
            </Field>

            <Field label="Password">
              <input
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={inputClass}
                placeholder="••••••••"
              />
            </Field>

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 inline-flex w-full items-center justify-center rounded-md bg-[#F2F4F7] px-4 py-2.5 text-sm font-medium text-[#0B0C0E] transition-colors hover:bg-white disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
        </div>
      </div>

      <p className="text-center font-mono text-[11px] text-[#6E7787]">
        Authenticated via HttpOnly JWT cookie + bcrypt password verification
      </p>
    </div>
  );
}
