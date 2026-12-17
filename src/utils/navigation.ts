import { AppRouteView } from '../types';
import { isValidResortSlug, normalizePagePath } from './slug';

/**
 * Global Navigation, Clean Path Routing & Scroll Controller
 * - Maps path-based clean URLs (/magazine/:slug/, /resorts/:slug/, /promotions/, /concierge/, /about/, /community/, /privacy/, /terms/)
 * - Preserves smooth instant section scrolling on homepage (/)
 */

let activeScrollTimer: any = null;
let currentNavigationTarget: string | null = null;

export const KNOWN_SECTIONS = ['philippines', 'casino', 'promotion', 'community', 'process', 'about'];

export function ensureTrailingSlashPath(path: string): string {
  return normalizePagePath(path);
}

export function parsePathnameToRoute(pathname: string, search = ''): AppRouteView {
  const cleanPath = (pathname || '/').replace(/\/+$/, '') || '/';

  if (cleanPath.startsWith('/resorts/')) {
    const slug = cleanPath.slice('/resorts/'.length).split('/')[0].toLowerCase();
    if (isValidResortSlug(slug)) {
      return { type: 'resort', slug };
    }
  }

  if (cleanPath.startsWith('/magazine/')) {
    const slug = decodeURIComponent(cleanPath.slice('/magazine/'.length).split('/')[0] || '').trim();
    if (slug) {
      return { type: 'magazine', slug };
    }
  }

  if (cleanPath === '/promotions') return { type: 'promotions' };
  if (cleanPath === '/concierge') return { type: 'concierge' };
  if (cleanPath === '/about') return { type: 'about' };
  if (cleanPath === '/community') return { type: 'community' };
  if (cleanPath === '/privacy') return { type: 'privacy' };
  if (cleanPath === '/terms') return { type: 'terms' };

  // Legacy query-parameter post check (handled & redirected cleanly to /magazine/:slug/)
  if (search) {
    const params = new URLSearchParams(search);
    const legacyPost = params.get('post') || params.get('postId') || params.get('p');
    if (legacyPost) {
      return { type: 'magazine', slug: legacyPost.trim() };
    }
  }

  return { type: 'home' };
}

export function navigateToPath(
  path: string,
  options: { replace?: boolean; scrollTop?: boolean; state?: Record<string, unknown> } = {}
) {
  const { replace = false, scrollTop = true, state = {} } = options;
  cancelActiveScroll();

  if (typeof window !== 'undefined') {
    const normalized = ensureTrailingSlashPath(path);
    try {
      if (`${window.location.pathname}${window.location.search}${window.location.hash}` !== normalized) {
        window.history[replace ? 'replaceState' : 'pushState'](state, '', normalized);
      }
    } catch {}
    if (scrollTop) {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }
  }
}

/**
 * Cancel any ongoing scroll loops immediately
 */
export function cancelActiveScroll() {
  if (activeScrollTimer) {
    clearTimeout(activeScrollTimer);
    activeScrollTimer = null;
  }
  currentNavigationTarget = null;
}

/**
 * Navigate to a homepage section smoothly and instantly without scroll locking
 */
export function navigateToSection(
  targetId: string,
  options: {
    updateHistory?: boolean;
    replace?: boolean;
    headerOffset?: number;
    behavior?: ScrollBehavior;
  } = {}
) {
  const {
    updateHistory = true,
    replace = false,
    headerOffset = 80,
    behavior = 'instant',
  } = options;

  cancelActiveScroll();
  currentNavigationTarget = targetId;

  if (targetId === 'home') {
    if (updateHistory && typeof window !== 'undefined') {
      try {
        sessionStorage.removeItem('oasis_active_section');
        window.history[replace ? 'replaceState' : 'pushState']({ section: 'home' }, '', '/');
      } catch {}
    }
    window.scrollTo({ top: 0, behavior });
    return;
  }

  const targetHash = `#${targetId}`;

  if (updateHistory && typeof window !== 'undefined') {
    try {
      if (targetId === 'community' || targetId === 'promotion') {
        sessionStorage.setItem('oasis_current_board', targetId);
      }
      sessionStorage.setItem('oasis_active_section', targetId);
      window.history[replace ? 'replaceState' : 'pushState'](
        { section: targetId, originSection: targetId },
        '',
        `/${targetHash}`
      );
    } catch {}
  }

  const performScroll = (): boolean => {
    if (currentNavigationTarget !== targetId) return true;

    const el = document.getElementById(targetId) || document.querySelector(targetHash);
    if (el) {
      window.requestAnimationFrame(() => {
        if (currentNavigationTarget && currentNavigationTarget !== targetId) return;
        const elementPosition = el.getBoundingClientRect().top;
        const offsetPosition = Math.max(0, elementPosition + window.pageYOffset - headerOffset);
        window.scrollTo({ top: offsetPosition, behavior });
        currentNavigationTarget = null;
      });
      return true;
    }
    return false;
  };

  if (performScroll()) {
    return;
  }

  let attempts = 0;
  const poll = () => {
    if (currentNavigationTarget !== targetId) return;
    attempts++;
    const found = performScroll();
    if (found || attempts >= 10) {
      currentNavigationTarget = null;
      return;
    }
    activeScrollTimer = setTimeout(poll, 60);
  };

  activeScrollTimer = setTimeout(poll, 30);
}
