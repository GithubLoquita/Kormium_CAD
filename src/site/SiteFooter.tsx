import React from 'react';
import { Github, Linkedin, Youtube } from 'lucide-react';
import { KroniumLogo } from '../components/KroniumLogo';
import { usePlatformStore, type AppRoute } from '../store/platformStore';

const COLUMNS: { title: string; links: { label: string; route: AppRoute }[] }[] = [
  {
    title: 'Products',
    links: [
      { label: 'Sketcher', route: '/products/sketcher' },
      { label: 'Part Design', route: '/products/part-design' },
      { label: 'Assembly', route: '/products/assembly' },
      { label: 'Drawing', route: '/products' },
      { label: 'Simulation (Planned)', route: '/products' },
    ],
  },
  {
    title: 'Resources',
    links: [
      { label: 'Documentation', route: '/documentation' },
      { label: 'Tutorials & Guides', route: '/resources' },
      { label: 'Kernel Architecture', route: '/documentation' },
      { label: 'Download', route: '/download' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'Enterprise', route: '/enterprise' },
      { label: 'Solutions', route: '/solutions' },
      { label: 'Pricing', route: '/pricing' },
      { label: 'Contact Sales', route: '/contact' },
    ],
  },
  {
    title: 'Legal',
    links: [
      { label: 'Privacy Policy', route: '/privacy' },
      { label: 'Terms of Service', route: '/terms' },
      { label: 'Licensing Notes', route: '/terms' },
    ],
  },
];

export const SiteFooter: React.FC = () => {
  const navigate = usePlatformStore((s) => s.navigate);

  return (
    <footer className="k-sidebar k-border border-t">
      <div className="mx-auto max-w-7xl px-5 py-14 lg:px-8">
        <div className="grid grid-cols-2 gap-10 md:grid-cols-6">
          <div className="col-span-2">
            <button onClick={() => navigate('/')} className="text-left">
              <KroniumLogo size={30} />
            </button>
            <p className="k-text-muted mt-3 max-w-xs text-xs leading-relaxed">
              Design Beyond Dimensions. An independent mechanical CAD platform built for precision engineering workflows across web, Windows, and Linux.
            </p>
            <div className="mt-5 flex items-center gap-3">
              <a
                href="https://github.com"
                target="_blank"
                rel="noreferrer"
                className="k-hover k-border k-text-muted hover:k-text rounded border p-2 transition-colors"
                aria-label="KRONIUM CAD on GitHub"
              >
                <Github className="h-4 w-4" />
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noreferrer"
                className="k-hover k-border k-text-muted hover:k-text rounded border p-2 transition-colors"
                aria-label="KRONIUM CAD on LinkedIn"
              >
                <Linkedin className="h-4 w-4" />
              </a>
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noreferrer"
                className="k-hover k-border k-text-muted hover:k-text rounded border p-2 transition-colors"
                aria-label="KRONIUM CAD on YouTube"
              >
                <Youtube className="h-4 w-4" />
              </a>
            </div>
          </div>

          {COLUMNS.map((col) => (
            <div key={col.title}>
              <h3 className="k-text text-xs font-semibold">{col.title}</h3>
              <ul className="mt-3 space-y-2">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <button
                      onClick={() => navigate(link.route)}
                      className="k-text-muted hover:k-text text-left text-xs transition-colors"
                    >
                      {link.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="k-border-subtle mt-12 flex flex-col items-start justify-between gap-3 border-t pt-6 text-xs sm:flex-row sm:items-center">
          <p className="k-text-faint">
            © {new Date().getFullYear()} KRONIUM CAD. All rights reserved.
          </p>
          <p className="k-text-faint">
            Preview v0.1 web workspace active · Native OCCT WASM kernel in development.
          </p>
        </div>
      </div>
    </footer>
  );
};
