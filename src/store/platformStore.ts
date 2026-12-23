import { create } from 'zustand';

export type AppRoute =
  | '/'
  | '/products'
  | '/products/sketcher'
  | '/products/part-design'
  | '/products/assembly'
  | '/solutions'
  | '/enterprise'
  | '/pricing'
  | '/resources'
  | '/documentation'
  | '/download'
  | '/login'
  | '/signup'
  | '/forgot-password'
  | '/dashboard'
  | '/editor'
  | '/contact'
  | '/privacy'
  | '/terms';

const VALID_ROUTES = new Set<AppRoute>([
  '/',
  '/products',
  '/products/sketcher',
  '/products/part-design',
  '/products/assembly',
  '/solutions',
  '/enterprise',
  '/pricing',
  '/resources',
  '/documentation',
  '/download',
  '/login',
  '/signup',
  '/forgot-password',
  '/dashboard',
  '/editor',
  '/contact',
  '/privacy',
  '/terms',
]);

export interface LocalUserProfile {
  name: string;
  email: string;
  company: string;
  plan: 'Free' | 'Professional (Planned)' | 'Enterprise (Planned)';
  role: 'Engineer' | 'Admin';
  emailVerified: boolean;
  createdAt: string;
}

export interface EnterpriseInquiry {
  id: string;
  fullName: string;
  company: string;
  email: string;
  companySize: string;
  country: string;
  requirements: string;
  submittedAt: string;
}

const USER_KEY = 'kronium_local_user_v1';
const INQUIRY_KEY = 'kronium_inquiries_v1';

function readInitialRoute(): AppRoute {
  if (typeof window === 'undefined') return '/';
  const raw = window.location.pathname.replace(/\/+$/, '') || '/';
  return VALID_ROUTES.has(raw as AppRoute) ? (raw as AppRoute) : '/';
}

function readLocalUser(): LocalUserProfile | null {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? (JSON.parse(raw) as LocalUserProfile) : null;
  } catch {
    return null;
  }
}

function readInquiries(): EnterpriseInquiry[] {
  try {
    const raw = localStorage.getItem(INQUIRY_KEY);
    return raw ? (JSON.parse(raw) as EnterpriseInquiry[]) : [];
  } catch {
    return [];
  }
}

interface PlatformStoreState {
  route: AppRoute;
  user: LocalUserProfile | null;
  inquiries: EnterpriseInquiry[];
  navigate: (to: AppRoute, options?: { replace?: boolean }) => void;
  syncFromLocation: () => void;
  signInLocal: (email: string, name?: string) => void;
  signUpLocal: (name: string, email: string, company?: string) => void;
  signOutLocal: () => void;
  submitInquiry: (data: Omit<EnterpriseInquiry, 'id' | 'submittedAt'>) => EnterpriseInquiry;
}

export const usePlatformStore = create<PlatformStoreState>((set) => ({
  route: readInitialRoute(),
  user: readLocalUser(),
  inquiries: readInquiries(),

  navigate: (to, options) => {
    const target: AppRoute = VALID_ROUTES.has(to) ? to : '/';
    if (typeof window !== 'undefined' && window.location.pathname !== target) {
      if (options?.replace) window.history.replaceState({}, '', target);
      else window.history.pushState({}, '', target);
    }
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }
    set({ route: target });
  },

  syncFromLocation: () => {
    set({ route: readInitialRoute() });
  },

  signInLocal: (email, name) => {
    const existing = readLocalUser();
    const profile: LocalUserProfile = existing && existing.email === email
      ? existing
      : {
          name: name?.trim() || email.split('@')[0].replace(/[._-]+/g, ' '),
          email: email.trim().toLowerCase(),
          company: existing?.company || 'Independent Engineering',
          plan: 'Free',
          role: 'Engineer',
          emailVerified: true,
          createdAt: new Date().toISOString(),
        };
    try {
      localStorage.setItem(USER_KEY, JSON.stringify(profile));
    } catch {
      // Ignore storage quota issues
    }
    set({ user: profile });
  },

  signUpLocal: (name, email, company) => {
    const profile: LocalUserProfile = {
      name: name.trim(),
      email: email.trim().toLowerCase(),
      company: company?.trim() || 'Independent Engineering',
      plan: 'Free',
      role: 'Engineer',
      emailVerified: false,
      createdAt: new Date().toISOString(),
    };
    try {
      localStorage.setItem(USER_KEY, JSON.stringify(profile));
    } catch {
      // Ignore storage quota issues
    }
    set({ user: profile });
  },

  signOutLocal: () => {
    try {
      localStorage.removeItem(USER_KEY);
    } catch {
      // Ignore
    }
    set({ user: null });
  },

  submitInquiry: (data) => {
    const inquiry: EnterpriseInquiry = {
      ...data,
      id: `inq_${Date.now().toString(36)}`,
      submittedAt: new Date().toISOString(),
    };
    set((state) => {
      const next = [inquiry, ...state.inquiries].slice(0, 50);
      try {
        localStorage.setItem(INQUIRY_KEY, JSON.stringify(next));
      } catch {
        // Ignore
      }
      return { inquiries: next };
    });
    return inquiry;
  },
}));
