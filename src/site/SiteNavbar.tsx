import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  Menu,
  Moon,
  Sun,
  X,
} from 'lucide-react';
import { KroniumLogo } from '../components/KroniumLogo';
import { usePlatformStore, type AppRoute } from '../store/platformStore';
import { useCadStore } from '../store/cadStore';

const PRODUCT_ITEMS: { label: string; desc: string; route: AppRoute }[] = [
  { label: 'KRONIUM Sketcher', desc: '2D profiles & dimensional constraints', route: '/products/sketcher' },
  { label: 'KRONIUM Part Design', desc: 'Parametric solids & feature modeling', route: '/products/part-design' },
  { label: 'KRONIUM Assembly', desc: 'Multi-part joints & interference checks', route: '/products/assembly' },
  { label: 'KRONIUM Drawing', desc: 'ISO orthographic sheets & PDF output', route: '/products' },
  { label: 'KRONIUM Simulation', desc: 'Planned FEA & structural module', route: '/products' },
];

const SOLUTION_ITEMS: { label: string; desc: string; route: AppRoute }[] = [
  { label: 'Mechanical Engineering', desc: 'Precision machinery & tooling workflows', route: '/solutions' },
  { label: 'Product Design', desc: 'Enclosures, consumer hardware & housings', route: '/solutions' },
  { label: 'Manufacturing', desc: 'CNC, sheet metal & fabrication readiness', route: '/solutions' },
  { label: 'Education', desc: 'Accessible browser CAD for engineering students', route: '/solutions' },
  { label: 'Industrial Design', desc: 'Concept surfacing & ergonomic prototyping', route: '/solutions' },
];

export const SiteNavbar: React.FC = () => {
  const route = usePlatformStore((s) => s.route);
  const user = usePlatformStore((s) => s.user);
  const navigate = usePlatformStore((s) => s.navigate);
  const theme = useCadStore((s) => s.theme);
  const toggleTheme = useCadStore((s) => s.toggleTheme);

  const [openMenu, setOpenMenu] = useState<'products' | 'solutions' | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    window.addEventListener('mousedown', onOutside);
    return () => window.removeEventListener('mousedown', onOutside);
  }, []);

  const go = (to: AppRoute) => {
    navigate(to);
    setOpenMenu(null);
    setMobileOpen(false);
  };

  return (
    <header
      ref={navRef}
      className="k-bg k-border sticky top-0 z-40 w-full border-b bg-[var(--k-bg)]/95"
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-5 lg:px-8">
        {/* Left: Official Cloudinary K Monogram + Wordmark */}
        <button
          onClick={() => go('/')}
          className="shrink-0 focus-visible:outline-2"
          aria-label="KRONIUM CAD Home"
        >
          <KroniumLogo size={28} />
        </button>

        {/* Center: Primary Navigation Links */}
        <nav className="hidden items-center gap-6 lg:flex" aria-label="Primary navigation">
          {/* Products Dropdown */}
          <div className="relative">
            <button
              onClick={() => setOpenMenu(openMenu === 'products' ? null : 'products')}
              className={`flex items-center gap-1 py-1 text-[13px] font-medium whitespace-nowrap transition-colors ${
                route.startsWith('/products') ? 'text-[var(--k-primary)]' : 'k-text-muted hover:k-text'
              }`}
            >
              <span>Products</span>
              <ChevronDown className="h-3.5 w-3.5 opacity-70" />
            </button>
            {openMenu === 'products' && (
              <div className="k-panel k-border absolute top-10 left-0 z-50 w-72 rounded-md border p-1.5 shadow-xl">
                {PRODUCT_ITEMS.map((item) => (
                  <button
                    key={item.label}
                    onClick={() => go(item.route)}
                    className="k-hover flex w-full flex-col rounded px-3 py-2 text-left transition-colors"
                  >
                    <span className="k-text text-xs font-semibold">{item.label}</span>
                    <span className="k-text-faint mt-0.5 text-[11px]">{item.desc}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Solutions Dropdown */}
          <div className="relative">
            <button
              onClick={() => setOpenMenu(openMenu === 'solutions' ? null : 'solutions')}
              className={`flex items-center gap-1 py-1 text-[13px] font-medium whitespace-nowrap transition-colors ${
                route === '/solutions' ? 'text-[var(--k-primary)]' : 'k-text-muted hover:k-text'
              }`}
            >
              <span>Solutions</span>
              <ChevronDown className="h-3.5 w-3.5 opacity-70" />
            </button>
            {openMenu === 'solutions' && (
              <div className="k-panel k-border absolute top-10 left-0 z-50 w-72 rounded-md border p-1.5 shadow-xl">
                {SOLUTION_ITEMS.map((item) => (
                  <button
                    key={item.label}
                    onClick={() => go(item.route)}
                    className="k-hover flex w-full flex-col rounded px-3 py-2 text-left transition-colors"
                  >
                    <span className="k-text text-xs font-semibold">{item.label}</span>
                    <span className="k-text-faint mt-0.5 text-[11px]">{item.desc}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            onClick={() => go('/enterprise')}
            className={`py-1 text-[13px] font-medium whitespace-nowrap transition-colors ${
              route === '/enterprise' ? 'text-[var(--k-primary)]' : 'k-text-muted hover:k-text'
            }`}
          >
            Enterprise
          </button>

          <button
            onClick={() => go('/resources')}
            className={`py-1 text-[13px] font-medium whitespace-nowrap transition-colors ${
              route === '/resources' || route === '/documentation'
                ? 'text-[var(--k-primary)]'
                : 'k-text-muted hover:k-text'
            }`}
          >
            Resources
          </button>

          <button
            onClick={() => go('/pricing')}
            className={`py-1 text-[13px] font-medium whitespace-nowrap transition-colors ${
              route === '/pricing' ? 'text-[var(--k-primary)]' : 'k-text-muted hover:k-text'
            }`}
          >
            Pricing
          </button>
        </nav>

        {/* Right: Actions */}
        <div className="hidden items-center gap-3 lg:flex">
          <button
            onClick={toggleTheme}
            className="k-hover k-text-muted hover:k-text rounded p-2 transition-colors"
            title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            aria-label="Toggle color theme"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          {user ? (
            <button
              onClick={() => go('/dashboard')}
              className="k-text-muted hover:k-text text-[13px] font-medium whitespace-nowrap"
            >
              Dashboard
            </button>
          ) : (
            <button
              onClick={() => go('/login')}
              className="k-text-muted hover:k-text text-[13px] font-medium whitespace-nowrap"
            >
              Sign In
            </button>
          )}

          <button
            onClick={() => go('/download')}
            className="k-border k-hover k-text rounded border px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors"
          >
            Free Download
          </button>

          <button
            onClick={() => go('/editor')}
            className="k-primary-btn rounded px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors"
          >
            Launch Web CAD
          </button>
        </div>

        {/* Mobile Toggle */}
        <div className="flex items-center gap-2 lg:hidden">
          <button
            onClick={toggleTheme}
            className="k-hover k-text-muted rounded p-2"
            aria-label="Toggle color theme"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          <button
            onClick={() => setMobileOpen((v) => !v)}
            className="k-hover k-text rounded p-2"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="k-panel k-border border-t px-5 py-4 lg:hidden">
          <div className="flex flex-col gap-1">
            {(
              [
                ['Products', '/products'],
                ['Solutions', '/solutions'],
                ['Enterprise', '/enterprise'],
                ['Resources', '/resources'],
                ['Pricing', '/pricing'],
                ['Download', '/download'],
                ['Documentation', '/documentation'],
                ['Contact', '/contact'],
              ] as [string, AppRoute][]
            ).map(([lbl, r]) => (
              <button
                key={lbl}
                onClick={() => go(r)}
                className="k-hover k-text rounded px-2 py-2 text-left text-sm font-medium"
              >
                {lbl}
              </button>
            ))}
          </div>
          <div className="k-border-subtle mt-4 flex flex-col gap-2 border-t pt-4">
            <button
              onClick={() => go(user ? '/dashboard' : '/login')}
              className="k-border k-text rounded border px-4 py-2 text-sm font-medium"
            >
              {user ? 'Open Dashboard' : 'Sign In'}
            </button>
            <button
              onClick={() => go('/editor')}
              className="k-primary-btn rounded px-4 py-2 text-sm font-semibold"
            >
              Launch Web CAD
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
