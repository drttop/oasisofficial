import React from 'react';
import { useSite } from '../../context/SiteContext';
import { PostItem } from '../../types';
import { getPostPath, getPostSlug } from '../../utils/slug';
import { navigateToPath } from '../../utils/navigation';
import { clearBoardState, clearPostOriginBoard, setPostOriginBoard } from '../../utils/boardState';

export const HomeCommunityArchive: React.FC = () => {
  const {
    posts,
    setSelectedPost,
    incrementPostView,
    setActiveInfoModal,
    setActiveRoute,
  } = useSite();

  // Deduplicate and filter active posts
  const seenIds = new Set<string>();
  const allActivePosts = posts.filter((post) => {
    if (!post.id || (post as any).isDeleted) return false;
    if (post.category === '공지사항' || String(post.id).startsWith('notice-')) return false;
    if (seenIds.has(post.id)) return false;
    seenIds.add(post.id);
    return true;
  });

  const handleOpenPost = (e: React.MouseEvent<HTMLAnchorElement>, post: PostItem) => {
    e.preventDefault();
    const slug = getPostSlug(post);
    incrementPostView(post.id);
    const isPromo = post.category === '프로모션';
    setPostOriginBoard(isPromo ? 'promotion' : 'community');
    if (typeof window !== 'undefined') {
      try {
        sessionStorage.setItem('oasis_current_board', isPromo ? 'promotion' : 'community');
        sessionStorage.setItem('oasis_last_post_category', post.category);
      } catch {}
    }
    setActiveInfoModal(null);
    setActiveRoute({ type: 'magazine', slug });
    setSelectedPost(post);
    navigateToPath(getPostPath(post), { scrollTop: true });
  };

  if (allActivePosts.length === 0) return null;

  return (
    <section
      id="community-archive"
      aria-label="오아시스 매거진 및 가이드 아카이브"
      className="py-4 sm:py-5 bg-slate-950 text-slate-400 border-t border-slate-800/70 scroll-mt-20"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-2">
        <div className="flex items-center justify-between gap-3 text-[11px] text-slate-400">
          <h2 className="font-semibold text-slate-300 tracking-tight">
            오아시스 VIP 가이드 아카이브 ({allActivePosts.length})
          </h2>
          <a
            href="/community/"
            onClick={(e) => {
              e.preventDefault();
              clearBoardState('community');
              clearPostOriginBoard();
              setSelectedPost(null);
              setActiveInfoModal('community');
              setActiveRoute({ type: 'community' });
              navigateToPath('/community/', { scrollTop: true });
            }}
            className="text-slate-400 hover:text-slate-200 transition-colors shrink-0"
          >
            커뮤니티 전체보기 →
          </a>
        </div>

        <ul className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] leading-relaxed">
          {allActivePosts.map((post, idx) => (
            <li key={`archive-${post.id}`} className="inline-flex items-center gap-3">
              <a
                href={getPostPath(post)}
                onClick={(e) => handleOpenPost(e, post)}
                className="text-slate-400 hover:text-[#E5B54F] transition-colors no-underline"
                title={post.title}
              >
                {post.title}
              </a>
              {idx < allActivePosts.length - 1 && (
                <span className="text-slate-700 select-none" aria-hidden="true">
                  ·
                </span>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};
