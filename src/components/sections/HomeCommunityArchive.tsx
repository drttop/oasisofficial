import React from 'react';
import { useSite } from '../../context/SiteContext';
import { PostItem } from '../../types';
import { FileText, ChevronRight, Sparkles, BookOpen, Calendar, ArrowUpRight } from 'lucide-react';
import { getPostUrl } from '../../utils/seo';
import { stripFormattingTags } from '../../utils/postContent';
import { getResponsiveImageProps } from '../../utils/imageOptimizer';
import { initialPosts } from '../../data/initialData';

export const HomeCommunityArchive: React.FC = () => {
  const { posts, setSelectedPost, incrementPostView, setActiveInfoModal } = useSite();

  // Deduplicate and filter active posts
  const seenIds = new Set<string>();
  const allActivePosts = posts.filter((post) => {
    if (!post.id || (post as any).isDeleted) return false;
    if (post.category === '공지사항' || String(post.id).startsWith('notice-')) return false;
    if (seenIds.has(post.id)) return false;
    seenIds.add(post.id);
    return true;
  });

  const communityPosts = allActivePosts.filter((p) => p.category !== '프로모션');
  const featuredPosts = communityPosts.slice(0, 6);

  const handleOpenPost = (e: React.MouseEvent<HTMLAnchorElement>, post: PostItem) => {
    e.preventDefault();
    incrementPostView(post.id);
    if (typeof window !== 'undefined') {
      try {
        const isPromo = post.category === '프로모션';
        sessionStorage.setItem('oasis_current_board', isPromo ? 'promotion' : 'community');
        sessionStorage.setItem('oasis_last_post_category', post.category);
        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      } catch {}
    }
    setSelectedPost(post);
  };

  const categoryColorMap: Record<string, string> = {
    매거진: 'bg-purple-100 text-purple-900',
    호텔: 'bg-sky-100 text-sky-900',
    유흥: 'bg-rose-100 text-rose-900',
    맛집: 'bg-amber-100 text-amber-900',
    핫플: 'bg-emerald-100 text-emerald-900',
    프로모션: 'bg-amber-100 text-amber-900',
    VIP매거진: 'bg-purple-100 text-purple-900',
    커뮤니티: 'bg-purple-100 text-purple-900',
  };

  if (allActivePosts.length === 0) return null;

  return (
    <section
      id="community-archive"
      className="py-12 sm:py-20 bg-slate-50 text-slate-900 border-t border-slate-200/80 scroll-mt-20"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 sm:space-y-12">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold tracking-wider text-[#30308A] bg-[#30308A]/10 uppercase font-montserrat">
              <FileText className="w-3.5 h-3.5" />
              <span>OASIS VIP MAGAZINE &amp; COMMUNITY</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight leading-snug">
              오아시스 VIP 매거진 &amp; 최신 리포트
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              필리핀 마닐라 · 클락 카지노 호텔, 미슐랭 다이닝, 현지 라이프스타일 전문 가이드를 바로 확인하세요.
            </p>
          </div>

          <a
            href="#community"
            onClick={(e) => {
              e.preventDefault();
              setActiveInfoModal('community');
              if (typeof window !== 'undefined') {
                window.history.pushState({ section: 'community' }, '', `${window.location.pathname}#community`);
                window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
              }
            }}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#30308A] hover:bg-[#23236b] text-white font-bold text-xs sm:text-sm shadow-sm transition-all shrink-0 no-underline"
          >
            <BookOpen className="w-4 h-4 text-[#E5B54F]" />
            <span>커뮤니티 게시판 전체보기</span>
            <ChevronRight className="w-4 h-4 text-[#E5B54F]" />
          </a>
        </div>

        {/* Featured Latest Community Cards (6 entries) */}
        {featuredPosts.length > 0 && (
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-6">
            {featuredPosts.map((post) => {
              const cardImage =
                post.thumbnail || (post.images && post.images.length > 0 ? post.images[0] : '');

              return (
                <a
                  key={post.id}
                  href={getPostUrl(post.id)}
                  onClick={(e) => handleOpenPost(e, post)}
                  className="bg-white rounded-xl sm:rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-lg hover:border-[#30308A]/30 transition-all duration-300 overflow-hidden flex flex-col group no-underline text-inherit"
                  title={`${post.title} 자세히 보기`}
                >
                  {cardImage ? (
                    <div className="relative aspect-[16/10] sm:aspect-[16/9] w-full overflow-hidden bg-slate-900">
                      <img
                        {...getResponsiveImageProps(
                          cardImage,
                          600,
                          '(max-width: 640px) 50vw, (max-width: 1024px) 50vw, 380px'
                        )}
                        alt={post.title}
                        loading="lazy"
                        decoding="async"
                        width={600}
                        height={338}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        referrerPolicy="no-referrer"
                        onError={(e) => {
                          const target = e.currentTarget;
                          const fallback = initialPosts.find((p) => p.id === post.id);
                          if (fallback && fallback.thumbnail && target.src !== fallback.thumbnail) {
                            target.src = fallback.thumbnail;
                          } else if (!target.src.includes('post_0_thumb.webp')) {
                            target.src = '/images/posts/post_0_thumb.webp';
                          }
                        }}
                      />
                      <span
                        className={`absolute top-1.5 sm:top-2.5 left-1.5 sm:left-2.5 px-1.5 sm:px-2.5 py-0.5 rounded-full text-[9px] min-[400px]:text-[10px] sm:text-[11px] font-bold shadow-xs ${
                          categoryColorMap[post.category] || 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {post.category}
                      </span>
                    </div>
                  ) : null}

                  <div className="p-2.5 min-[400px]:p-3.5 sm:p-5 flex-1 flex flex-col justify-between space-y-1.5 sm:space-y-3">
                    <div className="space-y-1 sm:space-y-1.5">
                      {!cardImage && (
                        <span
                          className={`inline-block px-1.5 sm:px-2.5 py-0.5 rounded-full text-[9px] min-[400px]:text-[10px] sm:text-[11px] font-bold ${
                            categoryColorMap[post.category] || 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {post.category}
                        </span>
                      )}
                      <h3 className="text-xs min-[400px]:text-sm sm:text-base font-bold text-slate-900 group-hover:text-[#30308A] transition-colors leading-snug line-clamp-2">
                        {post.title}
                      </h3>
                      {post.summary || post.content ? (
                        <p className="text-[11px] min-[400px]:text-xs text-slate-600 line-clamp-2 leading-relaxed">
                          {stripFormattingTags(post.summary || post.content)}
                        </p>
                      ) : null}
                    </div>

                    <div className="pt-2 sm:pt-2.5 border-t border-slate-100 flex items-center justify-between text-[10px] sm:text-[11px] text-slate-500 font-medium">
                      <span className="flex items-center gap-1 truncate">
                        <Calendar className="w-3 h-3 text-slate-400 shrink-0" />
                        <span className="truncate">{post.date}</span>
                      </span>
                      <span className="text-[#30308A] font-bold flex items-center gap-0.5 group-hover:translate-x-0.5 transition-transform shrink-0">
                        <span className="hidden min-[380px]:inline">리포트 </span>
                        <span>읽기</span>
                        <ChevronRight className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                      </span>
                    </div>
                  </div>
                </a>
              );
            })}
          </div>
        )}

        {/* Complete Official Magazine & Community Archive Directory (Direct Internal Links for All Posts) */}
        <div className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200/90 p-5 sm:p-8 shadow-2xs space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-100">
            <h3 className="text-base sm:text-lg font-extrabold text-slate-900 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#E5B54F]" />
              <span>전체 VIP 매거진 · 여행 가이드 아카이브</span>
              <span className="text-xs font-bold text-[#30308A] bg-[#30308A]/10 px-2.5 py-0.5 rounded-full">
                총 {allActivePosts.length}건
              </span>
            </h3>
            <span className="text-xs text-slate-500">
              원하시는 가이드를 클릭하면 상세 리포트로 바로 이동합니다.
            </span>
          </div>

          <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-3">
            {allActivePosts.map((post) => (
              <li key={`archive-${post.id}`}>
                <a
                  href={getPostUrl(post.id)}
                  onClick={(e) => handleOpenPost(e, post)}
                  className="flex items-center justify-between gap-2.5 p-3 rounded-xl bg-slate-50 hover:bg-indigo-50/70 border border-slate-100 hover:border-indigo-200 transition-all group no-underline text-inherit"
                  title={`${post.title} 읽어보기`}
                >
                  <div className="flex items-center gap-2 min-w-0 flex-1">
                    <span
                      className={`px-2 py-0.5 rounded-md text-[10px] font-bold shrink-0 ${
                        categoryColorMap[post.category] || 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {post.category}
                    </span>
                    <span className="text-xs font-semibold text-slate-800 group-hover:text-[#30308A] truncate transition-colors">
                      {post.title}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 shrink-0 text-[10px] text-slate-400">
                    <span className="hidden sm:inline">{post.date}</span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#30308A] transition-colors" />
                  </div>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
};
