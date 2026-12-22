import React, { useState, useEffect, useLayoutEffect } from 'react';
import { useSite } from '../../context/SiteContext';
import { PostItem } from '../../types';
import {
  ArrowLeft,
  Calendar,
  User,
  Eye,
  Tag,
  Share2,
  Check,
  Copy,
  Link as LinkIcon,
  Image as ImageIcon,
  MapPin,
  MessageCircle,
  Send,
  Pin,
  ChevronLeft,
  ChevronRight,
  ArrowUp,
  FileText,
  Sparkles,
  Crown,
  Compass,
  Gift,
  ArrowRight,
  Building2,
  HelpCircle,
} from 'lucide-react';
import { extractFaqItemsFromPost, getPostUrl } from '../../utils/seo';
import {
  buildSemanticImageAlt,
  getGuideFaqsForPost,
  getPostPath,
  getPostSlug,
  inferRelatedResorts,
  normalizeEditorialAuthor,
  normalizeEditorialCopy,
} from '../../utils/slug';
import { isPhotoInContent, isMapInContent, FormattedPostContent } from '../../utils/postContent';
import { GoogleMapEmbed } from './GoogleMapEmbed';
import { initialPosts } from '../../data/initialData';
import { navigateToPath } from '../../utils/navigation';
import { loadFirebase } from '../../lib/firebase';
import { ResortSlug } from '../../types';

interface PostDetailPageProps {
  post: PostItem;
  onBack: () => void;
}

export const PostDetailPage: React.FC<PostDetailPageProps> = ({
  post,
  onBack,
}) => {
  const {
    posts,
    setSelectedPost,
    siteConfig,
    incrementPostView,
    setActiveInfoModal,
    setActiveRoute,
  } = useSite();
  const [copied, setCopied] = useState(false);

  // Active post state initialized safely with props, session cache, or context, and hydrated from Firestore
  const [activePost, setActivePost] = useState<PostItem>(() => {
    const safePostList = Array.isArray(posts) ? posts : [];
    const basePost = post || ({} as PostItem);
    const baseImgLen = Array.isArray(basePost.images) ? basePost.images.length : 0;
    if (typeof window !== 'undefined' && basePost.id) {
      try {
        const cached = sessionStorage.getItem(`oasis_full_post_${basePost.id}`);
        if (cached) {
          const parsed = JSON.parse(cached);
          if (parsed && typeof parsed === 'object' && Array.isArray(parsed.images) && parsed.images.length > baseImgLen) {
            return {
              ...basePost,
              ...parsed,
              images: parsed.images.filter((u: unknown): u is string => typeof u === 'string' && u.length > 0),
              tags: Array.isArray(parsed.tags) ? parsed.tags.filter((t: unknown): t is string => typeof t === 'string') : [],
              content: typeof parsed.content === 'string' ? parsed.content : (basePost.content || ''),
            };
          }
        }
      } catch {}
    }
    const matching = safePostList.find((p) => p && String(p.id) === String(basePost.id));
    if (matching && Array.isArray(matching.images) && matching.images.length > baseImgLen) {
      return matching;
    }
    return basePost;
  });

  useEffect(() => {
    const safePostList = Array.isArray(posts) ? posts : [];
    const matching = safePostList.find((p) => p && String(p.id) === String(post?.id));
    const activeImgLen = Array.isArray(activePost?.images) ? activePost.images.length : 0;
    const matchImgLen = Array.isArray(matching?.images) ? matching!.images.length : 0;
    if (matching && matchImgLen > activeImgLen) {
      setActivePost(matching);
    } else if (post && (!activePost || String(post.id) !== String(activePost.id))) {
      setActivePost(post);
    }
  }, [post, posts]);

  // Direct fetch of full single post document from Firestore to ensure complete images & body content load safely
  useEffect(() => {
    if (!post?.id) return;

    let isCancelled = false;
    (async () => {
      try {
        const { db, fs } = await loadFirebase();
        const docRef = fs.doc(db, 'posts', String(post.id));
        const snap = await fs.getDoc(docRef);
        if (!isCancelled && snap.exists()) {
          const data = snap.data();
          if (data && typeof data === 'object') {
            const remoteImages = Array.isArray(data.images)
              ? data.images.filter((u: unknown): u is string => typeof u === 'string' && u.length > 0)
              : Array.isArray(post.images)
              ? post.images
              : [];
            const remoteTags = Array.isArray(data.tags)
              ? data.tags.filter((t: unknown): t is string => typeof t === 'string')
              : Array.isArray(post.tags)
              ? post.tags
              : [];
            const enriched: PostItem = {
              ...post,
              ...data,
              id: snap.id,
              title: typeof data.title === 'string' ? data.title : (post.title || ''),
              summary: typeof data.summary === 'string' ? data.summary : (post.summary || ''),
              content: typeof data.content === 'string' ? data.content : (post.content || ''),
              date: typeof data.date === 'string' ? data.date : (post.date || ''),
              images: remoteImages,
              tags: remoteTags,
              thumbnail: data.thumbnail || remoteImages[0] || post.thumbnail || '',
              viewCount: typeof data.viewCount === 'number' && !Number.isNaN(data.viewCount)
                ? data.viewCount
                : (typeof post.viewCount === 'number' ? post.viewCount : 0),
            };
            if (remoteImages.length > 0 || (typeof data.content === 'string' && data.content.length > (post.content?.length || 0))) {
              try {
                sessionStorage.setItem(`oasis_full_post_${post.id}`, JSON.stringify(enriched));
              } catch {}
              setActivePost(enriched);
              setSelectedPost(enriched);
            }
          }
        }
      } catch (err) {
        console.warn('[PostDetail] direct document fetch notice:', err);
      }
    })();

    return () => {
      isCancelled = true;
    };
  }, [post?.id]);

  // Scroll to top instantly when post changes before paint
  useLayoutEffect(() => {
    if (activePost?.id) {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }
  }, [activePost?.id]);

  if (!activePost || !activePost.id) {
    return (
      <div className="w-full bg-slate-50 min-h-screen py-20 flex items-center justify-center">
        <div className="text-center space-y-4">
          <p className="text-slate-600 font-bold text-base">게시글 정보를 찾을 수 없습니다.</p>
          <button
            type="button"
            onClick={onBack}
            className="px-5 py-2.5 rounded-xl bg-[#30308A] text-white text-xs font-bold cursor-pointer"
          >
            목록으로 돌아가기
          </button>
        </div>
      </div>
    );
  }

  const safePostList = Array.isArray(posts) ? posts : [];
  const safeContent = typeof activePost.content === 'string' ? activePost.content : '';
  const safeTags = Array.isArray(activePost.tags)
    ? activePost.tags.filter((t): t is string => typeof t === 'string' && t.trim().length > 0)
    : [];
  const isPromotion = activePost.category === '프로모션';
  const boardLabel = isPromotion ? 'VIP 프로모션' : '커뮤니티 매거진';
  const boardPath = isPromotion ? '/promotions/' : '/community/';
  const postPath = getPostPath(activePost);
  const postUrl = getPostUrl(activePost);
  const displayAuthor = normalizeEditorialAuthor(activePost.author);
  const cleanTitle = normalizeEditorialCopy(activePost.title || '오아시스 VIP 가이드');
  const cleanSummary = normalizeEditorialCopy(activePost.summary || '');
  const guideFaqs = getGuideFaqsForPost(activePost);
  const extractedRawFaqs = extractFaqItemsFromPost({ ...activePost, content: safeContent });
  const seenFaqQ = new Set<string>();
  const extractedFaqs = [...guideFaqs, ...extractedRawFaqs].filter((faq) => {
    const key = String(faq?.question || '').trim();
    if (!key || seenFaqQ.has(key)) return false;
    seenFaqQ.add(key);
    return true;
  });
  const relatedResorts = inferRelatedResorts({
    ...activePost,
    content: safeContent,
    tags: safeTags,
  });
  const primaryResortHint = relatedResorts[0]?.name || '';

  const openPostRoute = (target: PostItem) => {
    const slug = getPostSlug(target);
    incrementPostView(target.id);
    setActiveInfoModal(null);
    setActiveRoute({ type: 'magazine', slug });
    setSelectedPost(target);
    navigateToPath(getPostPath(target), { scrollTop: true });
  };

  const openResortRoute = (slug: string) => {
    setSelectedPost(null);
    setActiveInfoModal(null);
    setActiveRoute({ type: 'resort', slug: slug as ResortSlug });
    navigateToPath(`/resorts/${slug}/`, { scrollTop: true });
  };

  const openBoardRoute = (path: '/promotions/' | '/concierge/' | '/community/' | '/') => {
    setSelectedPost(null);
    if (path === '/promotions/') {
      setActiveInfoModal(null);
      setActiveRoute({ type: 'promotions' });
    } else if (path === '/concierge/') {
      setActiveInfoModal('process');
      setActiveRoute({ type: 'concierge' });
    } else if (path === '/community/') {
      setActiveInfoModal('community');
      setActiveRoute({ type: 'community' });
    } else {
      setActiveInfoModal(null);
      setActiveRoute({ type: 'home' });
    }
    navigateToPath(path, { scrollTop: true });
  };

  const handleCopyUrl = async () => {
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(postUrl);
      } else {
        const input = document.createElement('input');
        input.value = postUrl;
        document.body.appendChild(input);
        input.select();
        document.execCommand('copy');
        document.body.removeChild(input);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch (err) {
      console.error('Failed to copy URL', err);
    }
  };

  const categoryColorMap: Record<string, string> = {
    매거진: 'bg-purple-50 text-purple-600 border-purple-200',
    호텔: 'bg-sky-50 text-sky-700 border-sky-200',
    유흥: 'bg-rose-50 text-rose-600 border-rose-200',
    맛집: 'bg-amber-50 text-amber-600 border-amber-200',
    핫플: 'bg-emerald-50 text-emerald-600 border-emerald-200',
    프로모션: 'bg-amber-50 text-amber-600 border-amber-200',
    VIP매거진: 'bg-purple-50 text-purple-600 border-purple-200',
    커뮤니티: 'bg-purple-50 text-purple-600 border-purple-200',
  };

  // Determine images to show strictly from activePost (with full images)
  const rawImages = Array.isArray(activePost.images) && activePost.images.length > 0
    ? activePost.images.filter((img): img is string => typeof img === 'string' && img.length > 0)
    : (activePost.thumbnail && typeof activePost.thumbnail === 'string' ? [activePost.thumbnail] : []);

  const displayImages: string[] = rawImages.slice(0, 6);

  // Detect which photos are placed inline in body with [사진1] ~ [사진6]
  const inlineImageIndices = new Set(
    displayImages
      .map((_, idx) => (isPhotoInContent(safeContent, idx) ? idx : -1))
      .filter((idx) => idx !== -1)
  );
  const hasInlineMap = isMapInContent(safeContent);

  // If NO photos were placed in the body with tags, show the top gallery
  const showTopGallery = inlineImageIndices.size === 0 && displayImages.length > 0;

  // Unplaced photos (uploaded but not tagged in body)
  const unplacedImages = displayImages.filter((_, idx) => !inlineImageIndices.has(idx));

  // Previous & Next posts navigation
  const currentIndex = safePostList.findIndex((p) => p && String(p.id) === String(activePost.id));
  const prevPost = currentIndex > 0 ? safePostList[currentIndex - 1] : null;
  const nextPost = currentIndex >= 0 && currentIndex < safePostList.length - 1 ? safePostList[currentIndex + 1] : null;

  // Intercept click on in-article recommendation links for seamless SPA navigation
  const handleArticleBodyClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const link = (e.target as HTMLElement)?.closest?.('a[data-post-id]') as HTMLAnchorElement | null;
    if (link) {
      const targetPostId = link.getAttribute('data-post-id');
      if (targetPostId) {
        const targetPost = safePostList.find((p) => p && String(p.id) === String(targetPostId));
        if (targetPost) {
          e.preventDefault();
          openPostRoute(targetPost);
        }
      }
    }
  };

  return (
    <div className="w-full bg-white sm:bg-slate-50/70 min-h-screen py-0 sm:py-10 animate-in fade-in duration-200">
      <div className="max-w-5xl xl:max-w-6xl mx-auto px-0 sm:px-6 lg:px-8 space-y-0 sm:space-y-6">

        {/* Top Breadcrumb & Navigation Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 bg-white px-4 py-3 sm:p-4 rounded-none sm:rounded-3xl shadow-none sm:shadow-xs border-b border-slate-100 sm:border-0">
          <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-[#30308A] hover:text-white text-slate-700 text-xs sm:text-sm font-bold transition-all cursor-pointer group"
              title={`${boardLabel} 게시글 목록으로 돌아가기`}
            >
              <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-0.5" />
              <span>{boardLabel} 목록으로</span>
            </button>

            {/* Breadcrumbs */}
            <nav aria-label="브레드크럼" className="hidden sm:flex items-center gap-1.5 text-xs text-slate-400">
              <a
                href="/"
                onClick={(e) => {
                  e.preventDefault();
                  openBoardRoute('/');
                }}
                className="hover:text-slate-600 cursor-pointer"
              >
                홈
              </a>
              <span>/</span>
              <a
                href={boardPath}
                onClick={(e) => {
                  e.preventDefault();
                  onBack();
                }}
                className="hover:text-slate-600 cursor-pointer"
              >
                {boardLabel}
              </a>
              <span>/</span>
              <span className="font-semibold text-slate-700">{activePost.category}</span>
            </nav>
          </div>

          <div className="flex items-center gap-2">
            {/* Share / Copy URL Button */}
            <button
              type="button"
              onClick={handleCopyUrl}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-xs ${
                copied
                  ? 'bg-emerald-50 text-emerald-600'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
              }`}
              title="게시글 고유 주소(URL) 복사"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span>URL 복사됨</span>
                </>
              ) : (
                <>
                  <Share2 className="w-3.5 h-3.5 text-slate-500" />
                  <span>공유</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Main Article Document */}
        <article className="bg-white rounded-none sm:rounded-3xl shadow-none sm:shadow-sm overflow-hidden overflow-x-clip max-w-full">
          
          {/* Article Header */}
          <div className="px-4 py-5 sm:p-10 bg-white sm:bg-gradient-to-b sm:from-slate-50/50 sm:to-white space-y-3 sm:space-y-4">
            <div className="flex items-center gap-2 flex-wrap">
              <span
                className={`px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-full text-[11px] sm:text-xs font-bold shadow-2xs ${
                  categoryColorMap[activePost.category] || 'bg-slate-100 text-slate-700'
                }`}
              >
                {activePost.category}
              </span>
              {activePost.isPinned && (
                <span className="inline-flex items-center gap-1 text-[11px] sm:text-xs font-bold text-red-600 bg-red-50 px-2.5 py-0.5 sm:py-1 rounded-full">
                  <Pin className="w-3 h-3 fill-red-500" />
                  중요 공지
                </span>
              )}
            </div>

            {/* Article Headline: Semantic Single H1 for the Dedicated Post Article Page */}
            <h1 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-slate-900 leading-snug tracking-tight">
              {cleanTitle}
            </h1>

            {/* Article Meta Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 text-xs text-slate-500 border-t border-slate-100">
              <div className="flex items-center gap-4 flex-wrap">
                <div className="flex items-center gap-1.5 font-medium text-slate-700">
                  <div className="w-6 h-6 rounded-full bg-[#30308A]/10 text-[#30308A] flex items-center justify-center font-bold text-[11px]">
                    오
                  </div>
                  <span>{displayAuthor}</span>
                </div>

                <div className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  <span>{activePost.date}</span>
                </div>

                <div className="flex items-center gap-1">
                  <Eye className="w-3.5 h-3.5 text-slate-400" />
                  <span>조회 {activePost.viewCount?.toLocaleString() || 0}</span>
                </div>
              </div>

              {/* Direct Canonical URL Badge */}
              <button
                type="button"
                onClick={handleCopyUrl}
                className="hidden sm:inline-flex items-center gap-1.5 text-[11px] text-[#30308A] bg-[#30308A]/5 hover:bg-[#30308A]/10 px-2.5 py-1 rounded-lg cursor-pointer transition-colors"
                title="클릭하여 고유 URL 복사"
              >
                <LinkIcon className="w-3 h-3 text-[#30308A]" />
                <span className="font-mono truncate max-w-[240px]">{postPath}</span>
                <Copy className="w-2.5 h-2.5 text-slate-400" />
              </button>
            </div>
          </div>

          {/* Article Body Container */}
          <div className="px-4 py-6 sm:p-10 space-y-6 sm:space-y-8">

            {/* Optional Summary Intro Callout */}
            {cleanSummary && (
              <div className="p-4 sm:p-6 rounded-2xl bg-gradient-to-r from-indigo-50/70 via-blue-50/40 to-slate-50 shadow-2xs text-slate-700 text-sm sm:text-base leading-relaxed font-medium">
                {cleanSummary}
              </div>
            )}

            {/* Top Photo Gallery (Shown when photos are not placed inline in body) */}
            {showTopGallery && (
              <div className="space-y-4 sm:space-y-6 w-full max-w-full lg:max-w-[760px] mx-auto">
                {displayImages.map((imgSrc, idx) => (
                  <div
                    key={idx}
                    className="oasis-post-gallery-wrap w-full flex items-center justify-center mx-auto"
                  >
                    <img
                      src={imgSrc}
                      alt={buildSemanticImageAlt({
                        title: cleanTitle,
                        category: activePost.category,
                        resortHint: primaryResortHint,
                        summary: cleanSummary,
                        index: idx,
                      })}
                      onLoad={(e) => {
                        const target = e.currentTarget;
                        if (target.naturalHeight > target.naturalWidth) {
                          target.classList.add('is-portrait');
                          if (target.parentElement) target.parentElement.classList.add('is-portrait');
                        }
                      }}
                      className="oasis-post-gallery-img h-auto w-full lg:w-auto max-w-full lg:max-w-[760px] object-contain mx-auto rounded-xl sm:rounded-2xl block"
                      style={{ backgroundColor: 'transparent' }}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      decoding="async"
                      onError={(e) => {
                        const target = e.currentTarget;
                        const fallback = initialPosts.find((p) => p.id === activePost.id);
                        if (fallback?.images?.[idx] && target.src !== fallback.images[idx]) {
                          target.src = fallback.images[idx];
                        } else if (fallback?.thumbnail && target.src !== fallback.thumbnail) {
                          target.src = fallback.thumbnail;
                        }
                      }}
                    />
                  </div>
                ))}
              </div>
            )}

            {/* Body Content with Full HTML, Tables, Inline Photos & Google Maps Support */}
            <div
              className="text-slate-800 text-sm sm:text-base leading-relaxed font-sans"
              onClick={handleArticleBodyClick}
            >
              <FormattedPostContent
                content={safeContent}
                images={displayImages}
                defaultMap={activePost.mapLocation}
                postTitle={cleanTitle}
                postCategory={activePost.category}
                resortHint={primaryResortHint}
              />
            </div>

            {/* Dedicated Google Map Section if not placed inline in text */}
            {activePost.mapLocation && activePost.mapLocation.query && !hasInlineMap && (
              <div className="pt-6 border-t border-slate-100 space-y-3">
                <span className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-[#30308A]" />
                  공식 장소 및 찾아오시는 길
                </span>
                <GoogleMapEmbed
                  query={activePost.mapLocation.query}
                  title={activePost.mapLocation.title}
                  address={activePost.mapLocation.address}
                  embedUrl={activePost.mapLocation.embedUrl}
                />
              </div>
            )}

            {/* Unplaced Attached Photos */}
            {unplacedImages.length > 0 && !showTopGallery && (
              <div className="pt-6 border-t border-slate-100 space-y-4 sm:space-y-6 w-full max-w-full lg:max-w-[760px] mx-auto">
                <span className="text-xs font-bold text-slate-500 flex items-center justify-center gap-1.5">
                  <ImageIcon className="w-3.5 h-3.5 text-[#30308A]" />
                  추가 첨부 사진
                </span>
                <div className="space-y-4 sm:space-y-6 w-full">
                  {unplacedImages.map((imgSrc, idx) => (
                    <div
                      key={idx}
                      className="oasis-post-gallery-wrap w-full flex items-center justify-center mx-auto"
                    >
                      <img
                        src={imgSrc}
                        alt={buildSemanticImageAlt({
                          title: cleanTitle,
                          category: activePost.category,
                          resortHint: primaryResortHint,
                          summary: cleanSummary,
                          index: idx,
                        })}
                        onLoad={(e) => {
                          const target = e.currentTarget;
                          if (target.naturalHeight > target.naturalWidth) {
                            target.classList.add('is-portrait');
                            if (target.parentElement) target.parentElement.classList.add('is-portrait');
                          }
                        }}
                        className="oasis-post-gallery-img h-auto w-full lg:w-auto max-w-full lg:max-w-[760px] object-contain mx-auto rounded-xl sm:rounded-2xl block"
                        style={{ backgroundColor: 'transparent' }}
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        decoding="async"
                        onError={(e) => {
                          const target = e.currentTarget;
                          const fallback = initialPosts.find((p) => p.id === activePost.id);
                          if (fallback?.images && fallback.images[idx] && target.src !== fallback.images[idx]) {
                            target.src = fallback.images[idx];
                          }
                        }}
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Post Tags */}
            {safeTags.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 pt-6 border-t border-slate-100">
                <Tag className="w-4 h-4 text-slate-400 mr-1" />
                {safeTags.map((tag, idx) => (
                  <span
                    key={idx}
                    className="px-3 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-medium hover:bg-slate-200 transition-colors"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}

            {/* Extracted Guide FAQ Section (Auto-indexed with FAQPage JSON-LD) */}
            {extractedFaqs.length > 0 && (
              <section className="pt-6 border-t border-slate-100 space-y-3">
                <h2 className="text-base sm:text-lg font-extrabold text-slate-900 flex items-center gap-2">
                  <HelpCircle className="w-4 h-4 text-[#30308A]" />
                  <span>자주 묻는 질문 (FAQ)</span>
                </h2>
                <div className="space-y-2.5">
                  {extractedFaqs.map((faq, idx) => (
                    <div key={idx} className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1.5">
                      <h3 className="text-xs sm:text-sm font-bold text-slate-900">Q. {faq.question}</h3>
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{faq.answer}</p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* SEO Internal Linking Hub: 관련 제휴 리조트 & 연관 가이드 키워드 링크 */}
            <div className="pt-6 sm:pt-8 border-t border-slate-100 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                <div>
                  <span className="text-[11px] font-bold tracking-wider uppercase text-[#30308A] block">
                    RELATED RESORTS &amp; VIP HUBS
                  </span>
                  <h2 className="text-sm sm:text-base font-extrabold text-slate-900 flex items-center gap-2">
                    <Crown className="w-4 h-4 text-[#E5B54F]" />
                    <span>관련 제휴 리조트 &amp; 연관 VIP 안내 바로가기</span>
                  </h2>
                </div>
                <span className="text-xs text-slate-400">필리핀 현지 직영 공식 제휴 가이드</span>
              </div>

              {/* Explicit Keyword Anchor Links to Related Partner Resort Pages (/resorts/...) */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2.5">
                <p className="text-xs font-bold text-slate-700">
                  관련 필리핀 제휴 카지노 리조트 바로가기
                </p>
                <div className="flex flex-wrap gap-2">
                  {relatedResorts.map((resMeta) => (
                    <a
                      key={resMeta.slug}
                      href={`/resorts/${resMeta.slug}/`}
                      onClick={(e) => {
                        e.preventDefault();
                        openResortRoute(resMeta.slug);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-[#30308A] text-slate-800 hover:text-white border border-slate-200 hover:border-[#30308A] text-xs font-bold transition-colors no-underline"
                    >
                      <Building2 className="w-3.5 h-3.5 text-[#E5B54F]" />
                      <span>{resMeta.name} VIP 가이드</span>
                    </a>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4">
                {/* Hub Card 1: Top Partner Resort */}
                <a
                  href={`/resorts/${relatedResorts[0]?.slug || 'okada-manila'}/`}
                  onClick={(e) => {
                    e.preventDefault();
                    openResortRoute(relatedResorts[0]?.slug || 'okada-manila');
                  }}
                  className="group p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-slate-50 to-indigo-50/40 hover:from-indigo-50/60 hover:to-indigo-100/50 border border-slate-200/80 hover:border-[#30308A]/40 transition-all shadow-2xs hover:shadow-xs flex flex-col justify-between text-inherit no-underline"
                  title={`${relatedResorts[0]?.name || '오카다 마닐라'} VIP 상세 안내`}
                >
                  <div className="space-y-2">
                    <div className="w-9 h-9 rounded-xl bg-[#30308A]/10 text-[#30308A] flex items-center justify-center font-bold">
                      <Building2 className="w-5 h-5 text-[#30308A]" />
                    </div>
                    <div>
                      <h3 className="text-xs sm:text-sm font-bold text-slate-900 group-hover:text-[#30308A] transition-colors flex items-center gap-1">
                        {relatedResorts[0]?.name || '오카다 마닐라'} 공식 가이드
                        <ArrowRight className="w-3.5 h-3.5 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all text-[#30308A]" />
                      </h3>
                      <p className="text-[11px] sm:text-xs text-slate-500 line-clamp-2 mt-1 leading-snug">
                        5성급 스위트룸 프리룸 지원 조건, VIP 정켓 살롱 및 위치 정보
                      </p>
                    </div>
                  </div>
                  <span className="text-[11px] font-bold text-[#30308A] mt-3 inline-flex items-center gap-1">
                    리조트 상세 보기 →
                  </span>
                </a>

                {/* Hub Card 2: Promotion & Vouchers */}
                <a
                  href="/promotions/"
                  onClick={(e) => {
                    e.preventDefault();
                    openBoardRoute('/promotions/');
                  }}
                  className="group p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-slate-50 to-amber-50/40 hover:from-amber-50/70 hover:to-amber-100/50 border border-slate-200/80 hover:border-amber-400/40 transition-all shadow-2xs hover:shadow-xs flex flex-col justify-between text-inherit no-underline"
                  title="5성급 호텔 무료 숙박권 & 롤링 1.5% 프로모션 바로가기"
                >
                  <div className="space-y-2">
                    <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center font-bold">
                      <Gift className="w-5 h-5 text-amber-700" />
                    </div>
                    <div>
                      <h3 className="text-xs sm:text-sm font-bold text-slate-900 group-hover:text-amber-800 transition-colors flex items-center gap-1">
                        VIP 프로모션 &amp; 바우처
                        <ArrowRight className="w-3.5 h-3.5 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all text-amber-700" />
                      </h3>
                      <p className="text-[11px] sm:text-xs text-slate-500 line-clamp-2 mt-1 leading-snug">
                        특급 호텔 스위트룸 무료 숙박권, 항공권 지원 및 롤링 1.5% 혜택
                      </p>
                    </div>
                  </div>
                  <span className="text-[11px] font-bold text-amber-700 mt-3 inline-flex items-center gap-1">
                    프로모션 혜택 받기 →
                  </span>
                </a>

                {/* Hub Card 3: VIP Concierge Process */}
                <a
                  href="/concierge/"
                  onClick={(e) => {
                    e.preventDefault();
                    openBoardRoute('/concierge/');
                  }}
                  className="group p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-slate-50 to-purple-50/40 hover:from-purple-50/70 hover:to-purple-100/50 border border-slate-200/80 hover:border-purple-400/40 transition-all shadow-2xs hover:shadow-xs flex flex-col justify-between text-inherit no-underline"
                  title="VIP 전담 컨시어지 & 패스트트랙 이용절차 바로가기"
                >
                  <div className="space-y-2">
                    <div className="w-9 h-9 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center font-bold">
                      <Compass className="w-5 h-5 text-purple-700" />
                    </div>
                    <div>
                      <h3 className="text-xs sm:text-sm font-bold text-slate-900 group-hover:text-purple-800 transition-colors flex items-center gap-1">
                        VIP 컨시어지 이용절차
                        <ArrowRight className="w-3.5 h-3.5 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all text-purple-700" />
                      </h3>
                      <p className="text-[11px] sm:text-xs text-slate-500 line-clamp-2 mt-1 leading-snug">
                        공항 입출국 패스트트랙, 전용 리무진 픽업 및 마닐라·클락 맞춤 여정
                      </p>
                    </div>
                  </div>
                  <span className="text-[11px] font-bold text-purple-700 mt-3 inline-flex items-center gap-1">
                    이용절차 · FAQ 보기 →
                  </span>
                </a>
              </div>
            </div>

            {/* 24-Hour VIP Private Consultation Callout */}
            <div className="p-6 sm:p-7 rounded-3xl bg-gradient-to-br from-[#1E1E4F] to-[#0F0F29] text-white space-y-3.5 shadow-md">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#E5B54F]" />
                <h4 className="text-sm sm:text-base font-bold text-[#E5B54F]">
                  오아시스 24시간 VIP 1:1 전담 문의
                </h4>
              </div>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                본 게시글과 관련된 특급 호텔 스위트룸 예약, 롤링 1.5% 혜택 및 공항 리무진 의전 상담은 아래 공식 메신저로 24시간 언제든 편하게 문의해 주시기 바랍니다.
              </p>
              <div className="grid grid-cols-2 gap-2 sm:gap-3 pt-1 w-full">
                <a
                  href={siteConfig.kakaoUrl}
                  target="_blank"
                  rel="noreferrer"
                  id="page-post-kakao-btn"
                  className="w-full py-2.5 sm:py-3 px-2 sm:px-4 bg-[#FEE500] hover:bg-[#fae100] text-slate-950 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 sm:gap-2 border border-amber-300 transition-all hover:scale-[1.02] active:scale-95 shadow-sm whitespace-nowrap text-center"
                >
                  <MessageCircle className="w-4 h-4 fill-slate-900 shrink-0" />
                  <span className="truncate">카카오톡 상담</span>
                </a>
                <a
                  href={siteConfig.telegramUrl}
                  target="_blank"
                  rel="noreferrer"
                  id="page-post-telegram-btn"
                  className="w-full py-2.5 sm:py-3 px-2 sm:px-4 bg-[#0274b3] hover:bg-[#026aa2] text-white rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 sm:gap-2 border border-sky-400/40 transition-all hover:scale-[1.02] active:scale-95 shadow-sm whitespace-nowrap text-center"
                >
                  <Send className="w-4 h-4 text-white shrink-0" />
                  <span className="truncate">텔레그램 상담</span>
                </a>
              </div>
            </div>

          </div>

          {/* Article Footer & Previous / Next Navigation */}
          <div className="bg-slate-50/90 border-t border-slate-200/80 p-6 sm:p-8 space-y-6">
            
            {/* Prev / Next Post Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              {prevPost ? (
                <a
                  href={getPostPath(prevPost)}
                  onClick={(e) => {
                    e.preventDefault();
                    openPostRoute(prevPost);
                  }}
                  className="p-4 rounded-2xl bg-slate-50 hover:bg-slate-100 shadow-2xs hover:shadow-xs cursor-pointer transition-all flex items-center gap-3 group text-inherit no-underline"
                  title={`${prevPost.title} 이전 게시글 보기`}
                >
                  <ChevronLeft className="w-5 h-5 text-slate-400 group-hover:text-[#30308A] shrink-0 transition-transform group-hover:-translate-x-1" />
                  <div className="min-w-0">
                    <span className="text-[11px] font-bold text-slate-400 block mb-0.5">이전 게시글</span>
                    <p className="text-xs sm:text-sm font-bold text-slate-800 truncate group-hover:text-[#30308A] transition-colors">
                      {prevPost.title}
                    </p>
                  </div>
                </a>
              ) : (
                <div className="p-4 rounded-2xl bg-slate-50 text-slate-400 text-xs flex items-center gap-2">
                  <ChevronLeft className="w-4 h-4 opacity-40" />
                  <span>이전 게시글이 없습니다</span>
                </div>
              )}

              {nextPost ? (
                <a
                  href={getPostPath(nextPost)}
                  onClick={(e) => {
                    e.preventDefault();
                    openPostRoute(nextPost);
                  }}
                  className="p-4 rounded-2xl bg-slate-50 hover:bg-slate-100 shadow-2xs hover:shadow-xs cursor-pointer transition-all flex items-center justify-between gap-3 text-right group text-inherit no-underline"
                  title={`${nextPost.title} 다음 게시글 보기`}
                >
                  <div className="min-w-0 flex-1">
                    <span className="text-[11px] font-bold text-slate-400 block mb-0.5">다음 게시글</span>
                    <p className="text-xs sm:text-sm font-bold text-slate-800 truncate group-hover:text-[#30308A] transition-colors">
                      {nextPost.title}
                    </p>
                  </div>
                  <ChevronRight className="w-5 h-5 text-slate-400 group-hover:text-[#30308A] shrink-0 transition-transform group-hover:translate-x-1" />
                </a>
              ) : (
                <div className="p-4 rounded-2xl bg-slate-50 text-slate-400 text-xs flex items-center justify-end gap-2 text-right">
                  <span>다음 게시글이 없습니다</span>
                  <ChevronRight className="w-4 h-4 opacity-40" />
                </div>
              )}
            </div>

            {/* Related Posts Internal Linking Section (SEO 내부 링크 구조 강화) */}
            {posts && (
              (() => {
                const relatedPosts = posts
                  .filter((p) => String(p.id) !== String(activePost.id) && !(p as any).isDeleted)
                  .filter((p) => (p.category === activePost.category || p.category !== '프로모션') && p.category !== '공지사항')
                  .slice(0, 3);
                if (relatedPosts.length === 0) return null;
                return (
                  <div className="pt-6 space-y-3">
                    <div className="flex items-center justify-between">
                      <h2 className="text-xs sm:text-sm font-extrabold text-slate-800 flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-[#E5B54F]" />
                        <span>함께 읽으면 좋은 연관 VIP 매거진</span>
                      </h2>
                      <span className="text-[11px] text-slate-400">{displayAuthor}</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {relatedPosts.map((rel) => (
                        <a
                          key={rel.id}
                          href={getPostPath(rel)}
                          onClick={(e) => {
                            e.preventDefault();
                            openPostRoute(rel);
                          }}
                          className="p-3.5 rounded-2xl bg-white hover:bg-slate-100 border border-slate-200/70 shadow-2xs hover:shadow-xs transition-all flex flex-col justify-between group cursor-pointer text-inherit no-underline"
                          title={`${rel.title} 읽어보기`}
                        >
                          <div className="space-y-1.5">
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 inline-block">
                              {rel.category}
                            </span>
                            <h3 className="text-xs font-bold text-slate-900 group-hover:text-[#30308A] line-clamp-2 leading-snug transition-colors">
                              {rel.title}
                            </h3>
                          </div>
                          <div className="flex items-center justify-between text-[11px] text-slate-400 mt-2.5 pt-2 border-t border-slate-100">
                            <span>{rel.date}</span>
                            <span className="group-hover:translate-x-0.5 transition-transform text-[#30308A] font-bold text-[10px]">
                              {rel.category} 가이드 읽기 →
                            </span>
                          </div>
                        </a>
                      ))}
                    </div>
                  </div>
                );
              })()
            )}

            {/* Bottom Actions Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-200">
              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={onBack}
                  className="px-5 py-2.5 rounded-xl bg-[#30308A] hover:bg-[#25256e] text-white text-xs sm:text-sm font-bold flex items-center gap-2 shadow-xs transition-all cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>{boardLabel} 목록으로 돌아가기</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })}
                className="px-4 py-2.5 rounded-xl bg-white hover:bg-slate-100 text-slate-700 text-xs sm:text-sm font-bold border border-slate-200 flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <ArrowUp className="w-3.5 h-3.5 text-slate-500" />
                <span>맨 위로</span>
              </button>
            </div>

          </div>

        </article>

      </div>
    </div>
  );
};
