import React from 'react';
import { useSite } from '../../context/SiteContext';
import { X, MapPin, Sparkles, Check, Building2, Crown, MessageCircle, Send, Star, FileText, ChevronRight } from 'lucide-react';
import { getOptimizedImageUrl } from '../../utils/imageOptimizer';
import { initialCasinos } from '../../data/initialData';
import { getPostPath, getPostSlug, CASINO_ID_TO_RESORT_SLUG, getResortPath } from '../../utils/slug';
import { navigateToPath } from '../../utils/navigation';
import { ResortSlug } from '../../types';

export const CasinoDetailModal: React.FC = () => {
  const { selectedCasino, setSelectedCasino, siteConfig, posts, setSelectedPost, incrementPostView, setActiveRoute, setActiveInfoModal } = useSite();

  const relatedCasinoPosts = React.useMemo(() => {
    if (!selectedCasino || !posts) return [];
    const casinoName = selectedCasino.name.replace(/\s+/g, '').toLowerCase();
    const engName = (selectedCasino.englishName || '').toLowerCase();
    
    return posts
      .filter((p) => !(p as any).isDeleted)
      .filter((p) => {
        const titleLower = p.title.toLowerCase();
        const summaryLower = (p.summary || '').toLowerCase();
        const contentLower = (p.content || '').toLowerCase();
        const tags = (p.tags || []).join(' ').toLowerCase();
        const text = `${titleLower} ${summaryLower} ${contentLower} ${tags}`;
        
        if (text.includes(casinoName) || (engName && text.includes(engName))) return true;
        if (selectedCasino.name.includes('오카다') && (text.includes('오카다') || text.includes('okada'))) return true;
        if (selectedCasino.name.includes('솔레어') && (text.includes('솔레어') || text.includes('solaire'))) return true;
        if (selectedCasino.name.includes('드림') && (text.includes('드림') || text.includes('cod'))) return true;
        if (selectedCasino.name.includes('뉴포트') && (text.includes('뉴포트') || text.includes('리조트월드'))) return true;
        if (selectedCasino.name.includes('한') && (text.includes('한 카지노') || text.includes('클락 한') || text.includes('hann'))) return true;
        if (selectedCasino.name.includes('디하이츠') && (text.includes('디하이츠') || text.includes('d\'heights'))) return true;
        return false;
      })
      .slice(0, 3);
  }, [selectedCasino, posts]);

  if (!selectedCasino) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] flex flex-col overflow-hidden border border-slate-200 animate-in zoom-in-95 duration-200">
        
        {/* Top Image Banner */}
        <div className="relative h-64 sm:h-72 w-full bg-slate-900 overflow-hidden">
          <img
            src={getOptimizedImageUrl(selectedCasino.image, 1000, 80)}
            alt={`${selectedCasino.name} (${selectedCasino.regionLabel}) 5성급 복합 카지노 리조트`}
            className="w-full h-full object-cover opacity-90"
            referrerPolicy="no-referrer"
            loading="lazy"
            decoding="async"
            onError={(e) => {
              const target = e.currentTarget;
              const fallback = initialCasinos.find((c) => c.id === selectedCasino.id);
              if (fallback && fallback.image && target.src !== fallback.image) {
                target.src = fallback.image;
              }
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />
          
          <button
            onClick={() => setSelectedCasino(null)}
            className="absolute top-4 right-4 p-2 bg-slate-950/60 hover:bg-slate-900 text-white rounded-full transition-colors z-10"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="absolute bottom-4 left-6 right-6 text-white space-y-1">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-md bg-[#30308A] text-white text-xs font-bold uppercase tracking-wider">
                {selectedCasino.regionLabel}
              </span>
              <span className="px-2 py-0.5 rounded-md bg-[#E5B54F] text-slate-950 text-xs font-bold flex items-center gap-1">
                <Crown className="w-3 h-3" />
                {selectedCasino.hotelRating}
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              {selectedCasino.name}
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 font-montserrat">
              {selectedCasino.englishName}
            </p>
          </div>
        </div>

        {/* Modal Scroll Content */}
        <div className="p-6 sm:p-8 overflow-y-auto flex-1 space-y-6">
          {/* Description */}
          <div>
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1.5 font-montserrat">
              OVERVIEW
            </h4>
            <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
              {selectedCasino.description}
            </p>
          </div>

          {/* Key Specs Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
              <span className="text-xs text-slate-500 font-semibold flex items-center gap-1">
                <Building2 className="w-4 h-4 text-[#30308A]" />
                테이블 구성
              </span>
              <p className="text-sm font-bold text-slate-900">{selectedCasino.tableGames}</p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
              <span className="text-xs text-slate-500 font-semibold flex items-center gap-1">
                <Crown className="w-4 h-4 text-[#E5B54F]" />
                VIP 정켓 & 하이리밋 살롱
              </span>
              <p className="text-sm font-bold text-slate-900">{selectedCasino.vipRooms}</p>
            </div>
          </div>

          {/* Oasis Exclusive VIP Highlights */}
          <div className="p-4 rounded-xl bg-amber-50/80 border border-amber-200">
            <div className="flex items-center gap-2 text-amber-900 font-bold text-sm mb-1">
              <Sparkles className="w-4 h-4 text-amber-600" />
              <span>오아시스 공식 에이전트 단독 혜택</span>
            </div>
            <p className="text-xs sm:text-sm text-amber-950 font-medium">
              {selectedCasino.highlights}
            </p>
          </div>

          {/* Facilities / Features list */}
          <div>
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3 font-montserrat">
              KEY FEATURES & AMENITIES
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {selectedCasino.features.map((feat, idx) => (
                <div key={idx} className="flex items-start gap-2 text-xs sm:text-sm text-slate-700">
                  <div className="w-4 h-4 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="w-3 h-3" />
                  </div>
                  <span>{feat}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Related Articles & Community Reviews (SEO 양방향 내부 링크) */}
          {relatedCasinoPosts.length > 0 && (
            <div className="pt-2 border-t border-slate-100 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-[#30308A]" />
                  <span>{selectedCasino.name} 관련 오아시스 매거진 & 후기</span>
                </h4>
                <span className="text-[11px] text-slate-400">공식 VIP 리포트</span>
              </div>
              <div className="grid grid-cols-1 gap-2.5">
                {relatedCasinoPosts.map((rel) => (
                  <a
                    key={rel.id}
                    href={getPostPath(rel)}
                    onClick={(e) => {
                      e.preventDefault();
                      const slug = getPostSlug(rel);
                      setSelectedCasino(null);
                      setActiveInfoModal(null);
                      setActiveRoute({ type: 'magazine', slug });
                      setSelectedPost(rel);
                      incrementPostView(rel.id);
                      navigateToPath(getPostPath(rel), { scrollTop: true });
                    }}
                    className="p-3 rounded-xl bg-slate-50 hover:bg-indigo-50/50 border border-slate-200/80 hover:border-[#30308A]/40 transition-all flex items-center justify-between gap-3 group text-inherit no-underline cursor-pointer"
                    title={`${rel.title} 읽어보기`}
                  >
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-200/70 text-slate-700">
                          {rel.category}
                        </span>
                        <span className="text-[11px] text-slate-400">{rel.date}</span>
                      </div>
                      <h5 className="text-xs font-bold text-slate-800 group-hover:text-[#30308A] truncate transition-colors">
                        {rel.title}
                      </h5>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-[#30308A] group-hover:translate-x-0.5 transition-all shrink-0" />
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* Direct CTA Box */}
          <div className="p-5 rounded-2xl bg-slate-900 text-white flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <h4 className="text-sm font-bold text-white">
                {selectedCasino.name} VIP 예약 및 스위트룸 상담
              </h4>
              <p className="text-xs text-slate-400 mt-0.5">
                오아시스 전담 매니저가 호텔 바우처 및 공항 의전을 원스톱 지원합니다.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2 w-full sm:w-auto">
              <a
                href={siteConfig.kakaoUrl}
                target="_blank"
                rel="noreferrer"
                id="modal-casino-kakao-btn"
                className="w-full sm:w-auto px-3 sm:px-4 py-2.5 rounded-lg text-slate-950 font-bold text-xs bg-[#FEE500] hover:bg-[#fae100] transition-all flex items-center justify-center gap-1.5 border border-amber-300 whitespace-nowrap text-center"
              >
                <MessageCircle className="w-3.5 h-3.5 fill-slate-900 shrink-0" />
                <span className="truncate">카카오톡 상담</span>
              </a>
              <a
                href={siteConfig.telegramUrl}
                target="_blank"
                rel="noreferrer"
                id="modal-casino-telegram-btn"
                className="w-full sm:w-auto px-3 sm:px-4 py-2.5 rounded-lg text-white font-bold text-xs bg-[#0274b3] hover:bg-[#026aa2] transition-all flex items-center justify-center gap-1.5 border border-sky-400/40 whitespace-nowrap text-center"
              >
                <Send className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">텔레그램 상담</span>
              </a>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-3">
          {(CASINO_ID_TO_RESORT_SLUG as Record<string, ResortSlug | undefined>)[selectedCasino.id] ? (
            <a
              href={getResortPath(selectedCasino.id)}
              onClick={(e) => {
                e.preventDefault();
                const resortSlug = (CASINO_ID_TO_RESORT_SLUG as Record<string, ResortSlug>)[selectedCasino.id];
                setSelectedCasino(null);
                setActiveInfoModal(null);
                setActiveRoute({ type: 'resort', slug: resortSlug });
                navigateToPath(getResortPath(selectedCasino.id), { scrollTop: true });
              }}
              className="text-xs font-bold text-[#30308A] hover:underline no-underline"
            >
              전용 상세 가이드 페이지로 이동 →
            </a>
          ) : (
            <span />
          )}
          <button
            type="button"
            onClick={() => setSelectedCasino(null)}
            className="px-5 py-2 rounded-lg bg-slate-800 text-white text-xs font-bold hover:bg-slate-900 cursor-pointer"
          >
            닫기
          </button>
        </div>

      </div>
    </div>
  );
};
