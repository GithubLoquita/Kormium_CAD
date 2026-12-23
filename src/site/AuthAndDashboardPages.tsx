import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Box,
  CheckCircle2,
  FilePlus2,
  FolderOpen,
  HardDrive,
  LogOut,
  Search,
  Trash2,
  Upload,
  User,
} from 'lucide-react';
import { KroniumLogo } from '../components/KroniumLogo';
import { usePlatformStore } from '../store/platformStore';
import { useCadStore } from '../store/cadStore';

export const LoginPage: React.FC = () => {
  const navigate = usePlatformStore((s) => s.navigate);
  const signInLocal = usePlatformStore((s) => s.signInLocal);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Enter a valid email address.');
      return;
    }
    if (password.length < 4) {
      setError('Enter your password (4+ characters for preview login).');
      return;
    }
    setError('');
    signInLocal(email);
    navigate('/dashboard');
  };

  return (
    <div className="k-grid-backdrop flex min-h-[calc(100vh-4rem)] items-center justify-center px-5 py-14">
      <div className="k-panel k-border w-full max-w-md rounded-lg border p-8">
        <button onClick={() => navigate('/')} className="mb-6">
          <KroniumLogo size={32} />
        </button>
        <h1 className="font-display k-text text-2xl font-bold">Sign in to KRONIUM CAD</h1>
        <p className="k-text-muted mt-1 text-xs leading-relaxed">
          Preview workspace mode: creates a local browser session. Backend JWT &amp; Google OAuth connect in a future release.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <label className="flex flex-col gap-1.5">
            <span className="k-text text-xs font-medium">Work Email</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="engineer@company.com"
              className="k-panel-alt k-border k-text h-10 rounded border px-3 text-sm"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <span className="k-text text-xs font-medium">Password</span>
              <button
                type="button"
                onClick={() => navigate('/forgot-password')}
                className="text-[11px] font-medium text-[var(--k-primary)] hover:underline"
              >
                Forgot password?
              </button>
            </div>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="k-panel-alt k-border k-text h-10 rounded border px-3 text-sm"
            />
          </label>
          {error && <p className="text-xs text-[var(--k-danger)]">{error}</p>}

          <button
            type="submit"
            className="k-primary-btn w-full rounded py-2.5 text-sm font-semibold"
          >
            Sign In
          </button>
        </form>

        <p className="k-text-muted mt-6 text-center text-xs">
          New to KRONIUM CAD?{' '}
          <button
            onClick={() => navigate('/signup')}
            className="font-semibold text-[var(--k-primary)] hover:underline"
          >
            Create an account
          </button>
        </p>
      </div>
    </div>
  );
};

export const SignUpPage: React.FC = () => {
  const navigate = usePlatformStore((s) => s.navigate);
  const signUpLocal = usePlatformStore((s) => s.signUpLocal);

  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      setError('Enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Use at least 6 characters for your password.');
      return;
    }
    setError('');
    signUpLocal(name, email, company);
    navigate('/dashboard');
  };

  return (
    <div className="k-grid-backdrop flex min-h-[calc(100vh-4rem)] items-center justify-center px-5 py-14">
      <div className="k-panel k-border w-full max-w-md rounded-lg border p-8">
        <button onClick={() => navigate('/')} className="mb-6">
          <KroniumLogo size={32} />
        </button>
        <h1 className="font-display k-text text-2xl font-bold">Create your free account</h1>
        <p className="k-text-muted mt-1 text-xs leading-relaxed">
          Starts a local preview workspace profile tied to your browser storage. Email verification requires backend SMTP setup.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <label className="flex flex-col gap-1.5">
            <span className="k-text text-xs font-medium">Full Name</span>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Rohan Kulkarni"
              className="k-panel-alt k-border k-text h-10 rounded border px-3 text-sm"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="k-text text-xs font-medium">Company / University (optional)</span>
            <input
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              placeholder="Independent Engineering"
              className="k-panel-alt k-border k-text h-10 rounded border px-3 text-sm"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="k-text text-xs font-medium">Email</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="engineer@company.com"
              className="k-panel-alt k-border k-text h-10 rounded border px-3 text-sm"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="k-text text-xs font-medium">Password</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              className="k-panel-alt k-border k-text h-10 rounded border px-3 text-sm"
            />
          </label>
          {error && <p className="text-xs text-[var(--k-danger)]">{error}</p>}

          <button
            type="submit"
            className="k-primary-btn w-full rounded py-2.5 text-sm font-semibold"
          >
            Create Free Account
          </button>
        </form>

        <p className="k-text-muted mt-6 text-center text-xs">
          Already have an account?{' '}
          <button
            onClick={() => navigate('/login')}
            className="font-semibold text-[var(--k-primary)] hover:underline"
          >
            Sign in
          </button>
        </p>
      </div>
    </div>
  );
};

export const ForgotPasswordPage: React.FC = () => {
  const navigate = usePlatformStore((s) => s.navigate);
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);

  return (
    <div className="k-grid-backdrop flex min-h-[calc(100vh-4rem)] items-center justify-center px-5 py-14">
      <div className="k-panel k-border w-full max-w-md rounded-lg border p-8">
        <button onClick={() => navigate('/')} className="mb-6">
          <KroniumLogo size={32} />
        </button>
        <h1 className="font-display k-text text-2xl font-bold">Reset password</h1>
        {sent ? (
          <div className="mt-4 space-y-4">
            <div className="flex items-start gap-2.5 text-sm k-text-muted">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--k-primary)]" />
              <p>
                Password reset flow is queued for backend SMTP integration. In preview mode, you can sign in immediately with any local session password.
              </p>
            </div>
            <button
              onClick={() => navigate('/login')}
              className="k-primary-btn w-full rounded py-2.5 text-sm font-semibold"
            >
              Back to Sign In
            </button>
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (email.includes('@')) setSent(true);
            }}
            className="mt-5 space-y-4"
          >
            <p className="k-text-muted text-xs leading-relaxed">
              Enter your email address. Actual reset links will be sent once the FastAPI auth service is deployed.
            </p>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="engineer@company.com"
              className="k-panel-alt k-border k-text h-10 w-full rounded border px-3 text-sm"
            />
            <button
              type="submit"
              className="k-primary-btn w-full rounded py-2.5 text-sm font-semibold"
            >
              Request Reset Link
            </button>
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="k-text-muted hover:k-text block w-full text-center text-xs"
            >
              Back to Sign In
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export const DashboardPage: React.FC = () => {
  const user = usePlatformStore((s) => s.user);
  const navigate = usePlatformStore((s) => s.navigate);
  const signOutLocal = usePlatformStore((s) => s.signOutLocal);

  const savedProjects = useCadStore((s) => s.savedProjects);
  const doc = useCadStore((s) => s.doc);
  const openLocalProject = useCadStore((s) => s.openLocalProject);
  const newBlankProject = useCadStore((s) => s.newBlankProject);
  const loadStarterProject = useCadStore((s) => s.loadStarterProject);
  const deleteLocalProject = useCadStore((s) => s.deleteLocalProject);
  const importFile = useCadStore((s) => s.importFile);

  const [query, setQuery] = useState('');
  const fileRef = useRef<HTMLInputElement | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return savedProjects;
    return savedProjects.filter(
      (p) =>
        p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q),
    );
  }, [savedProjects, query]);

  const storageKb = useMemo(() => {
    try {
      let bytes = 0;
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.startsWith('kronium_cad_')) {
          bytes += (localStorage.getItem(k)?.length ?? 0) * 2;
        }
      }
      return Math.max(1, Math.round(bytes / 1024));
    } catch {
      return 0;
    }
  }, [savedProjects]);

  const handleOpenInEditor = (projectId: string) => {
    openLocalProject(projectId);
    navigate('/editor');
  };

  return (
    <div className="k-bg min-h-[calc(100vh-4rem)] w-full">
      <div className="mx-auto max-w-7xl px-5 py-10 lg:px-8">
        {/* Top Greeting & Primary Action */}
        <div className="flex flex-col items-start justify-between gap-4 border-b k-border pb-6 sm:flex-row sm:items-center">
          <div>
            <h1 className="font-display k-text text-2xl font-bold tracking-tight sm:text-3xl">
              {user ? `Welcome, ${user.name}` : 'Engineering Dashboard'}
            </h1>
            <p className="k-text-muted mt-1 text-xs">
              {user ? `${user.email} · ${user.company}` : 'Local preview workspace'} · Plan: {user?.plan ?? 'Free'}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => fileRef.current?.click()}
              className="k-border k-hover k-text flex h-9 items-center gap-1.5 rounded border px-3 text-xs font-medium"
            >
              <Upload className="h-3.5 w-3.5" />
              Import .kcad / .stl
            </button>
            <button
              onClick={() => {
                newBlankProject();
                navigate('/editor');
              }}
              className="k-primary-btn flex h-9 items-center gap-1.5 rounded px-4 text-xs font-semibold"
            >
              <FilePlus2 className="h-3.5 w-3.5" />
              New CAD Project
            </button>
          </div>
        </div>

        {/* Workspace Summary Strip */}
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="k-panel k-border flex items-center gap-3.5 rounded-lg border p-4">
            <Box className="h-5 w-5 text-[var(--k-primary)]" />
            <div>
              <div className="k-text-faint text-[11px]">Saved Local Projects</div>
              <div className="font-mono-num k-text text-lg font-bold">{savedProjects.length}</div>
            </div>
          </div>
          <div className="k-panel k-border flex items-center gap-3.5 rounded-lg border p-4">
            <HardDrive className="h-5 w-5 text-[var(--k-primary)]" />
            <div>
              <div className="k-text-faint text-[11px]">Browser Storage Used</div>
              <div className="font-mono-num k-text text-lg font-bold">{storageKb} KB</div>
            </div>
          </div>
          <div className="k-panel k-border flex items-center justify-between gap-3 rounded-lg border p-4">
            <div className="flex items-center gap-3">
              <User className="h-5 w-5 text-[var(--k-primary)]" />
              <div>
                <div className="k-text-faint text-[11px]">Workspace Session</div>
                <div className="k-text text-sm font-semibold">{user ? user.plan : 'Guest (Local)'}</div>
              </div>
            </div>
            {user ? (
              <button
                onClick={() => {
                  signOutLocal();
                  navigate('/');
                }}
                className="k-hover k-border k-text-muted hover:k-text flex items-center gap-1 rounded border px-2.5 py-1 text-[11px]"
              >
                <LogOut className="h-3 w-3" />
                Sign Out
              </button>
            ) : (
              <button
                onClick={() => navigate('/login')}
                className="text-xs font-semibold text-[var(--k-primary)] hover:underline"
              >
                Sign In
              </button>
            )}
          </div>
        </div>

        {/* Projects List */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display k-text text-lg font-semibold">Recent CAD Projects</h2>
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="k-text-faint pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search projects..."
                className="k-panel k-border k-text h-8 w-52 rounded border pr-3 pl-8 text-xs"
              />
            </div>
            <button
              onClick={() => {
                loadStarterProject();
                navigate('/editor');
              }}
              className="k-border k-hover k-text h-8 rounded border px-3 text-xs font-medium whitespace-nowrap"
            >
              Load Starter Bracket
            </button>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((p) => (
            <div
              key={p.id}
              className={`k-panel flex flex-col justify-between rounded-lg border p-5 ${
                p.id === doc.id ? 'border-[var(--k-primary)]' : 'k-border'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-display k-text truncate text-base font-semibold">{p.name}</h3>
                  {p.id === doc.id && (
                    <span className="shrink-0 text-[10px] font-medium text-[var(--k-primary)]">
                      Active
                    </span>
                  )}
                </div>
                <p className="k-text-muted mt-1 line-clamp-2 text-xs">
                  {p.description || 'Parametric mechanical CAD document'}
                </p>
                <div className="k-text-faint mt-3 flex items-center gap-2 font-mono-num text-[11px]">
                  <span>Rev {p.revision}</span>
                  <span>·</span>
                  <span>{p.featureCount} features</span>
                  <span>·</span>
                  <span>{new Date(p.updatedAt).toLocaleDateString()}</span>
                </div>
              </div>

              <div className="k-border-subtle mt-5 flex items-center justify-between border-t pt-3">
                <button
                  onClick={() => handleOpenInEditor(p.id)}
                  className="k-primary-btn flex items-center gap-1.5 rounded px-3.5 py-1.5 text-xs font-semibold"
                >
                  <FolderOpen className="h-3.5 w-3.5" />
                  Open in Editor
                  <ArrowRight className="h-3 w-3" />
                </button>
                <button
                  onClick={() => deleteLocalProject(p.id)}
                  className="k-hover rounded p-1.5 text-[var(--k-danger)]"
                  title="Delete local project"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <input
          ref={fileRef}
          type="file"
          accept=".kcad,.json,.stl,.obj"
          onChange={async (e) => {
            const f = e.target.files?.[0];
            if (f) {
              await importFile(f);
              navigate('/editor');
            }
            e.target.value = '';
          }}
          className="hidden"
        />
      </div>
    </div>
  );
};
