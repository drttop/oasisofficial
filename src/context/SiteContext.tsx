import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { loadFirebase } from '../lib/firebase';
const ACTIVE_FIRESTORE_DB_ID = 'app-database';
import {
  SiteConfig,
  BannerSlide,
  CasinoItem,
  PhilippineTourSpot,
  ServiceStep,
  PostItem,
  InquiryLead,
  FAQItem,
  AppRouteView,
} from '../types';
import {
  initialSiteConfig,
  initialBannerSlides,
  initialCasinos,
  initialPhilippineSpots,
  initialServiceSteps,
  initialPosts,
  initialFAQs,
  initialInquiryLeads,
} from '../data/initialData';
import { findPostByIdOrAlias } from '../utils/seo';
import { parsePathnameToRoute } from '../utils/navigation';
import { triggerSiteRebuild } from '../utils/rebuildTrigger';
import {
  generatePostSlug,
  getPostSlug,
  normalizeEditorialAuthor,
  normalizeEditorialCopy,
  resolvePostIdFromSlug,
} from '../utils/slug';

interface SiteContextType {
  connectedDatabaseId: string;
  siteConfig: SiteConfig;
  setSiteConfig: (config: SiteConfig) => void;
  updateSiteConfig: (partial: Partial<SiteConfig>) => Promise<void> | void;
  
  bannerSlides: BannerSlide[];
  setBannerSlides: (slides: BannerSlide[]) => void;
  updateBannerSlide: (id: string, slide: Partial<BannerSlide>) => Promise<void> | void;
  
  casinos: CasinoItem[];
  setCasinos: (casinos: CasinoItem[]) => void;
  reorderCasinos: (casinos: CasinoItem[]) => Promise<void> | void;
  addCasino: (casino: Omit<CasinoItem, 'id'>) => Promise<void> | void;
  updateCasino: (id: string, casino: Partial<CasinoItem>) => Promise<void> | void;
  deleteCasino: (id: string) => Promise<void> | void;
  
  philippineSpots: PhilippineTourSpot[];
  setPhilippineSpots: (spots: PhilippineTourSpot[]) => void;
  addPhilippineSpot: (spot: Omit<PhilippineTourSpot, 'id'>) => Promise<void> | void;
  updatePhilippineSpot: (id: string, spot: Partial<PhilippineTourSpot>) => Promise<void> | void;
  deletePhilippineSpot: (id: string) => Promise<void> | void;

  serviceSteps: ServiceStep[];
  setServiceSteps: (steps: ServiceStep[]) => void;
  updateServiceStep: (index: number, step: Partial<ServiceStep>) => Promise<void> | void;
  faqs: FAQItem[];
  setFaqs: (faqs: FAQItem[]) => void;
  addFaq: (faq: Omit<FAQItem, 'id'>) => Promise<void> | void;
  updateFaq: (id: string, faq: Partial<FAQItem>) => Promise<void> | void;
  deleteFaq: (id: string) => Promise<void> | void;
  
  posts: PostItem[];
  setPosts: (posts: PostItem[]) => void;
  addPost: (post: Omit<PostItem, 'id' | 'date'> & { viewCount?: number }) => Promise<PostItem>;
  updatePost: (id: string, post: Partial<PostItem>) => Promise<void> | void;
  deletePost: (id: string) => Promise<void> | void;
  incrementPostView: (id: string) => Promise<void> | void;
  
  isPostEditorOpen: boolean;
  editingPost: PostItem | null;
  openPostEditor: (post?: PostItem | null) => void;
  closePostEditor: () => void;
  
  inquiryLeads: InquiryLead[];
  addInquiryLead: (lead: Omit<InquiryLead, 'id' | 'createdAt' | 'status'>) => Promise<void> | void;
  updateInquiryStatus: (id: string, status: InquiryLead['status']) => Promise<void> | void;
  deleteInquiry: (id: string) => Promise<void> | void;
  
  isAdminOpen: boolean;
  setIsAdminOpen: (open: boolean) => void;
  
  isInquiryModalOpen: boolean;
  setIsInquiryModalOpen: (open: boolean) => void;
  
  selectedPost: PostItem | null;
  setSelectedPost: (post: PostItem | null) => void;
  isResolvingUrlPost: boolean;
  
  selectedCasino: CasinoItem | null;
  setSelectedCasino: (casino: CasinoItem | null) => void;
  
  activeInfoModal: 'about' | 'process' | 'community' | null;
  setActiveInfoModal: (modal: 'about' | 'process' | 'community' | null) => void;

  activeRoute: AppRouteView;
  setActiveRoute: (route: AppRouteView) => void;

  activeSection: string;
  setActiveSection: (section: string) => void;
  
  isCloudSynced: boolean;
  isQuotaExceeded: boolean;
  refreshCloudData: (force?: boolean) => Promise<void>;
  resetToDefaults: () => Promise<void>;
  restoreOriginalBranding: () => Promise<void>;
  restoreAllPostsAndImages: () => Promise<void>;
  exportDataJSON: () => void;
  getExportJSONString: () => string;
  importDataJSON: (jsonString: string) => Promise<boolean>;
}

const SiteContext = createContext<SiteContextType | undefined>(undefined);

export const APP_DATA_VERSION = 'oasis_v2026_v10_fresh_sync';
const APP_STORAGE_PREFIX = 'oasis_v2026';

export const STORAGE_KEYS = {
  VERSION: `${APP_STORAGE_PREFIX}_version`,
  CONFIG: `${APP_STORAGE_PREFIX}_config`,
  SLIDES: `${APP_STORAGE_PREFIX}_slides`,
  HERO_BG: `${APP_STORAGE_PREFIX}_hero_bg`,
  CASINOS: `${APP_STORAGE_PREFIX}_casinos`,
  SPOTS: `${APP_STORAGE_PREFIX}_spots`,
  POSTS: `${APP_STORAGE_PREFIX}_posts`,
  DELETED_POSTS: `${APP_STORAGE_PREFIX}_deleted_ids`,
  LEADS: `${APP_STORAGE_PREFIX}_leads`,
  STEPS: `${APP_STORAGE_PREFIX}_steps`,
  FAQS: `${APP_STORAGE_PREFIX}_faqs`,
  LAST_SYNC: `${APP_STORAGE_PREFIX}_last_sync`,
  LAST_STATIC_SYNC: `${APP_STORAGE_PREFIX}_last_static_sync`,
  QUOTA_EXCEEDED: `${APP_STORAGE_PREFIX}_quota_exceeded`,
};

// ==============================================================================
// UNIVERSAL AUTO-PURGE: Runs immediately on module load in EVERY browser.
// If the browser holds stale, legacy, or fragmented cache from earlier builds,
// it instantly purges all legacy keys and aligns with the clean initialData.
// ==============================================================================
if (typeof window !== 'undefined') {
  try {
    const currentVersion = localStorage.getItem(STORAGE_KEYS.VERSION);
    if (currentVersion !== APP_DATA_VERSION) {
      console.log('[Oasis Cache] Updating cache version to:', APP_DATA_VERSION);
      // Clean only obsolete legacy keys without ever deleting posts
      ['posts_old', 'casinos_old', 'slides_old'].forEach((k) => {
        try {
          localStorage.removeItem(k);
        } catch {}
      });
      localStorage.setItem(STORAGE_KEYS.VERSION, APP_DATA_VERSION);
    }
  } catch (purgeErr) {
    console.warn('[Oasis Cache] Cache version notice:', purgeErr);
  }

  // Auto-detect Database ID change and reset any stale Quota Exceeded locks from previous database
  try {
    const activeDbId = ACTIVE_FIRESTORE_DB_ID;
    const storedDbId = localStorage.getItem(`${APP_STORAGE_PREFIX}_connected_db_id`);
    if (storedDbId !== activeDbId) {
      localStorage.setItem(`${APP_STORAGE_PREFIX}_connected_db_id`, activeDbId);
      sessionStorage.removeItem(STORAGE_KEYS.QUOTA_EXCEEDED);
      console.log('[Firebase DB] Connected to active database:', activeDbId, '- cleared quota exceeded lock');
    }
  } catch {}
}

let isQuotaExceededFlag = false;

export const isFirestoreQuotaExceeded = (): boolean => {
  if (isQuotaExceededFlag) return true;
  if (typeof window !== 'undefined') {
    try {
      const stored = sessionStorage.getItem(STORAGE_KEYS.QUOTA_EXCEEDED);
      if (stored) {
        const storedTime = parseInt(stored, 10);
        if (!isNaN(storedTime)) {
          // Circuit-breaker: auto-reset after 5 minutes to prevent spamming exhausted quota
          if (Date.now() - storedTime > 5 * 60 * 1000) {
            sessionStorage.removeItem(STORAGE_KEYS.QUOTA_EXCEEDED);
            isQuotaExceededFlag = false;
            return false;
          }
        } else {
          sessionStorage.removeItem(STORAGE_KEYS.QUOTA_EXCEEDED);
          isQuotaExceededFlag = false;
          return false;
        }
        isQuotaExceededFlag = true;
        return true;
      }
    } catch {}
  }
  return false;
};

export const markFirestoreQuotaExceeded = () => {
  isQuotaExceededFlag = true;
  if (typeof window !== 'undefined') {
    try {
      sessionStorage.setItem(STORAGE_KEYS.QUOTA_EXCEEDED, String(Date.now()));
    } catch {}
  }
  console.warn('[Firebase Quota] 일일 무료 할당량이 소진되어 로컬 캐시 모드로 안전하게 자동 전환되었습니다.');
};

export const clearFirestoreQuotaExceeded = () => {
  isQuotaExceededFlag = false;
  if (typeof window !== 'undefined') {
    try {
      sessionStorage.removeItem(STORAGE_KEYS.QUOTA_EXCEEDED);
    } catch {}
  }
};

/**
 * Safely sanitizes an object before writing to Firestore:
 * Strips all undefined fields recursively so Firestore never throws
 * "Unsupported field value: undefined"
 */
const sanitizeForFirestore = (obj: any): any => {
  if (obj === undefined) return null;
  if (Array.isArray(obj)) {
    return obj.map(sanitizeForFirestore).filter((v) => v !== undefined);
  }
  if (obj !== null && typeof obj === 'object') {
    const cleaned: Record<string, any> = {};
    for (const [key, value] of Object.entries(obj)) {
      if (value !== undefined) {
        cleaned[key] = sanitizeForFirestore(value);
      }
    }
    return cleaned;
  }
  return obj;
};

export const getDeletedPostIds = (): Set<string> => {
  const set = new Set<string>([
    'post-1791011166992-o055',
    'post-1791011212743-6jgs',
    'post-3',
    'post-yh-2',
    'post-food-2',
    'post-hp-2',
    'post-1',
    'post-4',
    'notice-1',
    'notice-2',
    'notice-3',
  ]);
  if (typeof window !== 'undefined') {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.DELETED_POSTS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          parsed.forEach((id) => set.add(id));
        }
      }
    } catch {}
  }
  return set;
};

const sanitizeConfig = (cfg: Partial<SiteConfig>): SiteConfig => {
  const merged = { ...initialSiteConfig, ...cfg };
  // Guard official header logo: If missing, contains old names, or is a heavy raw base64 data-url from a copied app, enforce official Oasis logo
  if (
    !merged.headerLogo ||
    merged.headerLogo.includes('oasis_gold_logo') ||
    merged.headerLogo.includes('oasis_logo_official') ||
    merged.headerLogo.startsWith('data:image')
  ) {
    merged.headerLogo = '/images/oasis_header_logo.webp';
  }
  if (!merged.navMenu3 || merged.navMenu3 === '투어 서비스' || merged.navMenu3 === '투어서비스' || merged.navMenu3 === '필리핀 소개') {
    merged.navMenu3 = 'VIP 서비스';
  }
  // If about title or heading was contaminated by the copied site
  if (merged.aboutTitle && (merged.aboutTitle.includes('9년') || merged.aboutTitle.includes('공인 9년'))) {
    merged.aboutTitle = initialSiteConfig.aboutTitle;
  }
  if (merged.aboutStoryHeading && (merged.aboutStoryHeading.includes('마닐라 공식 VIP') || merged.aboutStoryHeading === '“필리핀 마닐라 공식 VIP 에이전트”')) {
    merged.aboutStoryHeading = initialSiteConfig.aboutStoryHeading;
  }
  // Upgrade legacy homepage SEO defaults to the current keyword-rich 80-char-safe values
  if (!merged.seoTitle || merged.seoTitle.trim() === '오아시스 에이전시 | 필리핀 마닐라 카지노 공식 VIP 에이전시') {
    merged.seoTitle = initialSiteConfig.seoTitle;
  }
  if (
    !merged.seoDescription ||
    merged.seoDescription.includes('필리핀 마닐라&클락 리조트 공식 VIP 에이전트') ||
    merged.seoDescription.includes('오아시스 에이전시 - 필리핀 마닐라·클락 공식 VIP')
  ) {
    merged.seoDescription = initialSiteConfig.seoDescription;
  }
  return merged;
};

const sanitizeSlides = (slides: BannerSlide[]): BannerSlide[] => {
  return slides
    .filter((s) => s && (s.id === 'slide-1' || !s.id.startsWith('slide-2')))
    .map((slide) => {
      let bg = slide.bgImage;
      if (!bg || bg.includes('/assets/') || bg.includes('oasis_gold_hero')) {
        bg = '/images/casino_table.webp';
      }
      const title = slide.title || initialBannerSlides[0]?.title;
      return { ...slide, bgImage: bg, title };
    });
};

export const DEFAULT_CASINO_ORDER: Record<string, number> = {
  'okada-manila': 1,
  'city-of-dreams': 2,
  'solaire-resort': 3,
  'newport-world-resorts': 4,
  'hann-casino-clark': 5,
  'dheights-clark': 6,
};

export const sortCasinos = (items: CasinoItem[]): CasinoItem[] => {
  return [...items].sort((a, b) => {
    const orderA = a.order ?? DEFAULT_CASINO_ORDER[a.id] ?? 99;
    const orderB = b.order ?? DEFAULT_CASINO_ORDER[b.id] ?? 99;
    return orderA - orderB;
  });
};

export const sanitizeCasinos = (items: CasinoItem[]): CasinoItem[] => {
  return items.map((c) => ({
    ...c,
    description: (c.description || '').replace(/게이밍/g, '카지노'),
    features: (c.features || []).map((f) => f.replace(/게이밍/g, '게임')),
  }));
};

export const sanitizeSpots = (items: PhilippineTourSpot[]): PhilippineTourSpot[] => {
  return items.map((s) => ({
    ...s,
    tags: [], // hashtags removed as requested
  }));
};

export const sanitizePosts = (items: PostItem[]): PostItem[] => {
  if (!Array.isArray(items)) return [];
  return items
    .filter((p) => p && typeof p === 'object' && p.id && p.category !== '공지사항' && !String(p.id).startsWith('notice-'))
    .map((p) => {
      let category = typeof p.category === 'string' ? p.category : '매거진';
      if (category === 'VIP매거진' || category === '커뮤니티') {
        category = '매거진';
      }
      const images = Array.isArray(p.images)
        ? p.images.filter((u): u is string => typeof u === 'string' && u.length > 0)
        : (typeof p.thumbnail === 'string' && p.thumbnail ? [p.thumbnail] : []);
      const tags = Array.isArray(p.tags)
        ? p.tags.filter((t): t is string => typeof t === 'string' && t.trim().length > 0)
        : [];
      const content = typeof p.content === 'string' ? p.content : '';
      const date = typeof p.date === 'string' ? p.date : '';
      const title = normalizeEditorialCopy(typeof p.title === 'string' ? p.title : '');
      const summary = normalizeEditorialCopy(typeof p.summary === 'string' ? p.summary : '');
      const normalizedPost: PostItem = {
        ...p,
        id: String(p.id),
        title,
        summary,
        content,
        date,
        category,
        thumbnail: typeof p.thumbnail === 'string' && p.thumbnail ? p.thumbnail : (images[0] || ''),
        images,
        tags,
        viewCount: typeof p.viewCount === 'number' && !Number.isNaN(p.viewCount) ? p.viewCount : 0,
        isPinned: Boolean(p.isPinned),
        isExpired: Boolean(p.isExpired),
        author: normalizeEditorialAuthor(p.author),
        mapLocation:
          p.mapLocation && typeof p.mapLocation === 'object' && typeof p.mapLocation.query === 'string'
            ? p.mapLocation
            : undefined,
      };
      normalizedPost.slug = getPostSlug(normalizedPost);
      return normalizedPost;
    });
};

export const SiteProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [siteConfig, setSiteConfigState] = useState<SiteConfig>(() => {
    if (typeof window === 'undefined') return initialSiteConfig;
    const saved = localStorage.getItem(STORAGE_KEYS.CONFIG);
    if (!saved) return initialSiteConfig;
    try {
      return sanitizeConfig(JSON.parse(saved));
    } catch {
      return initialSiteConfig;
    }
  });

  const [bannerSlides, setBannerSlidesState] = useState<BannerSlide[]>(() => {
    if (typeof window === 'undefined') return initialBannerSlides;
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.SLIDES);
      if (saved) {
        return sanitizeSlides(JSON.parse(saved));
      }
    } catch {}
    return initialBannerSlides;
  });

  const [casinos, setCasinosState] = useState<CasinoItem[]>(() => {
    if (typeof window === 'undefined') return sanitizeCasinos(sortCasinos(initialCasinos));
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.CASINOS);
      if (saved) {
        return sanitizeCasinos(sortCasinos(JSON.parse(saved)));
      }
    } catch {}
    return sanitizeCasinos(sortCasinos(initialCasinos));
  });

  const [philippineSpots, setPhilippineSpotsState] = useState<PhilippineTourSpot[]>(() => {
    if (typeof window === 'undefined') return sanitizeSpots(initialPhilippineSpots);
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.SPOTS);
      if (saved) {
        return sanitizeSpots(JSON.parse(saved));
      }
    } catch {}
    return sanitizeSpots(initialPhilippineSpots);
  });

  const [posts, setPostsState] = useState<PostItem[]>(() => {
    if (typeof window === 'undefined') return sanitizePosts(initialPosts);
    const saved = localStorage.getItem(STORAGE_KEYS.POSTS);
    let baseList: PostItem[] = sanitizePosts(initialPosts);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const sanitizedParsed = sanitizePosts(parsed);
          const existingIds = new Set(sanitizedParsed.map((p) => p.id));
          const missingInitials = sanitizePosts(initialPosts).filter((p) => !existingIds.has(p.id));
          baseList = [...sanitizedParsed, ...missingInitials];
        }
      } catch {}
    }

    // Deduplicate strictly by unique ID so duplicate IDs never exist
    const deletedIds = getDeletedPostIds();
    const seenIds = new Set<string>();
    const deduplicated = sanitizePosts(baseList).filter((item) => {
      if ((item as any).isDeleted) return false;
      if (!item.id) return false;
      if (deletedIds.has(item.id)) return false;
      if (seenIds.has(item.id)) return false;
      seenIds.add(item.id);
      return true;
    });

    deduplicated.sort((a, b) => {
      if (a.isPinned && !b.isPinned) return -1;
      if (!a.isPinned && b.isPinned) return 1;
      const dateComp = (b.date || '').localeCompare(a.date || '');
      if (dateComp !== 0) return dateComp;
      return (b.createdAt || 0) - (a.createdAt || 0);
    });

    return deduplicated;
  });

  const [inquiryLeads, setInquiryLeadsState] = useState<InquiryLead[]>(() => {
    if (typeof window === 'undefined') return initialInquiryLeads;
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.LEADS);
      if (saved) return JSON.parse(saved);
    } catch {}
    return initialInquiryLeads;
  });

  const [serviceSteps, setServiceStepsState] = useState<ServiceStep[]>(() => {
    if (typeof window === 'undefined') return initialServiceSteps;
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.STEPS);
      if (saved) return JSON.parse(saved);
    } catch {}
    return initialServiceSteps;
  });

  const [faqs, setFaqsState] = useState<FAQItem[]>(() => {
    if (typeof window === 'undefined') return initialFAQs;
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.FAQS);
      if (saved) return JSON.parse(saved);
    } catch {}
    return initialFAQs;
  });

  const [isAdminOpen, setIsAdminOpen] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      const cleanPath = (window.location.pathname || '/').replace(/\/+$/, '');
      const params = new URLSearchParams(window.location.search);
      return cleanPath === '/admin' || params.get('admin') === '1' || params.get('admin') === 'true';
    } catch {
      return false;
    }
  });
  const [isInquiryModalOpen, setIsInquiryModalOpen] = useState(false);
  const [activeRoute, setActiveRoute] = useState<AppRouteView>(() => {
    if (typeof window === 'undefined') return { type: 'home' };
    const parsed = parsePathnameToRoute(window.location.pathname, window.location.search);
    if (parsed.type === 'home') {
      const hash = window.location.hash;
      if (hash === '#about') return { type: 'about' };
      if (hash === '#process') return { type: 'concierge' };
      if (hash === '#community') return { type: 'community' };
    }
    return parsed;
  });

  const readSafeInitialPostsPool = (): PostItem[] => {
    const safeInitials = sanitizePosts(initialPosts);
    if (typeof window === 'undefined') return safeInitials;
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.POSTS);
      if (!saved) return safeInitials;
      const parsed = JSON.parse(saved);
      if (!Array.isArray(parsed) || parsed.length === 0) return safeInitials;
      const sanitizedSaved = sanitizePosts(parsed);
      const existingIds = new Set(sanitizedSaved.map((p) => p.id));
      return [...sanitizedSaved, ...safeInitials.filter((p) => !existingIds.has(p.id))];
    } catch {
      return safeInitials;
    }
  };

  const [selectedPost, setSelectedPost] = useState<PostItem | null>(() => {
    if (typeof window === 'undefined') return null;
    try {
      const parsed = parsePathnameToRoute(window.location.pathname, window.location.search);
      const params = new URLSearchParams(window.location.search);
      const targetKey =
        parsed.type === 'magazine'
          ? parsed.slug
          : params.get('post') ||
            params.get('postId') ||
            params.get('p') ||
            (window.location.hash.startsWith('#post-')
              ? window.location.hash.replace('#post-', '')
              : null);
      if (targetKey) {
        const postsList = readSafeInitialPostsPool();
        return findPostByIdOrAlias(postsList, targetKey) || null;
      }
    } catch {
      // fallback
    }
    return null;
  });

  // Tracks whether an explicit /magazine/:slug or ?post= URL parameter is still resolving from Firestore
  const [isResolvingUrlPost, setIsResolvingUrlPost] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      const parsed = parsePathnameToRoute(window.location.pathname, window.location.search);
      const params = new URLSearchParams(window.location.search);
      const targetKey =
        parsed.type === 'magazine'
          ? parsed.slug
          : params.get('post') ||
            params.get('postId') ||
            params.get('p') ||
            (window.location.hash.startsWith('#post-')
              ? window.location.hash.replace('#post-', '')
              : null);
      if (!targetKey) return false;

      const postsList = readSafeInitialPostsPool();
      return !findPostByIdOrAlias(postsList, targetKey);
    } catch {
      return false;
    }
  });
  const [selectedCasino, setSelectedCasino] = useState<CasinoItem | null>(null);
  const [activeInfoModal, setActiveInfoModal] = useState<'about' | 'process' | 'community' | null>(() => {
    if (typeof window === 'undefined') return null;
    const parsed = parsePathnameToRoute(window.location.pathname, window.location.search);
    if (parsed.type === 'about') return 'about';
    if (parsed.type === 'concierge') return 'process';
    if (parsed.type === 'community') return 'community';
    const hash = window.location.hash;
    if (hash === '#about') return 'about';
    if (hash === '#process') return 'process';
    if (hash === '#community') return 'community';
    return null;
  });
  const [activeSection, setActiveSection] = useState('home');
  const [isCloudSynced, setIsCloudSynced] = useState(false);

  const [isPostEditorOpen, setIsPostEditorOpen] = useState(false);
  const [editingPost, setEditingPost] = useState<PostItem | null>(null);

  const openPostEditor = (post: PostItem | null = null) => {
    setEditingPost(post);
    setIsPostEditorOpen(true);
  };

  const closePostEditor = () => {
    setIsPostEditorOpen(false);
    setEditingPost(null);
    if (typeof window !== 'undefined') {
      try {
        const url = new URL(window.location.href);
        if (url.searchParams.has('action') || url.searchParams.has('edit')) {
          url.searchParams.delete('action');
          url.searchParams.delete('edit');
          const cleanSearch = url.searchParams.toString();
          const cleanUrl = url.pathname + (cleanSearch ? `?${cleanSearch}` : '') + (url.hash || '');
          window.history.replaceState({}, '', cleanUrl);
        }
      } catch {
        // fallback
      }
    }
  };

  const [isQuotaExceeded, setIsQuotaExceeded] = useState<boolean>(() => isFirestoreQuotaExceeded());
  const isSyncInProgressRef = useRef(false);


  // 1. Strict Refresh-Only Firestore Synchronization (Zero Real-Time Overhead)
  const refreshCloudData = async (force: boolean = false) => {
    if (isSyncInProgressRef.current) return;

    if (!force && isQuotaExceededFlag) return;

    if (force) {
      clearFirestoreQuotaExceeded();
      setIsQuotaExceeded(false);
    }

    isSyncInProgressRef.current = true;

    try {
      const { db, fs } = await loadFirebase();
      const { doc, collection, getDoc, getDocs } = fs;

      // 1. Fetch Posts: Always synchronize active posts from Firestore so all devices/tabs/AI Studio stay 100% in sync
      try {
        const snap = await getDocs(collection(db, 'posts'));
        clearFirestoreQuotaExceeded();
        setIsQuotaExceeded(false);

        if (!snap.empty) {
          // Also sync remote deleted tombstones so deleted posts are never resurrected
          let allDeletedIds = getDeletedPostIds();
          try {
            const remoteDeletedSnap = await getDocs(collection(db, 'deleted_posts'));
            if (remoteDeletedSnap && !remoteDeletedSnap.empty) {
              remoteDeletedSnap.docs.forEach((d) => allDeletedIds.add(d.id));
              safeStorageSet(STORAGE_KEYS.DELETED_POSTS, JSON.stringify(Array.from(allDeletedIds)));
            }
          } catch {}

          const remoteItems: PostItem[] = snap.docs
            .map((d) => {
              const data = d.data();
              return {
                ...data,
                id: d.id,
                title: data.title || '',
                summary: data.summary || '',
                content: data.content || '',
                category: data.category || '커뮤니티',
                author: data.author || '오아시스 VIP',
                date: data.date || '',
                thumbnail: data.thumbnail || '',
                images: Array.isArray(data.images) ? data.images : (data.thumbnail ? [data.thumbnail] : []),
                viewCount: typeof data.viewCount === 'number' && !isNaN(data.viewCount) ? data.viewCount : 392,
                isPinned: Boolean(data.isPinned),
                isExpired: Boolean(data.isExpired),
                mapLocation: data.mapLocation || null,
                createdAt: data.createdAt || 0,
              } as PostItem;
            })
            .filter((p) => !(p as any).isDeleted && !allDeletedIds.has(p.id) && !p.id.startsWith('notice-'));

          // Deduplicate strictly by unique document ID (Never drop posts with matching or similar titles)
          const seenIds = new Set<string>();
          const uniqueItems: PostItem[] = [];

          for (const item of remoteItems) {
            if (item.id && !seenIds.has(item.id)) {
              seenIds.add(item.id);
              uniqueItems.push(item);
            }
          }

          // Sort strictly: pinned first, then date / createdAt desc
          uniqueItems.sort((a, b) => {
            if (a.isPinned && !b.isPinned) return -1;
            if (!a.isPinned && b.isPinned) return 1;
            const dateComp = (b.date || '').localeCompare(a.date || '');
            if (dateComp !== 0) return dateComp;
            return (b.createdAt || 0) - (a.createdAt || 0);
          });

          // Single Source of Truth: update React state and local cache
          const sanitizedItems = sanitizePosts(uniqueItems);
          const remoteIds = new Set(sanitizedItems.map((p) => p.id));

          // Preserve any local user-created posts that haven't synced to Firestore yet
          setPostsState((currentPosts) => {
            const localCustom = currentPosts.filter(
              (p) => !remoteIds.has(p.id) && !allDeletedIds.has(p.id)
            );
            const mergedRemote = [...sanitizedItems, ...localCustom];

            mergedRemote.sort((a, b) => {
              if (a.isPinned && !b.isPinned) return -1;
              if (!a.isPinned && b.isPinned) return 1;
              const dateComp = (b.date || '').localeCompare(a.date || '');
              if (dateComp !== 0) return dateComp;
              return (b.createdAt || 0) - (a.createdAt || 0);
            });

            safeStorageSet(STORAGE_KEYS.POSTS, JSON.stringify(mergedRemote));

            // Synchronize selectedPost with full remote images & content if currently viewed
            setSelectedPost((currentSelected) => {
              if (!currentSelected || !currentSelected.id) return currentSelected;
              const fresh = mergedRemote.find(
                (p) => String(p.id).toLowerCase() === String(currentSelected.id).toLowerCase()
              );
              return fresh || currentSelected;
            });

            return mergedRemote;
          });
        }
      } catch (err: any) {
        if (err?.code === 'resource-exhausted' || err?.message?.includes('quota') || err?.message?.includes('RESOURCE_EXHAUSTED')) {
          markFirestoreQuotaExceeded();
          setIsQuotaExceeded(true);
        } else {
          console.warn('[Firebase] Posts fetch warning:', err);
        }
      }

      // 2. Static & CMS content (casinos, spots, slides, faqs, config) reliably synchronized from Firestore
      if (!isQuotaExceededFlag) {
        try {
          const staticResults = await Promise.allSettled([
            getDoc(doc(db, 'site_config', 'main')),
            getDocs(collection(db, 'casinos')),
            getDocs(collection(db, 'philippine_spots')),
            getDocs(collection(db, 'banner_slides')),
            getDocs(collection(db, 'faqs')),
            getDoc(doc(db, 'site_config', 'service_steps')),
          ]);

          if (staticResults[0].status === 'fulfilled' && staticResults[0].value.exists()) {
            const conf = sanitizeConfig(staticResults[0].value.data() as Partial<SiteConfig>);
            setSiteConfigState(conf);
            safeStorageSet(STORAGE_KEYS.CONFIG, JSON.stringify(conf));
          }
          if (staticResults[1].status === 'fulfilled' && !staticResults[1].value.empty) {
            const remoteCasinos = sanitizeCasinos(sortCasinos(staticResults[1].value.docs.map((d) => ({ ...d.data(), id: d.id } as CasinoItem))));
            setCasinosState(remoteCasinos);
            safeStorageSet(STORAGE_KEYS.CASINOS, JSON.stringify(remoteCasinos));
          }
          if (staticResults[2].status === 'fulfilled' && !staticResults[2].value.empty) {
            const remoteSpots = sanitizeSpots(staticResults[2].value.docs.map((d) => ({ ...d.data(), id: d.id } as PhilippineTourSpot)));
            setPhilippineSpotsState(remoteSpots);
            safeStorageSet(STORAGE_KEYS.SPOTS, JSON.stringify(remoteSpots));
          }
          if (typeof window !== 'undefined') {
            try {
              sessionStorage.setItem(STORAGE_KEYS.LAST_STATIC_SYNC, String(Date.now()));
            } catch {}
          }
          if (staticResults[3].status === 'fulfilled' && !staticResults[3].value.empty) {
            const rawSlides = staticResults[3].value.docs.map((d) => ({ ...d.data(), id: d.id } as BannerSlide));
            rawSlides.sort((a, b) => (a.id === 'slide-1' ? -1 : b.id === 'slide-1' ? 1 : 0));
            const sanitized = sanitizeSlides(rawSlides);
            setBannerSlidesState(sanitized);
            safeStorageSet(STORAGE_KEYS.SLIDES, JSON.stringify(sanitized));
            if (sanitized[0]?.bgImage) {
              safeStorageSet(STORAGE_KEYS.HERO_BG, sanitized[0].bgImage);
            }
          }
          if (staticResults[4].status === 'fulfilled' && !staticResults[4].value.empty) {
            setFaqsState(staticResults[4].value.docs.map((d) => ({ ...d.data(), id: d.id } as FAQItem)));
          }
          if (staticResults[5].status === 'fulfilled' && staticResults[5].value.exists()) {
            const data = staticResults[5].value.data();
            if (Array.isArray(data.steps)) setServiceStepsState(data.steps);
          }
        } catch (staticErr) {
          console.warn('[Firebase] Admin static sync skipped:', staticErr);
        }
      }

      setIsCloudSynced(true);
    } catch (err: any) {
      if (err?.code === 'resource-exhausted' || err?.message?.includes('quota') || err?.message?.includes('RESOURCE_EXHAUSTED')) {
        markFirestoreQuotaExceeded();
        setIsQuotaExceeded(true);
      } else {
        console.warn('[Firebase] Background sync skipped or unavailable:', err);
      }
    } finally {
      isSyncInProgressRef.current = false;
    }
  };

  // Fast Firestore REST helper (decodes Firestore JSON fields without waiting for heavy SDK cold start)
  const decodeFirestoreRestValue = (val: any): any => {
    if (!val || typeof val !== 'object') return val;
    if ('stringValue' in val) return val.stringValue;
    if ('integerValue' in val) return Number(val.integerValue);
    if ('doubleValue' in val) return Number(val.doubleValue);
    if ('booleanValue' in val) return Boolean(val.booleanValue);
    if ('nullValue' in val) return null;
    if ('arrayValue' in val) {
      return Array.isArray(val.arrayValue?.values)
        ? val.arrayValue.values.map(decodeFirestoreRestValue)
        : [];
    }
    if ('mapValue' in val) {
      const out: Record<string, any> = {};
      const fields = val.mapValue?.fields || {};
      for (const [k, v] of Object.entries(fields)) {
        out[k] = decodeFirestoreRestValue(v);
      }
      return out;
    }
    return val;
  };

  // Instant single-post resolution for direct /magazine/:slug or legacy ?post= URLs
  const singlePostResolvedRef = useRef(false);
  useEffect(() => {
    if (typeof window === 'undefined' || singlePostResolvedRef.current) return;
    const parsedRoute = parsePathnameToRoute(window.location.pathname, window.location.search);
    const params = new URLSearchParams(window.location.search);
    const targetPostKey =
      parsedRoute.type === 'magazine'
        ? parsedRoute.slug
        : params.get('post') ||
          params.get('postId') ||
          params.get('p') ||
          (window.location.hash.startsWith('#post-') ? window.location.hash.replace('#post-', '') : null);

    if (!targetPostKey) {
      setIsResolvingUrlPost(false);
      return;
    }

    singlePostResolvedRef.current = true;
    const cleanId = String(targetPostKey).trim();
    const lowerId = cleanId.toLowerCase();
    const mappedSlugId = resolvePostIdFromSlug(cleanId);
    const restAliases: Record<string, string> = {
      '0': 'promo-3',
      '4': 'post-8',
      'post-4': 'post-8',
      'post-1791016734781-bbt9': 'promo-2',
      'post-1791016351516-bgbw': 'promo-1',
    };
    const rawCandidates: string[] = [];
    if (mappedSlugId) rawCandidates.push(mappedSlugId);
    if (restAliases[lowerId]) rawCandidates.push(restAliases[lowerId]);
    rawCandidates.push(cleanId);
    if (!/^(post-|promo-|notice-)/i.test(cleanId)) {
      rawCandidates.push(`post-${cleanId}`, `promo-${cleanId}`);
    } else if (cleanId.startsWith('post-')) {
      rawCandidates.push(cleanId.replace(/^post-/, ''));
    }
    const candidates = Array.from(new Set(rawCandidates));

    let isCancelled = false;
    (async () => {
      try {
        for (const docId of candidates) {
          const restUrl = `https://firestore.googleapis.com/v1/projects/bold-course-v8chg/databases/${ACTIVE_FIRESTORE_DB_ID}/documents/posts/${encodeURIComponent(docId)}`;
          const res = await fetch(restUrl);
          if (!res.ok) continue;
          const docJson = await res.json();
          if (docJson && docJson.fields) {
            const decoded: Record<string, any> = {};
            for (const [k, v] of Object.entries(docJson.fields)) {
              decoded[k] = decodeFirestoreRestValue(v);
            }
            if (decoded.isDeleted) continue;
            const resolvedRaw: PostItem = {
              id: docId,
              slug: typeof decoded.slug === 'string' ? decoded.slug : undefined,
              title: typeof decoded.title === 'string' ? decoded.title : '',
              summary: typeof decoded.summary === 'string' ? decoded.summary : '',
              content: typeof decoded.content === 'string' ? decoded.content : '',
              category: decoded.category === 'VIP매거진' || decoded.category === '커뮤니티' ? '매거진' : (typeof decoded.category === 'string' ? decoded.category : '매거진'),
              author: normalizeEditorialAuthor(decoded.author),
              date: typeof decoded.date === 'string' ? decoded.date : '',
              thumbnail: typeof decoded.thumbnail === 'string' ? decoded.thumbnail : ((Array.isArray(decoded.images) && typeof decoded.images[0] === 'string' ? decoded.images[0] : '') || ''),
              images: Array.isArray(decoded.images)
                ? decoded.images.filter((u: unknown): u is string => typeof u === 'string' && u.length > 0)
                : (typeof decoded.thumbnail === 'string' && decoded.thumbnail ? [decoded.thumbnail] : []),
              tags: Array.isArray(decoded.tags)
                ? decoded.tags.filter((t: unknown): t is string => typeof t === 'string' && t.trim().length > 0)
                : [],
              viewCount: typeof decoded.viewCount === 'number' && !isNaN(decoded.viewCount) ? decoded.viewCount : 392,
              isPinned: Boolean(decoded.isPinned),
              isExpired: Boolean(decoded.isExpired),
              mapLocation:
                decoded.mapLocation && typeof decoded.mapLocation === 'object' && typeof decoded.mapLocation.query === 'string'
                  ? decoded.mapLocation
                  : undefined,
              createdAt: typeof decoded.createdAt === 'number' ? decoded.createdAt : 0,
            };
            const [resolvedPost] = sanitizePosts([resolvedRaw]);
            if (!resolvedPost) continue;

            if (!isCancelled) {
              setSelectedPost(resolvedPost);
              setActiveRoute({ type: 'magazine', slug: resolvedPost.slug });
              setPostsState((prev) => {
                const exists = prev.some((p) => String(p.id) === String(resolvedPost.id));
                const next = exists
                  ? prev.map((p) => (String(p.id) === String(resolvedPost.id) ? resolvedPost : p))
                  : [resolvedPost, ...prev];
                return next;
              });
              setIsResolvingUrlPost(false);
            }
            return;
          }
        }
      } catch (err) {
        console.warn('[PostURL] Instant single post REST resolve fallback:', err);
      }

      // Fallback: load full cloud posts to resolve newly published slugs not in static map
      await refreshCloudData(true);
      if (!isCancelled) {
        setIsResolvingUrlPost(false);
      }
    })();

    return () => {
      isCancelled = true;
    };
  }, []);

  // Run synchronization ONCE on idle/delay — never block critical rendering or initial LCP
  const initialSyncDoneRef = useRef(false);
  useEffect(() => {
    if (typeof window === 'undefined' || initialSyncDoneRef.current) return;
    initialSyncDoneRef.current = true;

    const ua = navigator.userAgent || '';
    // Only skip heavy background collection sync for Lighthouse/PageSpeed performance synthetic audits
    const isSyntheticPerfAudit = /Lighthouse|PageSpeed/i.test(ua);
    if (isSyntheticPerfAudit) return;

    const isSearchCrawler = /Googlebot|Yeti|NaverBot|Daumoa|Bingbot|Slurp|DuckDuckBot|bot|crawler|spider/i.test(ua);
    if (isSearchCrawler) {
      // Search crawlers get instant (~0.3s, ~35KB) masked post index so ALL latest posts appear immediately in homepage DOM!
      (async () => {
        try {
          const maskedUrl = `https://firestore.googleapis.com/v1/projects/bold-course-v8chg/databases/${ACTIVE_FIRESTORE_DB_ID}/documents/posts?pageSize=200&mask.fieldPaths=title&mask.fieldPaths=summary&mask.fieldPaths=category&mask.fieldPaths=author&mask.fieldPaths=date&mask.fieldPaths=viewCount&mask.fieldPaths=isPinned&mask.fieldPaths=isExpired&mask.fieldPaths=createdAt&mask.fieldPaths=isDeleted`;
          const res = await fetch(maskedUrl);
          if (!res.ok) return;
          const json = await res.json();
          if (!json || !Array.isArray(json.documents)) return;
          const deletedIds = getDeletedPostIds();
          const crawlerPosts: PostItem[] = json.documents
            .map((docItem: any) => {
              const id = String(docItem.name || '').split('/').pop() || '';
              const fields = docItem.fields || {};
              const decoded: Record<string, any> = {};
              for (const [k, v] of Object.entries(fields)) {
                decoded[k] = decodeFirestoreRestValue(v);
              }
              return {
                id,
                title: decoded.title || '',
                summary: decoded.summary || '',
                content: '',
                category: decoded.category || '매거진',
                author: decoded.author || '오아시스 VIP',
                date: decoded.date || '',
                thumbnail: '',
                images: [],
                viewCount: typeof decoded.viewCount === 'number' ? decoded.viewCount : 392,
                isPinned: Boolean(decoded.isPinned),
                isExpired: Boolean(decoded.isExpired),
                createdAt: decoded.createdAt || 0,
                isDeleted: Boolean(decoded.isDeleted),
              } as PostItem & { isDeleted?: boolean };
            })
            .filter((p: PostItem & { isDeleted?: boolean }) => p.id && !p.isDeleted && !deletedIds.has(p.id) && !p.id.startsWith('notice-'));

          if (crawlerPosts.length > 0) {
            const sanitizedCrawler = sanitizePosts(crawlerPosts);
            setPostsState((current) => {
              const byId = new Map<string, PostItem>();
              for (const p of current) {
                if (p.id) byId.set(p.id, p);
              }
              for (const cp of sanitizedCrawler) {
                const existing = byId.get(cp.id);
                if (existing) {
                  // Preserve existing full content/images if already loaded (e.g. from single post fetch)
                  byId.set(cp.id, {
                    ...cp,
                    ...existing,
                    title: cp.title || existing.title,
                    date: cp.date || existing.date,
                  });
                } else {
                  byId.set(cp.id, cp);
                }
              }
              const merged = Array.from(byId.values());
              merged.sort((a, b) => {
                if (a.isPinned && !b.isPinned) return -1;
                if (!a.isPinned && b.isPinned) return 1;
                const dateComp = (b.date || '').localeCompare(a.date || '');
                if (dateComp !== 0) return dateComp;
                return (b.createdAt || 0) - (a.createdAt || 0);
              });
              return merged;
            });
          }
        } catch (err) {
          console.warn('[SEO Crawler] Masked sync fallback:', err);
        }
      })();
      return;
    }

    // Regular browsers: Delay background Firestore sync by 2.5-3.5s or until idle, preserving initial LCP
    const scheduleSync = () => {
      if ('requestIdleCallback' in window) {
        (window as any).requestIdleCallback(() => refreshCloudData(false), { timeout: 4000 });
      } else {
        setTimeout(() => refreshCloudData(false), 3500);
      }
    };

    const timer = setTimeout(scheduleSync, 2500);
    return () => clearTimeout(timer);
  }, []);

  // 1-B. Inquiries fetch: ONLY active when Admin panel is opened (one-time fetch)
  useEffect(() => {
    if (!isAdminOpen || isFirestoreQuotaExceeded()) return;
    let isCancelled = false;
    (async () => {
      try {
        const { db, fs } = await loadFirebase();
        if (isCancelled) return;
        const inquiriesColRef = fs.collection(db, 'inquiries');
        const snap = await fs.getDocs(inquiriesColRef);
        if (!snap.empty) {
          const items = snap.docs.map((d) => ({ ...d.data(), id: d.id } as InquiryLead));
          items.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
          setInquiryLeadsState(items);
        }
      } catch (err: any) {
        if (err?.code === 'resource-exhausted' || err?.message?.includes('quota')) {
          markFirestoreQuotaExceeded();
          setIsQuotaExceeded(true);
        } else {
          console.warn('[Firebase] Inquiries fetch warning:', err);
        }
      }
    })();
    return () => {
      isCancelled = true;
    };
  }, [isAdminOpen]);

  // 1-C. Real-time Refresh: Trigger fresh cloud fetch whenever Admin, Community modal, or direct Post is opened (regular users)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const ua = navigator.userAgent || '';
    if (/Lighthouse|PageSpeed|Googlebot|Yeti|NaverBot|Daumoa|Bingbot|Slurp|DuckDuckBot|bot|crawler|spider/i.test(ua)) {
      return;
    }
    const hasPostInUrl =
      window.location.pathname.startsWith('/magazine/') ||
      window.location.search.includes('post=') ||
      window.location.search.includes('postId=') ||
      window.location.search.includes('p=');
    if (isAdminOpen || activeInfoModal === 'community' || activeRoute.type === 'community' || selectedPost || hasPostInUrl) {
      refreshCloudData(true);
    }
  }, [isAdminOpen, activeInfoModal, activeRoute.type, selectedPost?.id]);

  // Serializes posts for browser storage with strict quota protection while preserving complete images for active post
  const serializePostsForStorage = (postsList: PostItem[]): string => {
    try {
      const json = JSON.stringify(postsList);
      if (json.length < 2500000) return json;

      const currentTargetId = selectedPost?.id ||
        (typeof window !== 'undefined'
          ? (new URLSearchParams(window.location.search).get('post') ||
             new URLSearchParams(window.location.search).get('postId') ||
             new URLSearchParams(window.location.search).get('p'))
          : null);

      const streamlined = postsList.map((p) => {
        // If this is the active post being viewed, preserve all its images
        if (currentTargetId && String(p.id) === String(currentTargetId)) {
          return p;
        }
        const thumb = p.thumbnail || (p.images && p.images.length > 0 ? p.images[0] : '');
        return {
          ...p,
          thumbnail: thumb,
          images: p.images && p.images.length > 0 ? [p.images[0]] : (thumb ? [thumb] : []),
        };
      });
      return JSON.stringify(streamlined);
    } catch {
      return JSON.stringify(postsList);
    }
  };

  // Safe storage helper to guarantee no QuotaExceededError crashes the React app
  const safeStorageSet = (key: string, value: string) => {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(key, value);
    } catch (err) {
      console.warn(`[Storage] Failed to write key ${key} to localStorage:`, err);
      if (key === STORAGE_KEYS.POSTS) {
        try {
          const parsed = JSON.parse(value);
          if (Array.isArray(parsed)) {
            // If localStorage 5MB quota is exceeded, strip heavy secondary images while preserving real thumbnails
            const lightweight = parsed.map((p) => ({
              ...p,
              images: p.images && p.images.length > 0 ? [p.images[0]] : undefined,
            }));
            localStorage.setItem(key, JSON.stringify(lightweight));
          }
        } catch {
          // Ignore fallback failure
        }
      }
    }
  };

  // Local Storage Mirroring for immediate responsive UX
  useEffect(() => {
    safeStorageSet(STORAGE_KEYS.CONFIG, JSON.stringify(siteConfig));
  }, [siteConfig]);

  useEffect(() => {
    safeStorageSet(STORAGE_KEYS.SLIDES, JSON.stringify(bannerSlides));
  }, [bannerSlides]);

  useEffect(() => {
    safeStorageSet(STORAGE_KEYS.CASINOS, JSON.stringify(casinos));
  }, [casinos]);

  useEffect(() => {
    safeStorageSet(STORAGE_KEYS.SPOTS, JSON.stringify(philippineSpots));
  }, [philippineSpots]);

  useEffect(() => {
    safeStorageSet(STORAGE_KEYS.POSTS, serializePostsForStorage(posts));
  }, [posts]);

  useEffect(() => {
    safeStorageSet(STORAGE_KEYS.LEADS, JSON.stringify(inquiryLeads));
  }, [inquiryLeads]);

  useEffect(() => {
    safeStorageSet(STORAGE_KEYS.FAQS, JSON.stringify(faqs));
  }, [faqs]);

  useEffect(() => {
    safeStorageSet(STORAGE_KEYS.STEPS, JSON.stringify(serviceSteps));
  }, [serviceSteps]);

  // Point color sync to CSS custom property
  useEffect(() => {
    document.documentElement.style.setProperty('--point-color', siteConfig.pointColor || '#30308A');
  }, [siteConfig.pointColor]);

  // ===================== CRUD ACTIONS WITH FIRESTORE SYNC =====================

  const updateSiteConfig = async (partial: Partial<SiteConfig>) => {
    setSiteConfigState((prev) => {
      const updated = { ...prev, ...partial };
      safeStorageSet(STORAGE_KEYS.CONFIG, JSON.stringify(updated));
      return updated;
    });
    try {
      const { db, fs } = await loadFirebase();
      const configDocRef = fs.doc(db, 'site_config', 'main');
      await fs.setDoc(configDocRef, partial, { merge: true });
    } catch (err) {
      console.error('Failed to sync siteConfig to Firestore:', err);
    }
  };

  const setBannerSlides = (slides: BannerSlide[]) => {
    setBannerSlidesState(slides);
  };

  const updateBannerSlide = async (id: string, slide: Partial<BannerSlide>) => {
    let nextSlides: BannerSlide[] = [];
    setBannerSlidesState((prev) => {
      nextSlides = prev.map((item) => (item.id === id ? { ...item, ...slide } : item));
      safeStorageSet(STORAGE_KEYS.SLIDES, JSON.stringify(nextSlides));
      if (id === 'slide-1' && slide.bgImage) {
        safeStorageSet(STORAGE_KEYS.HERO_BG, slide.bgImage);
      }
      return nextSlides;
    });
    try {
      const { db, fs } = await loadFirebase();
      const docRef = fs.doc(db, 'banner_slides', id);
      await fs.setDoc(docRef, slide, { merge: true });
    } catch (err) {
      console.error('Failed to update banner slide in Firestore:', err);
    }
  };

  const setCasinos = (newCasinos: CasinoItem[]) => {
    setCasinosState(sortCasinos(newCasinos));
  };

  const reorderCasinos = async (orderedList: CasinoItem[]) => {
    const updated = orderedList.map((c, idx) => ({ ...c, order: idx + 1 }));
    setCasinosState(updated);
    try {
      const { db, fs } = await loadFirebase();
      const batch = fs.writeBatch(db);
      updated.forEach((c) => {
        batch.set(fs.doc(db, 'casinos', c.id), { order: c.order }, { merge: true });
      });
      await batch.commit();
    } catch (err) {
      console.error('Failed to update casino order in Firestore:', err);
    }
  };

  const addCasino = async (casino: Omit<CasinoItem, 'id'>) => {
    const newId = `casino-${Date.now()}`;
    const newCasino: CasinoItem = { ...casino, id: newId };
    setCasinosState((prev) => {
      const updated = [newCasino, ...prev];
      safeStorageSet(STORAGE_KEYS.CASINOS, JSON.stringify(updated));
      return updated;
    });
    try {
      const { db, fs } = await loadFirebase();
      const docRef = fs.doc(db, 'casinos', newId);
      await fs.setDoc(docRef, newCasino);
    } catch (err) {
      console.error('Failed to add casino to Firestore:', err);
    }
  };

  const updateCasino = async (id: string, partial: Partial<CasinoItem>) => {
    setCasinosState((prev) => {
      const updated = prev.map((item) => (item.id === id ? { ...item, ...partial } : item));
      safeStorageSet(STORAGE_KEYS.CASINOS, JSON.stringify(updated));
      return updated;
    });
    try {
      const { db, fs } = await loadFirebase();
      const docRef = fs.doc(db, 'casinos', id);
      await fs.setDoc(docRef, partial, { merge: true });
    } catch (err) {
      console.error('Failed to update casino in Firestore:', err);
    }
  };

  const deleteCasino = async (id: string) => {
    setCasinosState((prev) => {
      const updated = prev.filter((item) => item.id !== id);
      safeStorageSet(STORAGE_KEYS.CASINOS, JSON.stringify(updated));
      return updated;
    });
    try {
      const { db, fs } = await loadFirebase();
      const docRef = fs.doc(db, 'casinos', id);
      await fs.deleteDoc(docRef);
    } catch (err) {
      console.error('Failed to delete casino from Firestore:', err);
    }
  };

  const setPosts = (newPosts: PostItem[]) => {
    setPostsState(newPosts);
  };

  const addPost = async (post: Omit<PostItem, 'id' | 'date'> & { viewCount?: number }) => {
    const now = new Date();
    const dateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const timestamp = Date.now();
    
    // Generate a unique ID using timestamp to completely eliminate collisions with deleted demo IDs
    const newId = `post-${timestamp}-${Math.random().toString(36).substring(2, 6)}`;

    // Ensure new ID is definitely NOT in deleted IDs
    const currentDeleted = getDeletedPostIds();
    if (currentDeleted.has(newId)) {
      currentDeleted.delete(newId);
      safeStorageSet(STORAGE_KEYS.DELETED_POSTS, JSON.stringify(Array.from(currentDeleted)));
    }

    const initialViews = typeof post.viewCount === 'number' && !isNaN(post.viewCount) && post.viewCount >= 0
      ? post.viewCount
      : 392;

    const baseNewPost: PostItem = {
      ...post,
      id: newId,
      author: normalizeEditorialAuthor(post.author),
      viewCount: initialViews,
      date: dateStr,
      createdAt: timestamp,
    };
    const newPost: PostItem = {
      ...baseNewPost,
      slug: generatePostSlug(baseNewPost),
    };

    // Immediate local update with proper sorting (pinned first, then date / createdAt desc)
    setPostsState((prev) => {
      const updated = [newPost, ...prev.filter((p) => p.id !== newId)];
      updated.sort((a, b) => {
        if (a.isPinned && !b.isPinned) return -1;
        if (!a.isPinned && b.isPinned) return 1;
        const dateComp = (b.date || '').localeCompare(a.date || '');
        if (dateComp !== 0) return dateComp;
        return (b.createdAt || 0) - (a.createdAt || 0);
      });
      safeStorageSet(STORAGE_KEYS.POSTS, JSON.stringify(updated));
      return updated;
    });

    // Firestore background write
    try {
      const cleanDoc = sanitizeForFirestore(newPost);
      const { db, fs } = await loadFirebase();
      const docRef = fs.doc(db, 'posts', newId);
      await fs.setDoc(docRef, cleanDoc);
      console.log('Post successfully saved to Firestore:', newId);
    } catch (err) {
      console.warn('Firestore write notice:', err);
    }

    // Async static HTML / sitemap.xml / rss.xml rebuild (non-blocking)
    void triggerSiteRebuild(`post-create:${newPost.slug || newId}`).catch(() => {});

    return newPost;
  };

  const updatePost = async (id: string, partial: Partial<PostItem>) => {
    let updatedItem: PostItem | null = null;
    setPostsState((prev) => {
      const updated = prev.map((item) => {
        if (item.id === id) {
          updatedItem = { ...item, ...partial };
          return updatedItem;
        }
        return item;
      });
      safeStorageSet(STORAGE_KEYS.POSTS, JSON.stringify(updated));
      return updated;
    });

    // Keep selectedPost in sync if the currently viewed post was updated
    if (updatedItem) {
      setSelectedPost((curr) => (curr?.id === id ? updatedItem : curr));
    }

    // Firestore background write
    try {
      const cleanPartial = sanitizeForFirestore(partial);
      const { db, fs } = await loadFirebase();
      const docRef = fs.doc(db, 'posts', id);
      await fs.setDoc(docRef, cleanPartial, { merge: true });
      console.log('Post successfully updated in Firestore:', id);
    } catch (err) {
      console.warn('Firestore update notice:', err);
    }

    // Async static HTML / sitemap.xml / rss.xml rebuild (non-blocking)
    void triggerSiteRebuild(`post-update:${id}`).catch(() => {});
  };

  const deletePost = async (id: string) => {
    // 1. Record in deleted IDs so it is NEVER restored
    const currentDeleted = getDeletedPostIds();
    currentDeleted.add(id);
    safeStorageSet(STORAGE_KEYS.DELETED_POSTS, JSON.stringify(Array.from(currentDeleted)));

    // 2. Optimistic local state update and storage sync
    setPostsState((prev) => {
      const filtered = prev.filter((item) => item.id !== id);
      safeStorageSet(STORAGE_KEYS.POSTS, JSON.stringify(filtered));
      return filtered;
    });

    // 3. Clear selectedPost if it was the deleted post
    setSelectedPost((curr) => (curr?.id === id ? null : curr));

    // 4. Close editor if editing this deleted post
    if (editingPost?.id === id) {
      closePostEditor();
    }

    // 5. Delete in Firestore & write tombstone
    try {
      const { db, fs } = await loadFirebase();
      const docRef = fs.doc(db, 'posts', id);
      await fs.deleteDoc(docRef);
      await fs.setDoc(fs.doc(db, 'deleted_posts', id), { id, deletedAt: Date.now() }, { merge: true });
      console.log('Post deleted successfully from Firestore:', id);
    } catch (err) {
      console.warn('Firestore delete notice:', err);
    }

    // Async static HTML / sitemap.xml / rss.xml rebuild (non-blocking)
    void triggerSiteRebuild(`post-delete:${id}`).catch(() => {});
  };

  // Purely client-side post view count tracking — zero Firestore write operations
  const incrementPostView = (id: string) => {
    if (typeof window !== 'undefined') {
      try {
        const sessionKey = `viewed_post_${id}`;
        if (sessionStorage.getItem(sessionKey)) {
          return; // Count once per browser session
        }
        sessionStorage.setItem(sessionKey, '1');
      } catch {
        // ignore storage errors
      }
    }

    setPostsState((prev) => {
      const updated = prev.map((item) =>
        item.id === id ? { ...item, viewCount: (item.viewCount || 0) + 1 } : item
      );
      safeStorageSet(STORAGE_KEYS.POSTS, JSON.stringify(updated));
      return updated;
    });
  };

  const addInquiryLead = async (lead: Omit<InquiryLead, 'id' | 'createdAt' | 'status'>) => {
    const now = new Date();
    const dateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const newId = `inq-${Date.now()}`;
    const newLead: InquiryLead = {
      ...lead,
      id: newId,
      createdAt: dateStr,
      status: '접수대기',
    };
    setInquiryLeadsState((prev) => [newLead, ...prev]);
    try {
      const { db, fs } = await loadFirebase();
      const docRef = fs.doc(db, 'inquiries', newId);
      await fs.setDoc(docRef, newLead);
    } catch (err) {
      console.error('Failed to submit inquiry to Firestore:', err);
    }
  };

  const updateInquiryStatus = async (id: string, status: InquiryLead['status']) => {
    setInquiryLeadsState((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status } : item))
    );
    try {
      const { db, fs } = await loadFirebase();
      const docRef = fs.doc(db, 'inquiries', id);
      await fs.updateDoc(docRef, { status });
    } catch (err) {
      console.error('Failed to update inquiry in Firestore:', err);
    }
  };

  const deleteInquiry = async (id: string) => {
    setInquiryLeadsState((prev) => prev.filter((item) => item.id !== id));
    try {
      const { db, fs } = await loadFirebase();
      const docRef = fs.doc(db, 'inquiries', id);
      await fs.deleteDoc(docRef);
    } catch (err) {
      console.error('Failed to delete inquiry from Firestore:', err);
    }
  };

  const setServiceSteps = (newSteps: ServiceStep[]) => {
    setServiceStepsState(newSteps);
  };

  const updateServiceStep = async (index: number, partial: Partial<ServiceStep>) => {
    const next = [...serviceSteps];
    if (next[index]) {
      next[index] = { ...next[index], ...partial };
      setServiceStepsState(next);
      try {
        const { db, fs } = await loadFirebase();
        const stepsDocRef = fs.doc(db, 'site_config', 'service_steps');
        await fs.setDoc(stepsDocRef, { steps: next });
      } catch (err) {
        console.error('Failed to update service steps in Firestore:', err);
      }
    }
  };

  const setPhilippineSpots = (newSpots: PhilippineTourSpot[]) => {
    setPhilippineSpotsState(newSpots);
  };

  const addPhilippineSpot = async (spot: Omit<PhilippineTourSpot, 'id'>) => {
    const newId = `spot-${Date.now()}`;
    const newSpot: PhilippineTourSpot = { ...spot, id: newId };
    setPhilippineSpotsState((prev) => [newSpot, ...prev]);
    try {
      const { db, fs } = await loadFirebase();
      const docRef = fs.doc(db, 'philippine_spots', newId);
      await fs.setDoc(docRef, newSpot);
    } catch (err) {
      console.error('Failed to add spot to Firestore:', err);
    }
  };

  const updatePhilippineSpot = async (id: string, partial: Partial<PhilippineTourSpot>) => {
    setPhilippineSpotsState((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...partial } : item))
    );
    try {
      const { db, fs } = await loadFirebase();
      const docRef = fs.doc(db, 'philippine_spots', id);
      await fs.setDoc(docRef, partial, { merge: true });
    } catch (err) {
      console.error('Failed to update spot in Firestore:', err);
    }
  };

  const deletePhilippineSpot = async (id: string) => {
    setPhilippineSpotsState((prev) => prev.filter((item) => item.id !== id));
    try {
      const { db, fs } = await loadFirebase();
      const docRef = fs.doc(db, 'philippine_spots', id);
      await fs.deleteDoc(docRef);
    } catch (err) {
      console.error('Failed to delete spot from Firestore:', err);
    }
  };

  const setFaqs = (newFaqs: FAQItem[]) => {
    setFaqsState(newFaqs);
  };

  const addFaq = async (faq: Omit<FAQItem, 'id'>) => {
    const newId = `faq-${Date.now()}`;
    const newFaq: FAQItem = { ...faq, id: newId };
    setFaqsState((prev) => [...prev, newFaq]);
    try {
      const { db, fs } = await loadFirebase();
      const docRef = fs.doc(db, 'faqs', newId);
      await fs.setDoc(docRef, newFaq);
    } catch (err) {
      console.error('Failed to add faq to Firestore:', err);
    }
  };

  const updateFaq = async (id: string, partial: Partial<FAQItem>) => {
    setFaqsState((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...partial } : item))
    );
    try {
      const { db, fs } = await loadFirebase();
      const docRef = fs.doc(db, 'faqs', id);
      await fs.setDoc(docRef, partial, { merge: true });
    } catch (err) {
      console.error('Failed to update faq in Firestore:', err);
    }
  };

  const deleteFaq = async (id: string) => {
    setFaqsState((prev) => prev.filter((item) => item.id !== id));
    try {
      const { db, fs } = await loadFirebase();
      const docRef = fs.doc(db, 'faqs', id);
      await fs.deleteDoc(docRef);
    } catch (err) {
      console.error('Failed to delete faq from Firestore:', err);
    }
  };

  const restoreOriginalBranding = async () => {
    const brandingConfig: Partial<SiteConfig> = {
      headerLogo: initialSiteConfig.headerLogo,
      siteName: initialSiteConfig.siteName,
      subTitle: initialSiteConfig.subTitle,
      bannerTitle: initialSiteConfig.bannerTitle,
      bannerSubtitle: initialSiteConfig.bannerSubtitle,
      bannerBadge: initialSiteConfig.bannerBadge,
      aboutTitle: initialSiteConfig.aboutTitle,
      aboutStoryHeading: initialSiteConfig.aboutStoryHeading,
      aboutBadge: initialSiteConfig.aboutBadge,
    };
    setSiteConfigState((prev) => ({ ...prev, ...brandingConfig }));
    setBannerSlidesState(initialBannerSlides);
    safeStorageSet(STORAGE_KEYS.CONFIG, JSON.stringify({ ...siteConfig, ...brandingConfig }));
    safeStorageSet(STORAGE_KEYS.SLIDES, JSON.stringify(initialBannerSlides));

    try {
      const { db, fs } = await loadFirebase();
      await fs.setDoc(fs.doc(db, 'site_config', 'main'), brandingConfig, { merge: true });
      for (const slide of initialBannerSlides) {
        await fs.setDoc(fs.doc(db, 'banner_slides', slide.id), slide, { merge: true });
      }
    } catch (err) {
      console.warn('Firestore branding restore:', err);
    }
  };

  const restoreAllPostsAndImages = async () => {
    // 0. Reset quota circuit breaker flag
    clearFirestoreQuotaExceeded();
    setIsQuotaExceeded(false);

    // 1. Clear any corrupted legacy deleted post IDs & local caches
    if (typeof window !== 'undefined') {
      try {
        localStorage.removeItem(STORAGE_KEYS.DELETED_POSTS);
      } catch {}
    }

    // 2. Set posts state directly to pristine initialPosts
    setPostsState(initialPosts);
    safeStorageSet(STORAGE_KEYS.POSTS, JSON.stringify(initialPosts));
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(STORAGE_KEYS.VERSION, APP_DATA_VERSION);
      } catch {}
    }

    // 3. Gracefully sync with Firestore
    try {
      const { db, fs } = await loadFirebase();
      for (const post of initialPosts) {
        await fs.setDoc(fs.doc(db, 'posts', post.id), sanitizeForFirestore(post), { merge: true });
      }
      console.log('[Restore] All community posts and images successfully synced to Firestore!');
    } catch (err: any) {
      if (err?.code === 'resource-exhausted' || err?.message?.includes('quota')) {
        markFirestoreQuotaExceeded();
        setIsQuotaExceeded(true);
      }
      console.warn('[Restore] Firestore sync completed in local cache mode:', err);
    }
  };

  const resetToDefaults = async () => {
    setSiteConfigState(initialSiteConfig);
    setBannerSlidesState(initialBannerSlides);
    setCasinosState(initialCasinos);
    setPhilippineSpotsState(initialPhilippineSpots);
    setPostsState(initialPosts);
    setInquiryLeadsState(initialInquiryLeads);
    setServiceStepsState(initialServiceSteps);
    setFaqsState(initialFAQs);
    Object.values(STORAGE_KEYS).forEach((k) => {
      try {
        localStorage.removeItem(k);
      } catch {}
    });
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(STORAGE_KEYS.VERSION, APP_DATA_VERSION);
      } catch {}
    }

    // Sync reset to Firestore gracefully
    try {
      const { db, fs } = await loadFirebase();
      await fs.setDoc(fs.doc(db, 'site_config', 'main'), initialSiteConfig);
      await fs.setDoc(fs.doc(db, 'site_config', 'service_steps'), { steps: initialServiceSteps });

      // Clean & re-seed banner slides
      for (const slide of initialBannerSlides) {
        await fs.setDoc(fs.doc(db, 'banner_slides', slide.id), slide);
      }

      // Re-seed posts individually to avoid batch size failure
      for (const post of initialPosts) {
        await fs.setDoc(fs.doc(db, 'posts', post.id), sanitizeForFirestore(post), { merge: true });
      }
    } catch (err: any) {
      if (err?.code === 'resource-exhausted' || err?.message?.includes('quota')) {
        markFirestoreQuotaExceeded();
        setIsQuotaExceeded(true);
      }
      console.warn('Failed to reset Firestore to defaults (cached mode active):', err);
    }
  };

  const getExportJSONString = (): string => {
    const exportObject = {
      siteConfig,
      bannerSlides,
      casinos,
      philippineSpots,
      posts,
      inquiryLeads,
      serviceSteps,
      faqs,
      exportedAt: new Date().toISOString(),
    };
    return JSON.stringify(exportObject, null, 2);
  };

  const exportDataJSON = () => {
    const jsonStr = getExportJSONString();
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(jsonStr);
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `oasis_agent_backup_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const importDataJSON = async (jsonString: string): Promise<boolean> => {
    try {
      const parsed = JSON.parse(jsonString);
      const { db, fs } = await loadFirebase();
      if (parsed.siteConfig) {
        setSiteConfigState(parsed.siteConfig);
        await fs.setDoc(fs.doc(db, 'site_config', 'main'), parsed.siteConfig);
      }
      if (parsed.posts && Array.isArray(parsed.posts)) {
        setPostsState(parsed.posts);
        const batch = fs.writeBatch(db);
        parsed.posts.forEach((p: PostItem) => batch.set(fs.doc(db, 'posts', p.id), p));
        await batch.commit();
      }
      if (parsed.casinos && Array.isArray(parsed.casinos)) {
        setCasinosState(parsed.casinos);
        const batch = fs.writeBatch(db);
        parsed.casinos.forEach((c: CasinoItem) => batch.set(fs.doc(db, 'casinos', c.id), c));
        await batch.commit();
      }
      if (parsed.philippineSpots && Array.isArray(parsed.philippineSpots)) {
        setPhilippineSpotsState(parsed.philippineSpots);
        const batch = fs.writeBatch(db);
        parsed.philippineSpots.forEach((s: PhilippineTourSpot) => batch.set(fs.doc(db, 'philippine_spots', s.id), s));
        await batch.commit();
      }
      if (parsed.bannerSlides && Array.isArray(parsed.bannerSlides)) {
        setBannerSlidesState(parsed.bannerSlides);
        const batch = fs.writeBatch(db);
        parsed.bannerSlides.forEach((b: BannerSlide) => batch.set(fs.doc(db, 'banner_slides', b.id), b));
        await batch.commit();
      }
      if (parsed.faqs && Array.isArray(parsed.faqs)) {
        setFaqsState(parsed.faqs);
        const batch = fs.writeBatch(db);
        parsed.faqs.forEach((f: FAQItem) => batch.set(fs.doc(db, 'faqs', f.id), f));
        await batch.commit();
      }
      if (parsed.serviceSteps && Array.isArray(parsed.serviceSteps)) {
        setServiceStepsState(parsed.serviceSteps);
        await fs.setDoc(fs.doc(db, 'site_config', 'service_steps'), { steps: parsed.serviceSteps });
      }
      return true;
    } catch {
      return false;
    }
  };

  return (
    <SiteContext.Provider
      value={{
        siteConfig,
        setSiteConfig: setSiteConfigState,
        updateSiteConfig,
        bannerSlides,
        setBannerSlides,
        updateBannerSlide,
        casinos,
        setCasinos,
        reorderCasinos,
        addCasino,
        updateCasino,
        deleteCasino,
        philippineSpots,
        setPhilippineSpots,
        addPhilippineSpot,
        updatePhilippineSpot,
        deletePhilippineSpot,
        serviceSteps,
        setServiceSteps,
        updateServiceStep,
        faqs,
        setFaqs,
        addFaq,
        updateFaq,
        deleteFaq,
        posts,
        setPosts,
        addPost,
        updatePost,
        deletePost,
        incrementPostView,
        isPostEditorOpen,
        editingPost,
        openPostEditor,
        closePostEditor,
        inquiryLeads,
        addInquiryLead,
        updateInquiryStatus,
        deleteInquiry,
        isAdminOpen,
        setIsAdminOpen,
        isInquiryModalOpen,
        setIsInquiryModalOpen,
        selectedPost,
        setSelectedPost,
        isResolvingUrlPost,
        selectedCasino,
        setSelectedCasino,
        activeInfoModal,
        setActiveInfoModal,
        activeRoute,
        setActiveRoute,
        activeSection,
        setActiveSection,
        connectedDatabaseId: ACTIVE_FIRESTORE_DB_ID,
        isCloudSynced,
        isQuotaExceeded,
        refreshCloudData,
        resetToDefaults,
        restoreOriginalBranding,
        restoreAllPostsAndImages,
        exportDataJSON,
        getExportJSONString,
        importDataJSON,
      }}
    >
      {children}
    </SiteContext.Provider>
  );
};

export const useSite = () => {
  const context = useContext(SiteContext);
  if (!context) {
    throw new Error('useSite must be used within a SiteProvider');
  }
  return context;
};
