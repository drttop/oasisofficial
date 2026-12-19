import React, { Suspense } from 'react';
import { SiteProvider, useSite } from './context/SiteContext';
import { Header } from './components/Header';
import { HeroSection } from './components/sections/HeroSection';
import { BottomFloatingBar } from './components/BottomFloatingBar';
import { SEOManager } from './components/SEOManager';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { Settings } from 'lucide-react';
import { navigateToPath, navigateToSection } from './utils/navigation';
import { getPostSlug } from './utils/slug';
import { getPostOriginBoard, hasBoardRestoreScroll } from './utils/boardState';
import { ResortSlug, PostItem } from './types';

// Code-split below-the-fold sections and standalone route views
const AboutSection = React.lazy(() =>
  import('./components/sections/AboutSection').then((m) => ({ default: m.AboutSection }))
);
const CasinoSection = React.lazy(() =>
  import('./components/sections/CasinoSection').then((m) => ({ default: m.CasinoSection }))
);
const PhilippinesSection = React.lazy(() =>
  import('./components/sections/PhilippinesSection').then((m) => ({ default: m.PhilippinesSection }))
);
const PromotionSection = React.lazy(() =>
  import('./components/sections/PromotionSection').then((m) => ({ default: m.PromotionSection }))
);
const CommunitySection = React.lazy(() =>
  import('./components/sections/CommunitySection').then((m) => ({ default: m.CommunitySection }))
);
const HomeCommunityArchive = React.lazy(() =>
  import('./components/sections/HomeCommunityArchive').then((m) => ({ default: m.HomeCommunityArchive }))
);
const ProcessSection = React.lazy(() =>
  import('./components/sections/ProcessSection').then((m) => ({ default: m.ProcessSection }))
);
const Footer = React.lazy(() =>
  import('./components/Footer').then((m) => ({ default: m.Footer }))
);

const CasinoDetailModal = React.lazy(() =>
  import('./components/modals/CasinoDetailModal').then((m) => ({ default: m.CasinoDetailModal }))
);
const AdminDashboard = React.lazy(() =>
  import('./components/admin/AdminDashboard').then((m) => ({ default: m.AdminDashboard }))
);
const PostDetailPage = React.lazy(() =>
  import('./components/community/PostDetailPage').then((m) => ({ default: m.PostDetailPage }))
);
const PostEditorPage = React.lazy(() =>
  import('./components/community/PostEditorPage').then((m) => ({ default: m.PostEditorPage }))
);
const ResortDetailPage = React.lazy(() =>
  import('./components/resorts/ResortDetailPage').then((m) => ({ default: m.ResortDetailPage }))
);
const PrivacyPage = React.lazy(() =>
  import('./components/pages/PrivacyPage').then((m) => ({ default: m.PrivacyPage }))
);
const TermsPage = React.lazy(() =>
  import('./components/pages/TermsPage').then((m) => ({ default: m.TermsPage }))
);

const preloadAdmin = () => {
  import('./components/admin/AdminDashboard');
};

const PageLoader: React.FC<{ minHeight?: string }> = ({ minHeight = 'min-h-[50vh]' }) => (
  <div className={`${minHeight} flex items-center justify-center bg-slate-50`}>
    <div className="w-8 h-8 border-3 border-[#30308A] border-t-transparent rounded-full animate-spin" />
  </div>
);

const MainAppContent: React.FC = () => {
  const {
    isAdminOpen,
    setIsAdminOpen,
    selectedPost,
    setSelectedPost,
    isResolvingUrlPost,
    selectedCasino,
    isPostEditorOpen,
    editingPost,
    closePostEditor,
    activeInfoModal,
    setActiveInfoModal,
    activeRoute,
    setActiveRoute,
    incrementPostView,
  } = useSite();

  const handleNavigateHome = () => {
    setSelectedPost(null);
    setActiveInfoModal(null);
    setActiveRoute({ type: 'home' });
    navigateToPath('/', { scrollTop: true });
  };

  const handleNavigateResort = (slug: ResortSlug) => {
    setSelectedPost(null);
    setActiveInfoModal(null);
    setActiveRoute({ type: 'resort', slug });
    navigateToPath(`/resorts/${slug}/`, { scrollTop: true });
  };

  const handleNavigatePost = (post: PostItem) => {
    const slug = getPostSlug(post);
    incrementPostView(post.id);
    setActiveInfoModal(null);
    setActiveRoute({ type: 'magazine', slug });
    setSelectedPost(post);
    navigateToPath(`/magazine/${slug}/`, { scrollTop: true });
  };

  const handleNavigateRoutePath = (path: string) => {
    const clean = path.replace(/\/+$/, '') || '/';
    setSelectedPost(null);
    if (clean === '/promotions') {
      setActiveInfoModal(null);
      setActiveRoute({ type: 'promotions' });
    } else if (clean === '/concierge') {
      setActiveInfoModal('process');
      setActiveRoute({ type: 'concierge' });
    } else if (clean === '/about') {
      setActiveInfoModal('about');
      setActiveRoute({ type: 'about' });
    } else if (clean === '/community') {
      setActiveInfoModal('community');
      setActiveRoute({ type: 'community' });
    } else if (clean === '/privacy') {
      setActiveInfoModal(null);
      setActiveRoute({ type: 'privacy' });
    } else if (clean === '/terms') {
      setActiveInfoModal(null);
      setActiveRoute({ type: 'terms' });
    } else {
      setActiveInfoModal(null);
      setActiveRoute({ type: 'home' });
    }
    navigateToPath(clean === '/' ? '/' : `${clean}/`, { scrollTop: true });
  };

  const handleBackToCommunity = () => {
    const origin = getPostOriginBoard();
    const isPromotion = selectedPost?.category === '프로모션';
    setSelectedPost(null);

    if (origin === 'home-community') {
      setActiveInfoModal(null);
      setActiveRoute({ type: 'home' });
      navigateToPath('/', { scrollTop: false });
      return;
    }

    if (origin === 'home-promotion') {
      setActiveInfoModal(null);
      setActiveRoute({ type: 'home' });
      navigateToPath('/', { scrollTop: false });
      return;
    }

    if (origin === 'promotion' || (!origin && isPromotion)) {
      setActiveInfoModal(null);
      setActiveRoute({ type: 'promotions' });
      navigateToPath('/promotions/', { scrollTop: !hasBoardRestoreScroll('promotion') });
    } else {
      setActiveInfoModal('community');
      setActiveRoute({ type: 'community' });
      navigateToPath('/community/', { scrollTop: !hasBoardRestoreScroll('community') });
    }
  };

  const handleCloseEditor = () => {
    closePostEditor();
    setActiveInfoModal('community');
    setActiveRoute({ type: 'community' });
    navigateToPath('/community/', { replace: true, scrollTop: true });
  };

  const handleSavedPost = (savedPost: any) => {
    closePostEditor();
    if (savedPost && savedPost.id) {
      const slug = getPostSlug(savedPost);
      setActiveInfoModal(null);
      setActiveRoute({ type: 'magazine', slug });
      setSelectedPost(savedPost);
      navigateToPath(`/magazine/${slug}/`, { scrollTop: true });
    } else {
      handleBackToCommunity();
    }
  };

  const renderMainView = () => {
    if (isPostEditorOpen) {
      return (
        <Suspense fallback={<PageLoader minHeight="min-h-[min(70vh,600px)]" />}>
          <PostEditorPage
            postToEdit={editingPost}
            onClose={handleCloseEditor}
            onSaved={handleSavedPost}
          />
        </Suspense>
      );
    }

    if (selectedPost) {
      return (
        <Suspense fallback={<PageLoader minHeight="min-h-[min(70vh,600px)]" />}>
          <PostDetailPage post={selectedPost} onBack={handleBackToCommunity} />
        </Suspense>
      );
    }

    if (isResolvingUrlPost) {
      return (
        <article className="min-h-[clamp(480px,75dvh,720px)] flex flex-col items-center justify-center bg-slate-50 px-4 py-20 text-center space-y-4">
          <div className="w-10 h-10 border-4 border-[#30308A] border-t-transparent rounded-full animate-spin" />
          <p className="text-sm sm:text-base font-bold text-slate-700">
            오아시스 VIP 공식 리포트를 불러오는 중입니다...
          </p>
        </article>
      );
    }

    if (activeRoute.type === 'resort') {
      return (
        <Suspense fallback={<PageLoader />}>
          <ResortDetailPage
            slug={activeRoute.slug}
            onNavigateHome={() => {
              handleNavigateHome();
              setTimeout(() => navigateToSection('casino', { updateHistory: false }), 50);
            }}
            onNavigateResort={handleNavigateResort}
            onNavigatePost={handleNavigatePost}
            onNavigateRoute={handleNavigateRoutePath}
          />
        </Suspense>
      );
    }

    if (activeRoute.type === 'privacy') {
      return (
        <Suspense fallback={<PageLoader />}>
          <PrivacyPage
            onNavigateHome={handleNavigateHome}
            onNavigateTerms={() => handleNavigateRoutePath('/terms/')}
          />
        </Suspense>
      );
    }

    if (activeRoute.type === 'terms') {
      return (
        <Suspense fallback={<PageLoader />}>
          <TermsPage
            onNavigateHome={handleNavigateHome}
            onNavigatePrivacy={() => handleNavigateRoutePath('/privacy/')}
          />
        </Suspense>
      );
    }

    if (activeRoute.type === 'about' || activeInfoModal === 'about') {
      return (
        <div className="w-full bg-white min-h-[clamp(520px,85dvh,780px)] animate-in fade-in duration-200">
          <Suspense fallback={<PageLoader />}>
            <AboutSection isStandalone />
          </Suspense>
        </div>
      );
    }

    if (activeRoute.type === 'concierge' || activeInfoModal === 'process') {
      return (
        <div className="w-full bg-slate-50 min-h-[clamp(520px,85dvh,780px)] animate-in fade-in duration-200">
          <Suspense fallback={<PageLoader />}>
            <ProcessSection isStandalone />
          </Suspense>
        </div>
      );
    }

    if (activeRoute.type === 'community' || activeInfoModal === 'community') {
      return (
        <div className="w-full bg-white min-h-[clamp(520px,85dvh,780px)] animate-in fade-in duration-200">
          <Suspense fallback={<PageLoader />}>
            <CommunitySection isStandalone />
          </Suspense>
        </div>
      );
    }

    if (activeRoute.type === 'promotions') {
      return (
        <div className="w-full bg-slate-950 min-h-[clamp(520px,85dvh,780px)] animate-in fade-in duration-200">
          <Suspense fallback={<PageLoader />}>
            <PromotionSection isStandalone />
          </Suspense>
        </div>
      );
    }

    // Default Landing Page View
    return (
      <>
        <HeroSection />
        <Suspense fallback={null}>
          <PhilippinesSection />
          <CasinoSection />
          <PromotionSection />
          <CommunitySection />
          <HomeCommunityArchive />
        </Suspense>
      </>
    );
  };

  return (
    <div className="min-h-[min(100dvh,900px)] bg-white text-slate-900 flex flex-col relative selection:bg-[#30308A] selection:text-white">
      <SEOManager />

      {!isPostEditorOpen && <Header />}

      <main className="flex-1 w-full">{renderMainView()}</main>

      {!isPostEditorOpen && (
        <Suspense fallback={null}>
          <Footer />
        </Suspense>
      )}

      {!isPostEditorOpen && <BottomFloatingBar />}

      <Suspense fallback={null}>
        {selectedCasino && <CasinoDetailModal />}
        {isAdminOpen && <AdminDashboard />}
      </Suspense>

      {!isPostEditorOpen && (
        <div className="fixed right-4 bottom-24 z-40 hidden sm:block">
          <button
            onClick={() => setIsAdminOpen(true)}
            onMouseEnter={preloadAdmin}
            onFocus={preloadAdmin}
            className="flex items-center gap-2 px-3.5 py-2 rounded-full bg-slate-900/90 hover:bg-slate-900 text-white text-xs font-bold shadow-xl border border-slate-700 backdrop-blur-md transition-all hover:scale-105 active:scale-95 group cursor-pointer"
            title="관리자 CMS 대시보드 열기"
            aria-label="관리자 CMS 대시보드 열기"
            id="btn-floating-admin-cms"
          >
            <Settings className="w-3.5 h-3.5 text-[#E5B54F] group-hover:rotate-90 transition-transform duration-300" />
            <span>관리자 CMS</span>
          </button>
        </div>
      )}
    </div>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <SiteProvider>
        <MainAppContent />
      </SiteProvider>
    </ErrorBoundary>
  );
}
