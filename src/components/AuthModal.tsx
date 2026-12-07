import { useState } from 'react';
import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  User,
} from 'firebase/auth';
import {
  CheckCircle2,
  Cloud,
  KeyRound,
  LogIn,
  LogOut,
  Mail,
  RefreshCw,
  User as UserIcon,
  X,
} from 'lucide-react';
import { auth, googleProvider } from '../firebase';

interface AuthModalProps {
  open: boolean;
  user: User | null;
  syncStatus: 'idle' | 'syncing' | 'synced' | 'error';
  lastSyncedAt: number | null;
  onManualSync: () => Promise<void>;
  onClose: () => void;
}

export function AuthModal({
  open,
  user,
  syncStatus,
  lastSyncedAt,
  onManualSync,
  onClose,
}: AuthModalProps) {
  const [mode, setMode] = useState<'login' | 'register' | 'reset'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [nickname, setNickname] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  if (!open) return null;

  const formatAuthError = (err: unknown): string => {
    const msg = err instanceof Error ? err.message : String(err);
    if (msg.includes('auth/operation-not-allowed')) {
      return 'Email/Password sign-in needs to be enabled in Firebase Console -> Authentication -> Sign-in method -> Email/Password. You can also sign in with Google below.';
    }
    if (msg.includes('auth/invalid-credential') || msg.includes('auth/wrong-password')) {
      return 'Invalid email or password.';
    }
    if (msg.includes('auth/user-not-found')) {
      return 'No account found with this email.';
    }
    if (msg.includes('auth/email-already-in-use')) {
      return 'An account with this email already exists.';
    }
    if (msg.includes('auth/weak-password')) {
      return 'Password should be at least 6 characters.';
    }
    if (msg.includes('auth/invalid-email')) {
      return 'Please enter a valid email address.';
    }
    if (msg.includes('auth/popup-closed-by-user')) {
      return 'Sign-in popup was closed.';
    }
    return msg;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);
    setLoading(true);
    try {
      if (mode === 'login') {
        await signInWithEmailAndPassword(auth, email.trim(), password);
        onClose();
      } else if (mode === 'register') {
        const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
        const cleanNick = nickname.trim().slice(0, 40) || email.split('@')[0] || 'Athlete';
        await updateProfile(cred.user, { displayName: cleanNick });
        sendEmailVerification(cred.user).catch(() => {});
        setInfoMsg('Account created and progress synced to Firebase!');
        onClose();
      } else {
        await sendPasswordResetEmail(auth, email.trim());
        setInfoMsg('Password reset link sent to your email.');
        setMode('login');
      }
    } catch (err) {
      setErrorMsg(formatAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setErrorMsg(null);
    setInfoMsg(null);
    setLoading(true);
    try {
      await signInWithPopup(auth, googleProvider);
      onClose();
    } catch (err) {
      setErrorMsg(formatAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    setLoading(true);
    try {
      await signOut(auth);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-md bg-slate-900 border-t sm:border border-slate-800 rounded-t-3xl sm:rounded-3xl p-5 pb-safe text-slate-100 shadow-2xl max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1.5 bg-slate-700 rounded-full mx-auto mb-4 sm:hidden" />

        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-sky-500/15 border border-sky-400/35 flex items-center justify-center">
              <Cloud className="w-4 h-4 text-sky-400" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-white">
                {user ? 'Cloud Profile' : 'Cloud Save Account'}
              </h2>
              <p className="text-xs text-slate-400">
                {user ? 'Progress synced with Firebase' : 'Save levels, coins, skins & rank'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close account modal"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {user ? (
          <div className="space-y-4">
            <div className="rounded-2xl bg-slate-950/75 border border-slate-800 p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="font-display font-bold text-base text-white truncate">
                  {user.displayName || user.email?.split('@')[0] || 'Athlete'}
                </span>
                <span className="text-xs font-mono-num text-emerald-400 flex items-center gap-1 shrink-0">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{syncStatus === 'syncing' ? 'Syncing' : 'Connected'}</span>
                </span>
              </div>
              <div className="text-xs text-slate-400 truncate">{user.email}</div>
              {lastSyncedAt && (
                <div className="text-[11px] font-mono-num text-slate-500">
                  Last synced: {new Date(lastSyncedAt).toLocaleTimeString()}
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={syncStatus === 'syncing'}
                onClick={() => void onManualSync()}
                className="min-h-[46px] px-4 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-display font-bold text-xs flex items-center justify-center gap-1.5 active:scale-95 transition-transform disabled:opacity-60"
              >
                <RefreshCw
                  className={`w-4 h-4 ${syncStatus === 'syncing' ? 'animate-spin' : ''}`}
                />
                <span>Sync Now</span>
              </button>

              <button
                type="button"
                disabled={loading}
                onClick={() => void handleSignOut()}
                className="min-h-[46px] px-4 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-display font-bold text-xs flex items-center justify-center gap-1.5 active:scale-95 transition-transform"
              >
                <LogOut className="w-4 h-4 text-rose-400" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Mode Switcher */}
            <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-950 border border-slate-800">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setErrorMsg(null);
                  setInfoMsg(null);
                }}
                className={`min-h-[40px] rounded-lg text-xs font-bold transition-colors ${
                  mode === 'login'
                    ? 'bg-orange-500 text-slate-950'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setErrorMsg(null);
                  setInfoMsg(null);
                }}
                className={`min-h-[40px] rounded-lg text-xs font-bold transition-colors ${
                  mode === 'register'
                    ? 'bg-orange-500 text-slate-950'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Create Account
              </button>
            </div>

            {errorMsg && (
              <div className="rounded-xl bg-rose-500/15 border border-rose-500/40 px-3.5 py-2.5 text-xs text-rose-200 leading-relaxed">
                {errorMsg}
              </div>
            )}

            {infoMsg && (
              <div className="rounded-xl bg-emerald-500/15 border border-emerald-500/40 px-3.5 py-2.5 text-xs text-emerald-200 leading-relaxed">
                {infoMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3">
              {mode === 'register' && (
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Athlete Name
                  </label>
                  <div className="relative">
                    <UserIcon className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      maxLength={40}
                      value={nickname}
                      onChange={(e) => setNickname(e.target.value)}
                      placeholder="ProGymnast"
                      className="w-full min-h-[44px] pl-9 pr-3 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-orange-500"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full min-h-[44px] pl-9 pr-3 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-orange-500"
                  />
                </div>
              </div>

              {mode !== 'reset' && (
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-medium text-slate-300">Password</label>
                    {mode === 'login' && (
                      <button
                        type="button"
                        onClick={() => {
                          setMode('reset');
                          setErrorMsg(null);
                        }}
                        className="text-[11px] text-orange-400 hover:text-orange-300"
                      >
                        Forgot password?
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <KeyRound className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••"
                      className="w-full min-h-[44px] pl-9 pr-3 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-orange-500"
                    />
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full min-h-[48px] rounded-xl bg-orange-500 hover:bg-orange-400 text-slate-950 font-display font-bold text-sm flex items-center justify-center gap-2 active:scale-[0.98] transition-transform disabled:opacity-60"
              >
                <LogIn className="w-4 h-4" />
                <span>
                  {loading
                    ? 'Please wait...'
                    : mode === 'login'
                    ? 'Sign In & Sync'
                    : mode === 'register'
                    ? 'Create Account'
                    : 'Send Reset Email'}
                </span>
              </button>

              {mode === 'reset' && (
                <button
                  type="button"
                  onClick={() => setMode('login')}
                  className="w-full text-xs text-slate-400 hover:text-white py-1"
                >
                  Back to Sign In
                </button>
              )}
            </form>

            <div className="relative flex items-center py-1">
              <div className="flex-grow border-t border-slate-800" />
              <span className="shrink mx-3 text-[11px] text-slate-500">or</span>
              <div className="flex-grow border-t border-slate-800" />
            </div>

            <button
              type="button"
              disabled={loading}
              onClick={() => void handleGoogleSignIn()}
              className="w-full min-h-[46px] rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white font-semibold text-xs flex items-center justify-center gap-2 active:scale-[0.98] transition-transform disabled:opacity-60"
            >
              <span>Continue with Google</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
