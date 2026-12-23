import React from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  BookOpen,
  Box,
  Check,
  Cloud,
  Code2,
  Cpu,
  Download,
  FileSpreadsheet,
  FolderGit2,
  Layers,
  Lock,
  Monitor,
  PenTool,
  ShieldCheck,
  Users,
  Wrench,
  Terminal,
  Compass,
  GitBranch,
  Globe,
} from 'lucide-react';
import { HeroViewport3D } from './HeroViewport3D';
import { EnterpriseContactForm } from './EnterpriseContactForm';
import { usePlatformStore, type AppRoute } from '../store/platformStore';
import { useCadStore } from '../store/cadStore';

const IMG_HOUSING = '/src/assets/images/cad_part_machined_housing_1798059913545.jpg';
const IMG_GEARBOX = '/src/assets/images/cad_assembly_gearbox_1798059914530.jpg';
const IMG_BLUEPRINT = '/src/assets/images/cad_blueprint_drawing_1798059914766.jpg';
const IMG_IMPELLER = '/src/assets/images/cad_simulation_concept_1798059914643.jpg';

const FEATURES: {
  num: string;
  icon: React.ReactNode;
  title: string;
  desc: string;
  status: 'Available in v0.1 Preview' | 'Planned';
  route: AppRoute;
  span?: boolean;
}[] = [
  {
    num: '01',
    icon: <Box className="h-5 w-5" />,
    title: 'Parametric 3D Modelling',
    desc: 'Feature-based model tree with dependency tracking, undo/redo history, suppression, and live mass/volume properties.',
    status: 'Available in v0.1 Preview',
    route: '/products/part-design',
    span: true,
  },
  {
    num: '02',
    icon: <PenTool className="h-5 w-5" />,
    title: 'Advanced Sketching',
    desc: '2D planar profiles with rectangles, circles, polygons, inner cutout holes, constraints, and instant solid extrusion.',
    status: 'Available in v0.1 Preview',
    route: '/products/sketcher',
  },
  {
    num: '03',
    icon: <Wrench className="h-5 w-5" />,
    title: 'Mechanical Part Design',
    desc: 'Box, cylinder, sphere, cone, torus, and wedge solids with chamfer/bevel preview. Exact B-Rep fillet and Booleans follow OCCT WASM.',
    status: 'Available in v0.1 Preview',
    route: '/products/part-design',
  },
  {
    num: '04',
    icon: <Layers className="h-5 w-5" />,
    title: 'Assembly Management',
    desc: 'Multi-body organization active today; kinematic revolute/slider joints and interference detection in roadmap.',
    status: 'Planned',
    route: '/products/assembly',
  },
  {
    num: '05',
    icon: <FileSpreadsheet className="h-5 w-5" />,
    title: 'Engineering Drawings',
    desc: 'Generate ISO A3 orthographic envelope views, parts lists, title blocks, SVG exports, and print-ready PDF sheets.',
    status: 'Available in v0.1 Preview',
    route: '/products',
  },
  {
    num: '06',
    icon: <FolderGit2 className="h-5 w-5" />,
    title: 'CAD File Interoperability',
    desc: 'Save native .kcad projects and exchange STL, OBJ, and GLTF meshes directly in the browser. STEP/IGES queued for OCCT.',
    status: 'Available in v0.1 Preview',
    route: '/documentation',
  },
  {
    num: '07',
    icon: <Cloud className="h-5 w-5" />,
    title: 'Cloud Project Management',
    desc: 'Local browser workspace available immediately. FastAPI, PostgreSQL, and S3-compatible team sync planned.',
    status: 'Planned',
    route: '/enterprise',
  },
  {
    num: '08',
    icon: <Cpu className="h-5 w-5" />,
    title: 'Engineering Simulation',
    desc: 'Future structural meshing, stress, deformation, and factor-of-safety analysis — never faked with placeholder heatmaps.',
    status: 'Planned',
    route: '/products',
  },
];

const SHOWCASE_ITEMS: {
  id: string;
  kicker: string;
  title: string;
  desc: string;
  points: string[];
  badge: string;
  image?: string;
  imageAlt?: string;
  customVisual?: 'sketcher';
  route: AppRoute;
  cta: string;
}[] = [
  {
    id: 'sketcher',
    kicker: 'KRONIUM Sketcher',
    title: '2D drafting with structured contours and extrusion',
    desc: 'Start on XY, XZ, or YZ datum planes. Author outer contours, circular bores, and rectangular slots with explicit dimensions before generating 3D solid features.',
    points: [
      'Rectangles, circles, polygons, and inner cutout holes',
      'Horizontal, vertical, equal, and origin-fixed constraints',
      'Direct midplane and bevel-enabled extrusion into the model tree',
    ],
    badge: 'Interactive in v0.1 Preview',
    customVisual: 'sketcher',
    route: '/products/sketcher',
    cta: 'Explore Sketcher',
  },
  {
    id: 'part-design',
    kicker: 'KRONIUM Part Design',
    title: 'Precision mechanical geometry behind a modular kernel adapter',
    desc: 'Every solid is structured behind a stable TypeScript CAD kernel interface built to adopt Open CASCADE Technology (OCCT) WebAssembly without rewriting the workspace.',
    points: [
      'Real-time bounding box, surface area, volume, and mass calculation',
      'Engineering material library (Aluminum 6061, Steel 304, Brass, Titanium)',
      'Exact B-Rep fillets, chamfers, and Boolean operations targeted via OCCT',
    ],
    badge: 'Active Preview + OCCT Roadmap',
    image: IMG_HOUSING,
    imageAlt: 'CNC-machined bearing housing bracket with orange anodized retaining ring',
    route: '/products/part-design',
    cta: 'Explore Part Design',
  },
  {
    id: 'assembly',
    kicker: 'KRONIUM Assembly',
    title: 'Multi-body mechanical structures prepared for joints and mates',
    desc: 'Organize sub-components cleanly inside body hierarchies today, with full fixed, revolute, slider, and rigid assembly joints designed for upcoming releases.',
    points: [
      'Multi-body tree with visibility, lock, and suppression controls',
      'Planned kinematic joint solver and interference checking',
      'Structured component hierarchy compatible with native .kcad files',
    ],
    badge: 'Multi-body active · Joints in development',
    image: IMG_GEARBOX,
    imageAlt: 'Exploded isometric planetary gearbox assembly with brass bushings and helical gears',
    route: '/products/assembly',
    cta: 'Explore Assembly',
  },
  {
    id: 'drawing',
    kicker: 'KRONIUM Drawing',
    title: 'Documentation derived directly from your 3D model',
    desc: 'Produce ISO-formatted engineering sheets displaying Front, Top, and Right orthographic views, automatic overall dimensions, BOM material tables, and title blocks.',
    points: [
      'Instant vector SVG export and print-ready PDF output',
      'Live parts list populated with material names and estimated mass',
      'Hidden-line B-Rep projection planned alongside OCCT integration',
    ],
    badge: 'Available in v0.1 Preview',
    image: IMG_BLUEPRINT,
    imageAlt: 'Dark-mode technical orthographic blueprint of a flanged coupling bracket',
    route: '/editor',
    cta: 'Try Drawing Sheet',
  },
  {
    id: 'simulation',
    kicker: 'KRONIUM Simulation',
    title: 'Structural analysis engineered for honest accuracy',
    desc: 'Our future simulation module will integrate validated meshing and finite element solvers for static structural stress, deformation, and factor-of-safety studies.',
    points: [
      'Material property definitions already seeded in the part library',
      'Dedicated server-side solver architecture planned in FastAPI',
      'Zero fabricated or synthetic stress heatmaps',
    ],
    badge: 'Under Development — Future Module',
    image: IMG_IMPELLER,
    imageAlt: 'Five-axis milled titanium centrifugal compressor impeller on dark studio fixture',
    route: '/documentation',
    cta: 'Read Roadmap',
  },
];

const SketcherVectorVisual: React.FC = () => (
  <div className="k-panel k-border flex aspect-[16/9] w-full items-center justify-center overflow-hidden rounded-lg border bg-[#12141a] p-6">
    <svg viewBox="0 0 640 360" className="h-full w-full">
      <defs>
        <pattern id="k-sketch-grid" width="32" height="32" patternUnits="userSpaceOnUse">
          <path d="M 32 0 L 0 0 0 32" fill="none" stroke="#232730" strokeWidth="1" />
        </pattern>
      </defs>
      <rect width="640" height="360" fill="url(#k-sketch-grid)" />
      <line x1="0" y1="180" x2="640" y2="180" stroke="#303540" strokeWidth="1.2" />
      <line x1="320" y1="0" x2="320" y2="360" stroke="#303540" strokeWidth="1.2" />

      {/* Outer flange contour */}
      <rect
        x="150"
        y="96"
        width="340"
        height="168"
        rx="18"
        fill="rgba(255, 106, 0, 0.09)"
        stroke="#FF6A00"
        strokeWidth="2.2"
      />
      {/* Main center bore */}
      <circle cx="320" cy="180" r="46" fill="#12141a" stroke="#FF8C24" strokeWidth="2" strokeDasharray="6 4" />
      {/* Corner bolt holes */}
      {[
        [188, 132],
        [452, 132],
        [188, 228],
        [452, 228],
      ].map(([cx, cy], idx) => (
        <circle key={idx} cx={cx} cy={cy} r="13" fill="#12141a" stroke="#a1a1aa" strokeWidth="1.6" />
      ))}

      {/* Dimension callout: Width */}
      <line x1="150" y1="68" x2="490" y2="68" stroke="#f4f4f5" strokeWidth="1.1" />
      <line x1="150" y1="60" x2="150" y2="90" stroke="#f4f4f5" strokeWidth="0.9" strokeOpacity="0.6" />
      <line x1="490" y1="60" x2="490" y2="90" stroke="#f4f4f5" strokeWidth="0.9" strokeOpacity="0.6" />
      <text x="320" y="58" textAnchor="middle" fill="#f4f4f5" fontSize="13" fontFamily="JetBrains Mono, monospace">
        140.0 mm
      </text>

      {/* Dimension callout: Bore */}
      <line x1="354" y1="146" x2="408" y2="96" stroke="#FF8C24" strokeWidth="1.2" />
      <line x1="408" y1="96" x2="466" y2="96" stroke="#FF8C24" strokeWidth="1.2" />
      <text x="412" y="88" fill="#FF8C24" fontSize="12" fontFamily="JetBrains Mono, monospace">
        Ø 38.0 mm
      </text>

      {/* Dimension callout: Height */}
      <line x1="118" y1="96" x2="118" y2="264" stroke="#f4f4f5" strokeWidth="1.1" />
      <text
        x="104"
        y="184"
        textAnchor="middle"
        fill="#f4f4f5"
        fontSize="12"
        fontFamily="JetBrains Mono, monospace"
        transform="rotate(-90 104 184)"
      >
        72.0 mm
      </text>

      {/* Origin marker */}
      <circle cx="320" cy="180" r="4" fill="#FF6A00" />
    </svg>
  </div>
);

export const LandingPage: React.FC = () => {
  const navigate = usePlatformStore((s) => s.navigate);
  const theme = useCadStore((s) => s.theme);

  const scrollToShowcase = () => {
    const el = document.getElementById('showcase');
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="w-full overflow-x-hidden">
      {/* 1. HERO SECTION */}
      <section className="k-grid-backdrop k-border relative border-b">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-stretch gap-10 px-5 py-16 lg:grid-cols-12 lg:px-8 lg:py-20">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col justify-center lg:col-span-5"
          >
            <p className="text-xs font-semibold tracking-wide text-[var(--k-primary)]">
              Mechanical CAD Platform · Preview v0.1
            </p>
            <h1 className="font-display k-text mt-4 text-[clamp(2.5rem,4.4vw,3.9rem)] leading-[1.06] font-bold tracking-tight [text-wrap:balance]">
              Design Beyond Dimensions.
            </h1>
            <p className="k-text-muted mt-5 max-w-lg text-base leading-relaxed">
              Professional 3D mechanical design. Powerful parametric modelling. Engineering without boundaries — running directly in your browser today with native desktop builds ahead.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button
                onClick={() => navigate('/editor')}
                className="k-primary-btn flex items-center gap-2 rounded px-6 py-3 text-sm font-semibold whitespace-nowrap transition-colors"
              >
                <span>Start Designing Free</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                onClick={scrollToShowcase}
                className="k-border k-hover k-text rounded border px-5 py-3 text-sm font-semibold whitespace-nowrap transition-colors"
              >
                Explore KRONIUM CAD
              </button>
            </div>

            <div className="k-text-faint k-border-subtle mt-8 flex flex-wrap items-center gap-x-4 gap-y-1 border-t pt-5 text-xs">
              <span>Web app active now</span>
              <span aria-hidden="true">·</span>
              <span>Native .kcad format</span>
              <span aria-hidden="true">·</span>
              <span>STL / OBJ / GLTF export</span>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="h-[360px] sm:h-[430px] lg:col-span-7 lg:h-[500px]"
          >
            <HeroViewport3D theme={theme} />
          </motion.div>
        </div>
      </section>

      {/* 2. PRODUCT FEATURES GRID */}
      <section className="mx-auto max-w-7xl px-5 py-20 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold text-[var(--k-primary)]">Core Capabilities</p>
          <h2 className="font-display k-text mt-2 text-3xl font-bold tracking-tight sm:text-4xl [text-wrap:balance]">
            Engineered as a modular, kernel-ready CAD workspace
          </h2>
          <p className="k-text-muted mt-3 text-sm leading-relaxed">
            Every feature below clearly distinguishes what works right now in the v0.1 browser preview from modules slated for Open CASCADE Technology (OCCT) WebAssembly and backend integration.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <div
              key={f.num}
              className={`k-panel k-border flex flex-col justify-between rounded-lg border p-6 transition-colors hover:border-[var(--k-primary)]/60 ${
                f.span ? 'lg:col-span-2' : ''
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[var(--k-primary)]">{f.icon}</span>
                  <span className="k-text-faint text-[11px] font-medium">{f.status}</span>
                </div>
                <h3 className="font-display k-text mt-5 text-lg font-semibold">
                  {f.num}. {f.title}
                </h3>
                <p className="k-text-muted mt-2 text-sm leading-relaxed">{f.desc}</p>
              </div>
              <button
                onClick={() => navigate(f.route)}
                className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--k-primary)] transition-colors hover:text-[var(--k-accent)]"
              >
                <span>Learn More</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* 3. PRODUCT SHOWCASE SECTIONS */}
      <section id="showcase" className="k-border k-sidebar border-y">
        <div className="mx-auto max-w-7xl space-y-20 px-5 py-20 lg:px-8">
          {SHOWCASE_ITEMS.map((item, idx) => {
            const reversed = idx % 2 === 1;
            return (
              <div
                key={item.id}
                className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12"
              >
                <div className={`lg:col-span-5 ${reversed ? 'lg:order-2' : ''}`}>
                  <p className="text-xs font-semibold text-[var(--k-primary)]">{item.kicker}</p>
                  <h2 className="font-display k-text mt-2 text-2xl font-bold tracking-tight sm:text-3xl [text-wrap:balance]">
                    {item.title}
                  </h2>
                  <p className="k-text-muted mt-3 text-sm leading-relaxed">{item.desc}</p>

                  <ul className="mt-5 space-y-2.5">
                    {item.points.map((pt) => (
                      <li key={pt} className="flex items-start gap-2.5 text-sm k-text-muted">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-[var(--k-primary)]" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-6 flex flex-wrap items-center gap-4">
                    <button
                      onClick={() => navigate(item.route)}
                      className="k-border k-hover k-text inline-flex items-center gap-2 rounded border px-4 py-2 text-xs font-semibold transition-colors"
                    >
                      <span>{item.cta}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                    <span className="k-text-faint text-xs">{item.badge}</span>
                  </div>
                </div>

                <div className={`lg:col-span-7 ${reversed ? 'lg:order-1' : ''}`}>
                  {item.customVisual === 'sketcher' ? (
                    <SketcherVectorVisual />
                  ) : (
                    <div className="k-panel k-border aspect-[16/9] w-full overflow-hidden rounded-lg border bg-[#101114]">
                      <img
                        src={item.image}
                        alt={item.imageAlt}
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. PRICING OVERVIEW */}
      <section className="mx-auto max-w-7xl px-5 py-20 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-[var(--k-primary)]">Proposed Commercial Plans</p>
            <h2 className="font-display k-text mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
              Start free. Scale when your team is ready.
            </h2>
            <p className="k-text-muted mt-2 text-sm">
              Billing and subscriptions are not yet enabled. Preview the planned Free, Professional, and Enterprise tiers below.
            </p>
          </div>
          <button
            onClick={() => navigate('/pricing')}
            className="text-xs font-semibold text-[var(--k-primary)] hover:text-[var(--k-accent)] whitespace-nowrap"
          >
            Compare full plan details →
          </button>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 lg:grid-cols-3">
          {/* Free */}
          <div className="k-panel k-border flex flex-col justify-between rounded-lg border p-7">
            <div>
              <h3 className="font-display k-text text-lg font-semibold">Free</h3>
              <div className="font-display k-text mt-3 flex items-baseline gap-1 text-4xl font-bold">
                <span>₹0</span>
                <span className="k-text-faint text-sm font-normal">/ Forever</span>
              </div>
              <p className="k-text-muted mt-3 text-xs leading-relaxed">
                For individual engineers, makers, and CAD students exploring browser-based parametric design.
              </p>
              <ul className="mt-6 space-y-2.5 text-xs k-text-muted">
                {[
                  'Basic 3D modelling & primitive solids',
                  '2D sketching tools & extrusion',
                  'Local project management & .kcad save',
                  'STL / OBJ / GLTF export',
                  'STEP/STL support when kernel is available',
                  'Community support',
                ].map((pt) => (
                  <li key={pt} className="flex items-start gap-2">
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--k-primary)]" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>
            <button
              onClick={() => navigate('/editor')}
              className="k-border k-hover k-text mt-8 w-full rounded border py-2.5 text-xs font-semibold transition-colors"
            >
              Get Started Free
            </button>
          </div>

          {/* Professional */}
          <div className="k-panel flex flex-col justify-between rounded-lg border border-[var(--k-primary)] p-7">
            <div>
              <div className="flex items-center justify-between">
                <h3 className="font-display k-text text-lg font-semibold">Professional</h3>
                <span className="text-[11px] font-medium text-[var(--k-primary)]">Proposed</span>
              </div>
              <div className="font-display k-text mt-3 flex items-baseline gap-1 text-4xl font-bold">
                <span>₹499</span>
                <span className="k-text-faint text-sm font-normal">/ month</span>
              </div>
              <p className="k-text-muted mt-3 text-xs leading-relaxed">
                Planned tier for professional product designers and solo mechanical engineers.
              </p>
              <ul className="mt-6 space-y-2.5 text-xs k-text-muted">
                {[
                  'Advanced part modelling & OCCT features',
                  'Expanded 2D constraint solver tools',
                  'Cloud project sync & version history',
                  'Additional industrial export formats',
                  'Priority technical support',
                ].map((pt) => (
                  <li key={pt} className="flex items-start gap-2">
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--k-primary)]" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>
            <button
              onClick={() => navigate('/pricing')}
              className="k-primary-btn mt-8 w-full rounded py-2.5 text-xs font-semibold transition-colors"
            >
              Choose Professional
            </button>
          </div>

          {/* Enterprise */}
          <div className="k-panel k-border flex flex-col justify-between rounded-lg border p-7">
            <div>
              <h3 className="font-display k-text text-lg font-semibold">Enterprise</h3>
              <div className="font-display k-text mt-3 text-4xl font-bold">Custom</div>
              <p className="k-text-muted mt-3 text-xs leading-relaxed">
                Tailored workspaces, governance, and deployment options for engineering organizations.
              </p>
              <ul className="mt-6 space-y-2.5 text-xs k-text-muted">
                {[
                  'Shared team & organization workspaces',
                  'Role-based access control (RBAC)',
                  'Centralized revision & project management',
                  'Self-hosted Docker / private cloud options',
                  'Dedicated onboarding & custom integrations',
                ].map((pt) => (
                  <li key={pt} className="flex items-start gap-2">
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--k-primary)]" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>
            <button
              onClick={() => navigate('/enterprise')}
              className="k-border k-hover k-text mt-8 w-full rounded border py-2.5 text-xs font-semibold transition-colors"
            >
              Contact Enterprise Sales
            </button>
          </div>
        </div>
      </section>

      {/* 5. ENTERPRISE COLLABORATION + CONTACT FORM */}
      <section className="k-sidebar k-border border-y">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-start gap-12 px-5 py-20 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold text-[var(--k-primary)]">Enterprise Architecture</p>
            <h2 className="font-display k-text mt-2 text-3xl font-bold tracking-tight sm:text-4xl [text-wrap:balance]">
              Engineering Collaboration at Enterprise Scale.
            </h2>
            <p className="k-text-muted mt-4 text-sm leading-relaxed">
              Designed for manufacturing teams and industrial design departments requiring secure project storage, revision governance, and repeatable self-hosted or cloud deployments.
            </p>

            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {[
                { icon: <Users className="h-4 w-4" />, label: 'Team Workspaces' },
                { icon: <ShieldCheck className="h-4 w-4" />, label: 'Role-Based Permissions' },
                { icon: <GitBranch className="h-4 w-4" />, label: 'Version Control' },
                { icon: <Lock className="h-4 w-4" />, label: 'Secure S3 CAD Storage' },
              ].map((item) => (
                <div key={item.label} className="k-panel k-border flex items-center gap-3 rounded border p-3.5">
                  <span className="text-[var(--k-primary)]">{item.icon}</span>
                  <span className="k-text text-xs font-semibold">{item.label}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7">
            <EnterpriseContactForm />
          </div>
        </div>
      </section>

      {/* 6. FREE DOWNLOAD SECTION */}
      <section className="mx-auto max-w-7xl px-5 py-20 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold text-[var(--k-primary)]">Cross-Platform Access</p>
          <h2 className="font-display k-text mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
            Start Designing. Start Building.
          </h2>
          <p className="k-text-muted mt-2 text-sm">
            Launch directly in any modern WebGL-capable browser. Native desktop installers will be published here once tested builds are ready.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
          <div className="k-panel flex flex-col justify-between rounded-lg border border-[var(--k-primary)] p-6">
            <div>
              <Globe className="h-6 w-6 text-[var(--k-primary)]" />
              <h3 className="font-display k-text mt-4 text-lg font-semibold">KRONIUM CAD Web App</h3>
              <p className="k-text-muted mt-2 text-xs leading-relaxed">
                Zero installation. Runs the v0.1 preview CAD editor directly in Chromium, Firefox, or Safari.
              </p>
            </div>
            <button
              onClick={() => navigate('/editor')}
              className="k-primary-btn mt-6 flex w-full items-center justify-center gap-2 rounded py-2.5 text-xs font-semibold"
            >
              <ArrowRight className="h-3.5 w-3.5" />
              Launch Web CAD
            </button>
          </div>

          <div className="k-panel k-border flex flex-col justify-between rounded-lg border p-6">
            <div>
              <Monitor className="h-6 w-6 k-text-muted" />
              <h3 className="font-display k-text mt-4 text-lg font-semibold">KRONIUM CAD for Windows</h3>
              <p className="k-text-muted mt-2 text-xs leading-relaxed">
                Native desktop build targeting Windows 10/11 x64 with full local OCCT geometry kernel acceleration.
              </p>
            </div>
            <button
              disabled
              className="k-panel-alt k-border k-text-faint mt-6 flex w-full cursor-not-allowed items-center justify-center gap-2 rounded border py-2.5 text-xs font-semibold"
            >
              <Download className="h-3.5 w-3.5" />
              Coming Soon
            </button>
          </div>

          <div className="k-panel k-border flex flex-col justify-between rounded-lg border p-6">
            <div>
              <Terminal className="h-6 w-6 k-text-muted" />
              <h3 className="font-display k-text mt-4 text-lg font-semibold">KRONIUM CAD for Linux</h3>
              <p className="k-text-muted mt-2 text-xs leading-relaxed">
                AppImage and Debian packages planned for Ubuntu, Fedora, and Arch engineering workstations.
              </p>
            </div>
            <button
              disabled
              className="k-panel-alt k-border k-text-faint mt-6 flex w-full cursor-not-allowed items-center justify-center gap-2 rounded border py-2.5 text-xs font-semibold"
            >
              <Download className="h-3.5 w-3.5" />
              Coming Soon
            </button>
          </div>
        </div>
      </section>

      {/* 7. COMMUNITY & RESOURCES */}
      <section className="k-sidebar k-border border-t">
        <div className="mx-auto max-w-7xl px-5 py-16 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="font-display k-text text-2xl font-bold tracking-tight">
                Documentation & Engineering Community
              </h2>
              <p className="k-text-muted mt-1 text-sm">
                Learn the architecture, inspect the kernel adapter contract, and explore mechanical design workflows.
              </p>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: <BookOpen className="h-4 w-4" />, title: 'Documentation', desc: 'Workspace guide & .kcad format spec', route: '/documentation' as AppRoute },
              { icon: <Compass className="h-4 w-4" />, title: 'Tutorials', desc: 'Step-by-step sketch to solid workflow', route: '/resources' as AppRoute },
              { icon: <Code2 className="h-4 w-4" />, title: 'Kernel Architecture', desc: 'OCCT WASM & FastAPI backend blueprint', route: '/documentation' as AppRoute },
              { icon: <Users className="h-4 w-4" />, title: 'Community Forum', desc: 'Discussions & feature roadmap feedback', route: '/resources' as AppRoute },
            ].map((item) => (
              <button
                key={item.title}
                onClick={() => navigate(item.route)}
                className="k-panel k-border flex flex-col items-start rounded-lg border p-5 text-left transition-colors hover:border-[var(--k-primary)]"
              >
                <span className="text-[var(--k-primary)]">{item.icon}</span>
                <span className="k-text mt-3 text-sm font-semibold">{item.title}</span>
                <span className="k-text-muted mt-1 text-xs">{item.desc}</span>
              </button>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
