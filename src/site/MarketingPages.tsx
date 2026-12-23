import React from 'react';
import {
  ArrowRight,
  Check,
  Code2,
  Database,
  Download,
  Globe,
  Layers,
  Lock,
  Monitor,
  Server,
  ShieldCheck,
  Terminal,
  Wrench,
  BookOpen,
} from 'lucide-react';
import { EnterpriseContactForm } from './EnterpriseContactForm';
import { usePlatformStore } from '../store/platformStore';

const IMG_HOUSING = '/src/assets/images/cad_part_machined_housing_1798059913545.jpg';
const IMG_GEARBOX = '/src/assets/images/cad_assembly_gearbox_1798059914530.jpg';
const IMG_IMPELLER = '/src/assets/images/cad_simulation_concept_1798059914643.jpg';

const PageHeader: React.FC<{ kicker: string; title: string; subtitle: string }> = ({
  kicker,
  title,
  subtitle,
}) => (
  <div className="k-grid-backdrop k-border border-b">
    <div className="mx-auto max-w-7xl px-5 py-16 lg:px-8">
      <p className="text-xs font-semibold text-[var(--k-primary)]">{kicker}</p>
      <h1 className="font-display k-text mt-3 max-w-3xl text-3xl font-bold tracking-tight sm:text-5xl [text-wrap:balance]">
        {title}
      </h1>
      <p className="k-text-muted mt-4 max-w-2xl text-sm leading-relaxed sm:text-base">
        {subtitle}
      </p>
    </div>
  </div>
);

export const ProductsPage: React.FC<{ focus?: 'all' | 'sketcher' | 'part-design' | 'assembly' }> = ({
  focus = 'all',
}) => {
  const navigate = usePlatformStore((s) => s.navigate);

  const meta =
    focus === 'sketcher'
      ? {
          kicker: 'KRONIUM Sketcher',
          title: 'Planar 2D sketching and dimensional contours',
          subtitle:
            'Draft outer profiles, inner circular bores, and rectangular slots on XY, XZ, or YZ planes with origin, equal, horizontal, and vertical constraints.',
        }
      : focus === 'part-design'
      ? {
          kicker: 'KRONIUM Part Design',
          title: 'Parametric solid modeling built for engineering rigor',
          subtitle:
            'Create editable primitives and sketch extrusions inside a dependency-ordered feature tree. Exact B-Rep fillets, chamfers, and Booleans arrive with OCCT WASM.',
        }
      : focus === 'assembly'
      ? {
          kicker: 'KRONIUM Assembly',
          title: 'Structured multi-body assemblies and planned kinematics',
          subtitle:
            'Organize parts across body hierarchies with visibility, lock, and suppression controls today. Revolute, slider, rigid joints, and interference checks are planned.',
        }
      : {
          kicker: 'KRONIUM CAD Suite',
          title: 'Unified engineering modules across the product lifecycle',
          subtitle:
            'From 2D sketch contours and 3D solid modeling to multi-body organization, ISO drawing sheets, and future structural simulation.',
        };

  return (
    <div>
      <PageHeader {...meta} />
      <div className="mx-auto max-w-7xl space-y-12 px-5 py-16 lg:px-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {[
            {
              title: 'Sketcher',
              status: 'Active in v0.1 Preview',
              desc: 'Rectangles, circles, polygons, inner cutout holes, constraint metadata, and live millimeter SVG canvas.',
              route: '/products/sketcher' as const,
            },
            {
              title: 'Part Design',
              status: 'Active in v0.1 Preview',
              desc: 'Box, Cylinder, Sphere, Cone, Torus, Wedge, Extrude, live mass/volume stats, materials, and .kcad save.',
              route: '/products/part-design' as const,
            },
            {
              title: 'Assembly',
              status: 'Multi-body active · Joints planned',
              desc: 'Body containers, lock/suppress states, and component organization prepared for kinematic joint solvers.',
              route: '/products/assembly' as const,
            },
          ].map((card) => (
            <div key={card.title} className="k-panel k-border flex flex-col justify-between rounded-lg border p-6">
              <div>
                <div className="k-text-faint text-[11px] font-medium">{card.status}</div>
                <h2 className="font-display k-text mt-2 text-xl font-semibold">{card.title}</h2>
                <p className="k-text-muted mt-2 text-sm leading-relaxed">{card.desc}</p>
              </div>
              <div className="mt-6 flex items-center gap-3">
                <button
                  onClick={() => navigate('/editor')}
                  className="k-primary-btn rounded px-4 py-2 text-xs font-semibold"
                >
                  Open in Web CAD
                </button>
                <button
                  onClick={() => navigate(card.route)}
                  className="k-text-muted hover:k-text text-xs font-medium"
                >
                  Details
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="k-panel k-border overflow-hidden rounded-lg border">
          <div className="grid grid-cols-1 lg:grid-cols-2">
            <img
              src={focus === 'assembly' ? IMG_GEARBOX : IMG_HOUSING}
              alt="KRONIUM CAD precision mechanical render"
              referrerPolicy="no-referrer"
              className="h-72 w-full object-cover lg:h-full"
            />
            <div className="flex flex-col justify-center p-8">
              <p className="text-xs font-semibold text-[var(--k-primary)]">Kernel Architecture</p>
              <h3 className="font-display k-text mt-2 text-2xl font-bold">
                Built behind a replaceable geometry adapter
              </h3>
              <p className="k-text-muted mt-3 text-sm leading-relaxed">
                KRONIUM CAD v0.1 uses a Three.js BufferGeometry preview adapter for fast browser responsiveness and STL/OBJ/GLTF exchange. Open CASCADE Technology (OCCT) WebAssembly and FastAPI backend services plug directly into the same interface for exact B-Rep STEP/IGES solids.
              </p>
              <button
                onClick={() => navigate('/documentation')}
                className="mt-6 inline-flex w-fit items-center gap-2 text-xs font-semibold text-[var(--k-primary)]"
              >
                Inspect architecture docs <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const SolutionsPage: React.FC = () => {
  const navigate = usePlatformStore((s) => s.navigate);
  const industries = [
    {
      title: 'Mechanical Engineering',
      desc: 'Model brackets, housings, shafts, and fixtures with real physical material densities and instant bounding dimensions.',
    },
    {
      title: 'Product Design',
      desc: 'Iterate consumer enclosures and hardware ergonomics rapidly in the browser without heavy desktop installs.',
    },
    {
      title: 'Manufacturing',
      desc: 'Export clean STL, OBJ, and GLTF meshes today and prepare ISO A3 orthographic drawing sheets for fabrication review.',
    },
    {
      title: 'Education',
      desc: 'Give students immediate access to a parametric CAD model tree, 2D sketching, and coordinate-system fundamentals on any OS.',
    },
    {
      title: 'Industrial Design',
      desc: 'Explore PBR metallic finishes including anodized aluminum, brushed steel, brass, and engineering polymers in real time.',
    },
  ];

  return (
    <div>
      <PageHeader
        kicker="Industry Solutions"
        title="Precision workflows for every engineering discipline"
        subtitle="Whether you are teaching CAD fundamentals or prototyping machined housings, KRONIUM CAD adapts to desktop and browser environments."
      />
      <div className="mx-auto max-w-7xl px-5 py-16 lg:px-8">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {industries.map((ind, i) => (
            <div key={ind.title} className="k-panel k-border rounded-lg border p-6">
              <div className="font-mono-num text-xs text-[var(--k-primary)]">
                0{i + 1}
              </div>
              <h2 className="font-display k-text mt-3 text-lg font-semibold">{ind.title}</h2>
              <p className="k-text-muted mt-2 text-sm leading-relaxed">{ind.desc}</p>
            </div>
          ))}
        </div>

        <div className="mt-12 flex items-center justify-between gap-4 rounded-lg border border-[var(--k-border)] bg-[var(--k-sidebar)] p-8">
          <div>
            <h3 className="font-display k-text text-xl font-bold">Ready to test a part?</h3>
            <p className="k-text-muted mt-1 text-sm">
              Launch the browser workspace directly with the editable Flanged Bearing Bracket starter assembly.
            </p>
          </div>
          <button
            onClick={() => navigate('/editor')}
            className="k-primary-btn shrink-0 rounded px-5 py-2.5 text-sm font-semibold whitespace-nowrap"
          >
            Launch Web CAD
          </button>
        </div>
      </div>
    </div>
  );
};

export const PricingPage: React.FC = () => {
  const navigate = usePlatformStore((s) => s.navigate);

  const plans = [
    {
      name: 'Free',
      price: '₹0',
      period: '/ Forever',
      highlight: false,
      note: 'Available in v0.1 Preview',
      features: [
        'Basic 3D modelling & primitive shapes',
        '2D sketching tools & extrusion',
        'Local project saving (.kcad)',
        'STL / OBJ / GLTF export',
        'ISO drawing sheet SVG & Print/PDF',
        'STEP/STL support when OCCT kernel is available',
        'Community documentation',
      ],
      cta: 'Get Started Free',
      action: () => navigate('/editor'),
    },
    {
      name: 'Professional',
      price: '₹499',
      period: '/ month',
      highlight: true,
      note: 'Proposed commercial plan — payments not enabled',
      features: [
        'Advanced part modelling workflows',
        'Expanded 2D constraint solver tools',
        'Increased cloud project storage (planned)',
        'Revision & project version history',
        'Additional industrial export formats',
        'Priority technical support',
      ],
      cta: 'Join Early Interest',
      action: () => navigate('/contact'),
    },
    {
      name: 'Enterprise',
      price: 'Custom',
      period: '/ Contact Sales',
      highlight: false,
      note: 'Custom deployment & SLA architecture',
      features: [
        'Team & organization workspaces',
        'Centralized project & asset governance',
        'Role-based access control (RBAC)',
        'Docker / self-hosted deployment options',
        'Custom API & ERP/PLM integrations',
        'Dedicated onboarding & support',
      ],
      cta: 'Contact Enterprise Sales',
      action: () => navigate('/enterprise'),
    },
  ];

  return (
    <div>
      <PageHeader
        kicker="Pricing"
        title="Transparent plans for individuals and engineering teams"
        subtitle="Proposed commercial pricing structure. Online payments (Stripe / Razorpay) remain disabled until production feature limits and cloud subscriptions are finalized."
      />
      <div className="mx-auto max-w-7xl px-5 py-16 lg:px-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {plans.map((p) => (
            <div
              key={p.name}
              className={`k-panel flex flex-col justify-between rounded-lg border p-7 ${
                p.highlight ? 'border-[var(--k-primary)]' : 'k-border'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-display k-text text-xl font-bold">{p.name}</h2>
                  <span className="text-[11px] font-medium text-[var(--k-primary)]">
                    {p.highlight ? 'Proposed' : ''}
                  </span>
                </div>
                <div className="font-display k-text mt-4 flex items-baseline gap-1 text-4xl font-bold">
                  <span>{p.price}</span>
                  <span className="k-text-faint text-sm font-normal">{p.period}</span>
                </div>
                <p className="k-text-faint mt-2 text-[11px]">{p.note}</p>

                <ul className="mt-6 space-y-3 text-sm k-text-muted">
                  {p.features.map((f) => (
                    <li key={f} className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[var(--k-primary)]" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <button
                onClick={p.action}
                className={`mt-8 w-full rounded py-2.5 text-sm font-semibold transition-colors ${
                  p.highlight
                    ? 'k-primary-btn'
                    : 'k-border k-hover k-text border'
                }`}
              >
                {p.cta}
              </button>
            </div>
          ))}
        </div>

        <div className="k-panel k-border mt-10 rounded-lg border p-6 text-xs k-text-muted">
          <strong className="k-text">Payment Integration Architecture:</strong> KRONIUM CAD is architected to support Stripe (international cards) and Razorpay (UPI, cards, and netbanking for India) with server-side webhook signature verification once FastAPI billing endpoints are deployed.
        </div>
      </div>
    </div>
  );
};

export const EnterprisePage: React.FC = () => (
  <div>
    <PageHeader
      kicker="Enterprise"
      title="Engineering Collaboration at Enterprise Scale."
      subtitle="Centralized project governance, role-based access control, S3-compatible object storage, and containerized deployment options for growing engineering organizations."
    />
    <div className="mx-auto grid max-w-7xl grid-cols-1 items-start gap-12 px-5 py-16 lg:grid-cols-12 lg:px-8">
      <div className="space-y-6 lg:col-span-5">
        {[
          {
            icon: <Layers className="h-5 w-5" />,
            title: 'Organization Workspaces',
            desc: 'Separate manufacturing programs, client projects, and shared hardware component libraries.',
          },
          {
            icon: <ShieldCheck className="h-5 w-5" />,
            title: 'Role-Based Permissions',
            desc: 'Distinct roles for Admins, Lead Engineers, Contributors, and Read-Only Manufacturing Reviewers.',
          },
          {
            icon: <Database className="h-5 w-5" />,
            title: 'PostgreSQL + Object Storage',
            desc: 'Relational metadata, version logs, and ownership separated from binary CAD payloads stored in S3-compatible buckets.',
          },
          {
            icon: <Server className="h-5 w-5" />,
            title: 'Docker & Private Cloud Ready',
            desc: 'Clean separation between React frontend, FastAPI CAD services, PostgreSQL, Redis, and OCCT workers.',
          },
        ].map((item) => (
          <div key={item.title} className="k-panel k-border flex gap-4 rounded-lg border p-5">
            <span className="shrink-0 text-[var(--k-primary)]">{item.icon}</span>
            <div>
              <h2 className="font-display k-text text-sm font-semibold">{item.title}</h2>
              <p className="k-text-muted mt-1 text-xs leading-relaxed">{item.desc}</p>
            </div>
          </div>
        ))}
      </div>
      <div className="lg:col-span-7">
        <EnterpriseContactForm />
      </div>
    </div>
  </div>
);

export const DownloadPage: React.FC = () => {
  const navigate = usePlatformStore((s) => s.navigate);

  return (
    <div>
      <PageHeader
        kicker="Downloads"
        title="Start Designing. Start Building."
        subtitle="Use the KRONIUM CAD Web App immediately in your browser. Desktop installers for Windows and Linux will be enabled once tested builds are published."
      />
      <div className="mx-auto max-w-7xl px-5 py-16 lg:px-8">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="k-panel flex flex-col justify-between rounded-lg border border-[var(--k-primary)] p-7">
            <div>
              <Globe className="h-7 w-7 text-[var(--k-primary)]" />
              <h2 className="font-display k-text mt-4 text-xl font-bold">Web Application</h2>
              <p className="k-text-muted mt-2 text-sm leading-relaxed">
                Active now. Compatible with modern Chrome, Edge, Firefox, and Safari browsers supporting WebGL.
              </p>
              <div className="k-text-faint mt-4 font-mono-num text-xs">
                Channel: Preview v0.1
              </div>
            </div>
            <button
              onClick={() => navigate('/editor')}
              className="k-primary-btn mt-8 flex w-full items-center justify-center gap-2 rounded py-2.5 text-sm font-semibold"
            >
              Launch Web CAD <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="k-panel k-border flex flex-col justify-between rounded-lg border p-7">
            <div>
              <Monitor className="h-7 w-7 k-text-muted" />
              <h2 className="font-display k-text mt-4 text-xl font-bold">Windows (x64)</h2>
              <p className="k-text-muted mt-2 text-sm leading-relaxed">
                Native installer planned for Windows 10 and Windows 11 with bundled OCCT geometry kernel support.
              </p>
              <div className="k-text-faint mt-4 font-mono-num text-xs">
                Status: Coming Soon
              </div>
            </div>
            <button
              disabled
              className="k-panel-alt k-border k-text-faint mt-8 flex w-full cursor-not-allowed items-center justify-center gap-2 rounded border py-2.5 text-sm font-semibold"
            >
              <Download className="h-4 w-4" />
              Coming Soon
            </button>
          </div>

          <div className="k-panel k-border flex flex-col justify-between rounded-lg border p-7">
            <div>
              <Terminal className="h-7 w-7 k-text-muted" />
              <h2 className="font-display k-text mt-4 text-xl font-bold">Linux (AppImage / .deb)</h2>
              <p className="k-text-muted mt-2 text-sm leading-relaxed">
                Target builds for Ubuntu LTS, Fedora, and Arch Linux workstations using native C++/OCCT libraries.
              </p>
              <div className="k-text-faint mt-4 font-mono-num text-xs">
                Status: Coming Soon
              </div>
            </div>
            <button
              disabled
              className="k-panel-alt k-border k-text-faint mt-8 flex w-full cursor-not-allowed items-center justify-center gap-2 rounded border py-2.5 text-sm font-semibold"
            >
              <Download className="h-4 w-4" />
              Coming Soon
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export const DocumentationPage: React.FC = () => (
  <div>
    <PageHeader
      kicker="Documentation & Architecture"
      title="Technical reference for KRONIUM CAD v0.1"
      subtitle="Understand the active preview geometry kernel, native .kcad schema, planned OCCT WebAssembly migration path, and PostgreSQL/FastAPI architecture."
    />
    <div className="mx-auto max-w-5xl space-y-10 px-5 py-16 lg:px-8">
      <section className="k-panel k-border rounded-lg border p-7">
        <div className="flex items-center gap-2 text-[var(--k-primary)]">
          <Code2 className="h-4 w-4" />
          <h2 className="font-display text-lg font-semibold k-text">01. CAD Kernel Adapter Interface</h2>
        </div>
        <p className="k-text-muted mt-3 text-sm leading-relaxed">
          All viewport primitives, sketch extrusions, mesh mass properties, and validations run through <span className="font-mono-num k-text">src/cad/kernelAdapter.ts</span>. Currently, <span className="font-mono-num k-text">PreviewThreeKernelAdapter</span> produces Three.js <span className="font-mono-num k-text">BufferGeometry</span> meshes for immediate browser interactivity. Exact B-Rep solids, Booleans, fillets, and STEP/IGES exchange are stubbed in <span className="font-mono-num k-text">src/cad/occtWasmStub.ts</span> pending Emscripten OCCT compilation.
        </p>
      </section>

      <section className="k-panel k-border rounded-lg border p-7">
        <div className="flex items-center gap-2 text-[var(--k-primary)]">
          <BookOpen className="h-4 w-4" />
          <h2 className="font-display text-lg font-semibold k-text">02. Native .kcad Project Format (v0.1.0)</h2>
        </div>
        <p className="k-text-muted mt-3 text-sm leading-relaxed">
          Every saved project exports as a versioned JSON document storing document metadata, units, body hierarchy, parametric feature definitions, dependencies, material IDs, colors, transforms, and camera configuration.
        </p>
        <pre className="k-panel-alt k-border mt-4 overflow-x-auto rounded border p-4 font-mono-num text-[11px] leading-relaxed k-text-muted">
{`{
  "schemaVersion": "0.1.0",
  "name": "Flanged Bearing Bracket",
  "units": "mm",
  "bodies": [{ "id": "body_main", "name": "Housing Body", "visible": true }],
  "features": [
    { "id": "feat_base_plate", "type": "box", "params": { "width": 140, "height": 14, "depth": 96 } }
  ]
}`}
        </pre>
      </section>

      <section className="k-panel k-border rounded-lg border p-7">
        <div className="flex items-center gap-2 text-[var(--k-primary)]">
          <Database className="h-4 w-4" />
          <h2 className="font-display text-lg font-semibold k-text">03. Target Backend & Database Entities</h2>
        </div>
        <p className="k-text-muted mt-3 text-sm leading-relaxed">
          The production backend targets Python FastAPI, PostgreSQL, Redis, and S3-compatible object storage with UUID keys and role-based access control:
        </p>
        <div className="mt-4 grid grid-cols-2 gap-2 font-mono-num text-xs sm:grid-cols-5">
          {[
            'Users',
            'Projects',
            'ProjectVersions',
            'ProjectFiles',
            'Folders',
            'Assemblies',
            'Components',
            'Materials',
            'SharedProjects',
            'ActivityLogs',
          ].map((t) => (
            <div key={t} className="k-panel-alt k-border rounded border px-3 py-2 text-center k-text-muted">
              {t}
            </div>
          ))}
        </div>
      </section>

      <section className="k-panel k-border overflow-hidden rounded-lg border">
        <div className="grid grid-cols-1 sm:grid-cols-3">
          <img
            src={IMG_IMPELLER}
            alt="Titanium centrifugal compressor impeller"
            referrerPolicy="no-referrer"
            className="h-44 w-full object-cover sm:h-full"
          />
          <div className="p-6 sm:col-span-2">
            <h3 className="font-display k-text text-base font-semibold">Simulation Roadmap Policy</h3>
            <p className="k-text-muted mt-2 text-xs leading-relaxed">
              KRONIUM CAD will never present synthetic or placeholder heatmaps as structural analysis. Static FEA, meshing, stress, deformation, and factor-of-safety tools will ship only once backed by a validated solver.
            </p>
          </div>
        </div>
      </section>
    </div>
  </div>
);

export const ResourcesPage: React.FC = () => {
  const navigate = usePlatformStore((s) => s.navigate);
  return (
    <div>
      <PageHeader
        kicker="Resources"
        title="Learn mechanical workflows in KRONIUM CAD"
        subtitle="Quick-start guides, keyboard shortcuts, and architecture references for engineers and developers."
      />
      <div className="mx-auto max-w-7xl px-5 py-16 lg:px-8">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="k-panel k-border rounded-lg border p-7">
            <Wrench className="h-5 w-5 text-[var(--k-primary)]" />
            <h2 className="font-display k-text mt-3 text-lg font-semibold">Quick-Start Part Workflow</h2>
            <ol className="k-text-muted mt-4 list-decimal space-y-2 pl-4 text-sm leading-relaxed">
              <li>Launch the Web CAD editor and inspect the starter Flanged Bearing Bracket.</li>
              <li>Click <strong>Sketch &amp; Extrude</strong> to author a profile with a center cutout hole.</li>
              <li>Select any solid in the viewport or Model Tree to edit dimensions and material.</li>
              <li>Save locally or download a native <span className="font-mono-num">.kcad</span> project file.</li>
              <li>Switch to <strong>Drawing</strong> view to export an ISO orthographic SVG or PDF sheet.</li>
            </ol>
            <button
              onClick={() => navigate('/editor')}
              className="k-primary-btn mt-6 rounded px-4 py-2 text-xs font-semibold"
            >
              Try in Web CAD
            </button>
          </div>

          <div className="k-panel k-border rounded-lg border p-7">
            <Lock className="h-5 w-5 text-[var(--k-primary)]" />
            <h2 className="font-display k-text mt-3 text-lg font-semibold">Keyboard Shortcuts</h2>
            <dl className="mt-4 space-y-2 font-mono-num text-xs">
              {[
                ['Ctrl / ⌘ + S', 'Save project to local workspace'],
                ['Ctrl / ⌘ + Z', 'Undo last modeling action'],
                ['Ctrl / ⌘ + Y', 'Redo modeling action'],
                ['F', 'Fit all visible solids in viewport'],
                ['G / R', 'Switch transform gizmo (Move / Rotate)'],
                ['P', 'Toggle Perspective / Orthographic camera'],
                ['Delete', 'Delete selected solid feature'],
                ['Esc', 'Close active modal or deselect'],
              ].map(([k, v]) => (
                <div key={k} className="k-border-subtle flex justify-between gap-4 border-b pb-1.5">
                  <dt className="k-text font-semibold">{k}</dt>
                  <dd className="k-text-muted text-right font-sans">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
};

export const ContactPage: React.FC = () => (
  <div>
    <PageHeader
      kicker="Contact"
      title="Talk to the KRONIUM CAD team"
      subtitle="Questions about enterprise deployments, academic programs, or upcoming OCCT features? Send your requirements below."
    />
    <div className="mx-auto max-w-3xl px-5 py-16 lg:px-8">
      <EnterpriseContactForm />
    </div>
  </div>
);

export const LegalPage: React.FC<{ kind: 'privacy' | 'terms' }> = ({ kind }) => (
  <div>
    <PageHeader
      kicker="Legal"
      title={kind === 'privacy' ? 'Privacy Policy' : 'Terms of Service'}
      subtitle="Transparent policy overview for the KRONIUM CAD v0.1 preview web platform."
    />
    <div className="mx-auto max-w-3xl space-y-6 px-5 py-16 text-sm leading-relaxed k-text-muted lg:px-8">
      {kind === 'privacy' ? (
        <>
          <p>
            In KRONIUM CAD Version 0.1, all CAD documents (<span className="font-mono-num">.kcad</span>), profile preferences, and inquiry drafts are stored strictly inside your own browser&apos;s <span className="font-mono-num">localStorage</span>. No CAD geometry or personal data is uploaded to third-party servers during preview operation.
          </p>
          <p>
            When optional cloud accounts, S3-compatible CAD file storage, and FastAPI authentication services are deployed in future releases, this policy will be updated with retention, encryption, and regional compliance details prior to enabling cloud uploads.
          </p>
        </>
      ) : (
        <>
          <p>
            KRONIUM CAD is an independent mechanical CAD software product. Version 0.1 is provided as a browser preview powered by a temporary Three.js mesh geometry adapter.
          </p>
          <p>
            Preview geometry, volume/mass calculations, and orthographic bounding envelopes should be verified independently before manufacturing release. Exact B-Rep solids and engineering simulations require validated OCCT/FEA modules scheduled for future releases.
          </p>
        </>
      )}
    </div>
  </div>
);
