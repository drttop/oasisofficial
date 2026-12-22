import React, { useEffect, useRef } from 'react';
import { useSite } from '../context/SiteContext';
import { applyPageSEO, findPostByIdOrAlias, setMetaTag } from '../utils/seo';
import { getPostSlug } from '../utils/slug';
import { navigateToPath, navigateToSection, KNOWN_SECTIONS, parsePathnameToRoute } from '../utils/navigation';
import { hasBoardRestoreScroll } from '../utils/boardState';

export const SEOManager: React.FC = () => {
  const {
    selectedPost,
    setSelectedPost,
    isResolvingUrlPost,
    posts,
    faqs,
    incrementPostView,
    siteConfig,
    isPostEditorOpen,
    editingPost,
    openPostEditor,
    closePostEditor,
    setIsAdminOpen,
    activeInfoModal,
    setActiveInfoModal,
    activeRoute,
    setActiveRoute,
  } = useSite();

  const handledPostKeyRef = useRef<string | null>(null);
  const lastActivePostRef = useRef<any>(null);
  const userClosedRef = useRef(false);
  const initialCheckedRef = useRef(false);

  // 1. Initial URL synchronization (supports clean paths AND redirects legacy ?post=... cleanly)
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const params = new URLSearchParams(window.location.search);
    const legacyPostId =
      params.get('post') ||
      params.get('postId') ||
      params.get('p') ||
      (window.location.hash.startsWith('#post-')
        ? window.location.hash.replace('#post-', '')
        : null);

    const parsedRoute = parsePathnameToRoute(window.location.pathname, window.location.search);
    const editParam = params.get('edit');
    const actionParam = params.get('action');
    const cleanPath = (window.location.pathname || '/').replace(/\/+$/, '');
    const isAdminRoute = cleanPath === '/admin' || params.get('admin') === '1' || params.get('admin') === 'true';

    // Hidden Admin route (/admin/ or ?admin=1)
    if (isAdminRoute && !initialCheckedRef.current) {
      initialCheckedRef.current = true;
      setIsAdminOpen(true);
      setMetaTag('robots', 'noindex, nofollow');
      setMetaTag('googlebot', 'noindex, nofollow');
      setMetaTag('yeti', 'noindex, nofollow');
      setMetaTag('naverbot', 'noindex, nofollow');
      return;
    }

    // Admin Editor routes
    if ((editParam || actionParam === 'edit') && posts.length > 0 && !initialCheckedRef.current) {
      const editTargetId = editParam || legacyPostId;
      if (editTargetId) {
        const found = findPostByIdOrAlias(posts, editTargetId);
        if (found) {
          initialCheckedRef.current = true;
          handledPostKeyRef.current = found.id;
          const isAdminAuth = sessionStorage.getItem('oasis_admin_auth') === 'true';
          if (isAdminAuth) {
            openPostEditor(found);
          } else {
            setSelectedPost(found);
            setIsAdminOpen(true);
          }
          return;
        }
      }
    } else if (actionParam === 'write' && !initialCheckedRef.current) {
      initialCheckedRef.current = true;
      const isAdminAuth = sessionStorage.getItem('oasis_admin_auth') === 'true';
      if (isAdminAuth) {
        openPostEditor(null);
      } else {
        setIsAdminOpen(true);
      }
      return;
    }

    // Magazine clean route or legacy ?post= resolution
    const targetKey =
      parsedRoute.type === 'magazine' ? parsedRoute.slug : legacyPostId;

    if (targetKey && posts.length > 0) {
      const found = findPostByIdOrAlias(posts, targetKey);
      if (found) {
        if (targetKey !== handledPostKeyRef.current) {
          handledPostKeyRef.current = targetKey;
          setSelectedPost(found);
          setActiveRoute({ type: 'magazine', slug: getPostSlug(found) });
          incrementPostView(found.id);
        } else if (selectedPost && selectedPost.id === found.id) {
          const foundImgs = found.images ? found.images.length : 0;
          const currImgs = selectedPost.images ? selectedPost.images.length : 0;
          if (foundImgs > currImgs) {
            setSelectedPost(found);
          }
        }
        return;
      }
    }

    // Handle initial hash shortcuts on homepage (#about, #process, #community, etc.)
    if (parsedRoute.type === 'home') {
      const hash = window.location.hash;
      if (hash === '#about') {
        setActiveInfoModal('about');
        setActiveRoute({ type: 'about' });
        navigateToPath('/about/', { replace: true, scrollTop: true, state: { route: 'about' } });
      } else if (hash === '#process') {
        setActiveInfoModal('process');
        setActiveRoute({ type: 'concierge' });
        navigateToPath('/concierge/', { replace: true, scrollTop: true, state: { route: 'concierge' } });
      } else if (hash === '#community') {
        setActiveInfoModal('community');
        setActiveRoute({ type: 'community' });
        navigateToPath('/community/', { replace: true, scrollTop: true, state: { route: 'community' } });
      } else if (hash.startsWith('#') && hash.length > 1) {
        const targetId = hash.replace(/^#/, '');
        if (KNOWN_SECTIONS.includes(targetId)) {
          navigateToSection(targetId, { updateHistory: false });
        }
      }
    }
  }, [posts, setSelectedPost, incrementPostView, setActiveInfoModal, setActiveRoute]);

  // 2. Synchronize Browser History, Clean URL & Dynamic SEO Meta Tags
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const currentParams = new URLSearchParams(window.location.search);
    const currentActionParam = currentParams.get('action');
    const currentEditParam = currentParams.get('edit');

    if (isPostEditorOpen) {
      userClosedRef.current = false;
      const brand = siteConfig.siteName || '오아시스 에이전시';
      document.title = editingPost
        ? `게시글 수정: ${editingPost.title} | ${brand}`
        : `새 게시글 작성 | 커뮤니티 | ${brand}`;

      if (editingPost) {
        if (currentEditParam !== editingPost.id) {
          currentParams.delete('action');
          currentParams.delete('post');
          currentParams.set('edit', editingPost.id);
          window.history.pushState(
            { edit: editingPost.id },
            '',
            `${window.location.pathname}?${currentParams.toString()}`
          );
        }
      } else if (currentActionParam !== 'write') {
        currentParams.delete('edit');
        currentParams.delete('post');
        currentParams.set('action', 'write');
        window.history.pushState(
          { action: 'write' },
          '',
          `${window.location.pathname}?${currentParams.toString()}`
        );
      }
      return;
    }

    // Active Magazine Post -> Clean URL /magazine/{slug}/
    if (selectedPost) {
      userClosedRef.current = false;
      const slug = getPostSlug(selectedPost);
      const targetPath = `/magazine/${slug}/`;
      handledPostKeyRef.current = slug;
      lastActivePostRef.current = selectedPost;

      const isPromotion = selectedPost.category === '프로모션';
      try {
        sessionStorage.setItem('oasis_last_post_category', selectedPost.category);
        sessionStorage.setItem('oasis_current_board', isPromotion ? 'promotion' : 'community');
      } catch {}

      const hasLegacyPostQuery =
        currentParams.has('post') || currentParams.has('postId') || currentParams.has('p');
      if (window.location.pathname !== targetPath || hasLegacyPostQuery || currentActionParam || currentEditParam) {
        const isSameWithoutSlash =
          window.location.pathname.replace(/\/+$/, '') === targetPath.replace(/\/+$/, '');
        const useReplace = hasLegacyPostQuery || isSameWithoutSlash;
        window.history[useReplace ? 'replaceState' : 'pushState'](
          {
            postId: selectedPost.id,
            slug,
            originSection: isPromotion ? 'promotion' : 'community',
          },
          '',
          targetPath
        );
      }

      if (activeRoute.type !== 'magazine' || activeRoute.slug !== slug) {
        setActiveRoute({ type: 'magazine', slug });
      }

      applyPageSEO({ type: 'magazine', slug }, selectedPost, siteConfig, faqs);
      return;
    }

    // Don't reset tags while a post URL is still resolving from Firestore
    if (isResolvingUrlPost && !userClosedRef.current) {
      return;
    }

    // Clean standalone routes
    if (activeRoute.type === 'resort') {
      const targetPath = `/resorts/${activeRoute.slug}/`;
      if (window.location.pathname !== targetPath) {
        const useReplace =
          window.location.pathname.replace(/\/+$/, '') === targetPath.replace(/\/+$/, '');
        window.history[useReplace ? 'replaceState' : 'pushState']({ route: activeRoute }, '', targetPath);
      }
      applyPageSEO(activeRoute, null, siteConfig, faqs);
      return;
    }

    if (
      activeRoute.type === 'promotions' ||
      activeRoute.type === 'concierge' ||
      activeRoute.type === 'about' ||
      activeRoute.type === 'community' ||
      activeRoute.type === 'privacy' ||
      activeRoute.type === 'terms'
    ) {
      const targetPath = `/${activeRoute.type}/`;
      if (window.location.pathname !== targetPath) {
        const useReplace =
          window.location.pathname.replace(/\/+$/, '') === targetPath.replace(/\/+$/, '');
        window.history[useReplace ? 'replaceState' : 'pushState']({ route: activeRoute }, '', targetPath);
      }
      applyPageSEO(activeRoute, null, siteConfig, faqs);
      return;
    }

    // Legacy activeInfoModal compatibility
    if (activeInfoModal === 'about' || activeInfoModal === 'process' || activeInfoModal === 'community') {
      const mappedType = activeInfoModal === 'process' ? 'concierge' : activeInfoModal;
      const mappedRoute = { type: mappedType } as const;
      const targetPath = `/${mappedType}/`;
      setActiveRoute(mappedRoute);
      if (window.location.pathname !== targetPath) {
        const useReplace =
          window.location.pathname.replace(/\/+$/, '') === targetPath.replace(/\/+$/, '');
        window.history[useReplace ? 'replaceState' : 'pushState']({ route: mappedRoute }, '', targetPath);
      }
      applyPageSEO(mappedRoute, null, siteConfig, faqs);
      return;
    }

    // Hidden Admin Route (/admin/ or ?admin=1) - keep URL & noindex
    const cleanCurrentPath = (window.location.pathname || '/').replace(/\/+$/, '');
    const isHiddenAdminUrl =
      cleanCurrentPath === '/admin' ||
      currentParams.get('admin') === '1' ||
      currentParams.get('admin') === 'true';
    if (isHiddenAdminUrl) {
      setMetaTag('robots', 'noindex, nofollow');
      setMetaTag('googlebot', 'noindex, nofollow');
      setMetaTag('yeti', 'noindex, nofollow');
      setMetaTag('naverbot', 'noindex, nofollow');
      return;
    }

    // Home Route SEO (/)
    if (
      window.location.pathname !== '/' &&
      !isResolvingUrlPost &&
      !currentActionParam &&
      !currentEditParam
    ) {
      window.history.replaceState({ section: 'home' }, '', '/');
    }

    applyPageSEO({ type: 'home' }, null, siteConfig, faqs);
  }, [
    selectedPost,
    isResolvingUrlPost,
    isPostEditorOpen,
    editingPost,
    siteConfig,
    faqs,
    activeRoute,
    activeInfoModal,
    setActiveRoute,
  ]);

  // 3. Browser Back & Forward buttons (popstate) across all clean routes
  useEffect(() => {
    const handlePopState = () => {
      userClosedRef.current = true;
      const nextRoute = parsePathnameToRoute(window.location.pathname, window.location.search);

      if (isPostEditorOpen) {
        closePostEditor();
      }

      if (nextRoute.type === 'magazine') {
        const target = findPostByIdOrAlias(posts, nextRoute.slug);
        if (target) {
          handledPostKeyRef.current = getPostSlug(target);
          lastActivePostRef.current = target;
          setActiveInfoModal(null);
          setActiveRoute({ type: 'magazine', slug: getPostSlug(target) });
          setSelectedPost(target);
          window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
          return;
        }
      }

      handledPostKeyRef.current = null;
      lastActivePostRef.current = null;
      setSelectedPost(null);

      if (nextRoute.type === 'resort') {
        setActiveInfoModal(null);
        setActiveRoute(nextRoute);
        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
        return;
      }

      if (nextRoute.type === 'about') {
        setActiveInfoModal('about');
        setActiveRoute(nextRoute);
        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
        return;
      }
      if (nextRoute.type === 'concierge') {
        setActiveInfoModal('process');
        setActiveRoute(nextRoute);
        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
        return;
      }
      if (nextRoute.type === 'community') {
        setActiveInfoModal('community');
        setActiveRoute(nextRoute);
        if (!hasBoardRestoreScroll('community')) {
          window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
        }
        return;
      }
      if (
        nextRoute.type === 'promotions' ||
        nextRoute.type === 'privacy' ||
        nextRoute.type === 'terms'
      ) {
        setActiveInfoModal(null);
        setActiveRoute(nextRoute);
        if (nextRoute.type !== 'promotions' || !hasBoardRestoreScroll('promotion')) {
          window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
        }
        return;
      }

      setActiveInfoModal(null);
      setActiveRoute({ type: 'home' });

      if (hasBoardRestoreScroll('home-community') || hasBoardRestoreScroll('home-promotion')) {
        return;
      }

      const hash = window.location.hash.replace(/^#/, '');
      if (hash && KNOWN_SECTIONS.includes(hash)) {
        navigateToSection(hash, { updateHistory: false });
      } else {
        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [posts, setSelectedPost, isPostEditorOpen, closePostEditor, setActiveInfoModal, setActiveRoute]);

  // 4. Homepage-only Scroll Spy (never mutates pathname on subpage views)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (activeRoute.type !== 'home' || selectedPost || isPostEditorOpen || activeInfoModal) return;

    const sections = ['philippines', 'casino', 'promotion', 'community'];
    const observer = new IntersectionObserver(
      (entries) => {
        if (window.location.pathname !== '/') return;
        let bestEntry: IntersectionObserverEntry | null = null;
        for (const entry of entries) {
          if (
            entry.isIntersecting &&
            (!bestEntry || entry.intersectionRatio > bestEntry.intersectionRatio)
          ) {
            bestEntry = entry;
          }
        }
        if (bestEntry && bestEntry.target.id) {
          try {
            sessionStorage.setItem('oasis_active_section', bestEntry.target.id);
          } catch {}
        }
      },
      {
        rootMargin: '-80px 0px -40% 0px',
        threshold: [0.15, 0.4],
      }
    );

    sections.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [activeRoute.type, selectedPost, isPostEditorOpen, activeInfoModal]);

  return null;
};
