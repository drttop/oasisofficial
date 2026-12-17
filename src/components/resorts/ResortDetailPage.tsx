import React, { useState, useMemo } from 'react';
import { ResortSlug, PostItem } from '../../types';
import { RESORTS_DATA, RESORT_LIST } from '../../data/resortsData';
import { useSite } from '../../context/SiteContext';
import { SITE_CONFIG } from '../../config/siteConfig';
import { getPostPath } from '../../utils/slug';
import { getResponsiveImageProps } from '../../utils/imageOptimizer';
import { GoogleMapEmbed } from '../community/GoogleMapEmbed';
import {
  ArrowLeft,
  Building2,
  Crown,
  Plane,
  BedDouble,
  Sparkles,
  CheckCircle2,
  Utensils,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  ChevronRight,
  MessageCircle,
  Send,
  FileText,
  MapPin,
} from 'lucide-react';

interface ResortDetailPageProps {
  slug: ResortSlug;
  onNavigateHome: () => void;
  onNavigateResort: (slug: ResortSlug) => void;
  onNavigatePost: (post: PostItem) => void;
  onNavigateRoute: (path: string) => void;
}

export const ResortDetailPage: React.FC<ResortDetailPageProps> = ({
  slug,
  onNavigateHome,
  onNavigateResort,
  onNavigatePost,
  onNavigateRoute,
}) => {
  const { posts, siteConfig } = useSite();
  const resort = RESORTS_DATA[slug];
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const relatedPosts = useMemo(() => {
    if (!resort || !posts) return [];
    return posts
      .filter((p) => p && !(p as any).isDeleted && p.category !== '공지사항')
      .filter((p) => {
        const haystack = `${p.title} ${p.summary} ${(p.tags || []).join(' ')} ${p.content}`.toLowerCase();
        return resort.relatedPostKeywords.some((kw) => haystack.includes(kw.toLowerCase()));
      })
      .slice(0, 4);
  }, [resort, posts]);

  if (!resort) return null;

  const kakaoUrl = siteConfig.kakaoUrl || SITE_CONFIG.contact.kakaoUrl;
  const telegramUrl = siteConfig.telegramUrl || SITE_CONFIG.contact.telegramUrl;

  return (
    <div className="w-full bg-white text-slate-900 min-h-screen pb-16">
      {/* Top Breadcrumb & Navigation */}
      <div className="bg-slate-50 border-b border-slate-200/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <nav aria-label="브레드크럼" className="flex items-center gap-2 text-xs text-slate-500 flex-wrap">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigateHome();
              }}
              className="hover:text-[#30308A] font-medium transition-colors"
            >
              홈
            </a>
            <span>/</span>
            <a
              href="/#casino"
              onClick={(e) => {
                e.preventDefault();
                onNavigateHome();
              }}
              className="hover:text-[#30308A] font-medium transition-colors"
            >
              제휴 리조트
            </a>
            <span>/</span>
            <span className="font-bold text-slate-900">{resort.name}</span>
          </nav>

          <button
            type="button"
            onClick={onNavigateHome}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-[#30308A] text-slate-700 hover:text-[#30308A] text-xs font-bold transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>전체 리조트 보기</span>
          </button>
        </div>
      </div>

      {/* Hero Section (Strictly 1 H1 per page) */}
      <section className="relative bg-slate-950 text-white overflow-hidden">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-[#30308A] text-white text-xs font-bold">
                {resort.regionLabel}
              </span>
              <span className="px-3 py-1 rounded-full bg-[#E5B54F] text-slate-950 text-xs font-bold inline-flex items-center gap-1">
                <Crown className="w-3.5 h-3.5" />
                {resort.hotelRating}
              </span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white leading-snug break-keep">
              {resort.name} VIP 가이드 &amp; 공식 제휴 혜택
            </h1>

            <p className="text-xs sm:text-sm text-[#E5B54F] font-montserrat font-bold tracking-wider uppercase">
              {resort.englishName}
            </p>

            <p className="text-sm sm:text-base text-slate-200 leading-relaxed break-keep">
              {resort.headline}
            </p>

            <div className="flex flex-wrap gap-2.5 pt-2">
              <a
                href={kakaoUrl}
                target="_blank"
                rel="noreferrer"
                className="px-4 py-2.5 rounded-xl bg-[#FEE500] hover:bg-[#fae100] text-slate-950 font-bold text-xs sm:text-sm inline-flex items-center gap-1.5 transition-all"
              >
                <MessageCircle className="w-4 h-4 fill-slate-950" />
                <span>{resort.name} 카카오톡 VIP 상담</span>
              </a>
              <a
                href={telegramUrl}
                target="_blank"
                rel="noreferrer"
                className="px-4 py-2.5 rounded-xl bg-[#0274b3] hover:bg-[#026aa2] text-white font-bold text-xs sm:text-sm inline-flex items-center gap-1.5 transition-all"
              >
                <Send className="w-4 h-4" />
                <span>텔레그램 @oasis46 문의</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative aspect-[16/10] rounded-2xl overflow-hidden border border-white/15 shadow-2xl bg-slate-900">
              <img
                {...getResponsiveImageProps(resort.heroImage, 800, '(max-width: 1024px) 100vw, 480px')}
                alt={resort.heroImageAlt}
                width={800}
                height={500}
                loading="eager"
                fetchPriority="high"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Main Article Body */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-12">
        {/* Core Specs Grid */}
        <section aria-labelledby="resort-specs-heading" className="space-y-4">
          <h2 id="resort-specs-heading" className="text-xl sm:text-2xl font-extrabold text-slate-900">
            {resort.name} 핵심 스펙 &amp; 이용 환경
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#30308A]">
                <Plane className="w-4 h-4" />
                <span>공항 접근성</span>
              </div>
              <p className="text-sm font-bold text-slate-900 leading-snug">{resort.airportDistance}</p>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#30308A]">
                <BedDouble className="w-4 h-4" />
                <span>객실 규모</span>
              </div>
              <p className="text-sm font-bold text-slate-900 leading-snug">{resort.roomScale}</p>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#30308A]">
                <Building2 className="w-4 h-4" />
                <span>테이블 구성</span>
              </div>
              <p className="text-sm font-bold text-slate-900 leading-snug">{resort.tableGames}</p>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#B8860B]">
                <Crown className="w-4 h-4" />
                <span>VIP 살롱</span>
              </div>
              <p className="text-sm font-bold text-slate-900 leading-snug">{resort.vipRooms}</p>
            </div>
          </div>
        </section>

        {/* Overview & Oasis Benefits */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 space-y-4">
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
              {resort.name} 리조트 상세 소개
            </h2>
            <p className="p-4 rounded-2xl bg-indigo-50/70 border border-indigo-100 text-sm sm:text-base text-slate-800 font-medium leading-relaxed">
              {resort.summary}
            </p>
            <div className="space-y-3 text-sm sm:text-base text-slate-700 leading-relaxed">
              {resort.overviewParagraphs.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 space-y-4">
            <div className="p-6 rounded-3xl bg-gradient-to-br from-[#1E1E4F] to-[#0F0F29] text-white space-y-4 shadow-lg">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-[#E5B54F]" />
                <h2 className="text-lg font-extrabold text-[#E5B54F]">
                  오아시스 공식 VIP 전용 혜택
                </h2>
              </div>
              <ul className="space-y-3 text-sm text-slate-100">
                {resort.oasisBenefits.map((benefit, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#E5B54F] shrink-0 mt-1" />
                    <span className="leading-relaxed">{benefit}</span>
                  </li>
                ))}
              </ul>
              <div className="pt-2 border-t border-white/10 text-xs text-slate-300">
                작성 · 검수: {SITE_CONFIG.editorialTeamName} ({SITE_CONFIG.contact.operatingHours})
              </div>
            </div>
          </div>
        </section>

        {/* Key Features & Dining */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
            <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
              <Crown className="w-5 h-5 text-[#30308A]" />
              <span>주요 시설 및 특장점</span>
            </h2>
            <ul className="space-y-2.5 text-sm text-slate-700">
              {resort.features.map((feat, i) => (
                <li key={i} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
            <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
              <Utensils className="w-5 h-5 text-[#30308A]" />
              <span>추천 다이닝 &amp; 부대시설</span>
            </h2>
            <ul className="space-y-2.5 text-sm text-slate-700">
              {resort.diningAndAmenities.map((item, i) => (
                <li key={i} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#30308A] shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Location Map */}
        <section className="space-y-3">
          <h2 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
            <MapPin className="w-5 h-5 text-[#30308A]" />
            <span>{resort.name} 위치 및 주소</span>
          </h2>
          <GoogleMapEmbed query={resort.mapQuery} title={resort.name} address={resort.mapAddress} />
        </section>

        {/* FAQ Section (Matches FAQPage JSON-LD Schema) */}
        <section id="resort-faq" aria-labelledby="resort-faq-heading" className="space-y-4 pt-4 border-t border-slate-200">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#30308A] uppercase tracking-wider">
              <HelpCircle className="w-4 h-4" />
              <span>FREQUENTLY ASKED QUESTIONS</span>
            </div>
            <h2 id="resort-faq-heading" className="text-xl sm:text-2xl font-extrabold text-slate-900">
              {resort.name} 자주 묻는 질문 (FAQ)
            </h2>
          </div>

          <div className="space-y-3">
            {resort.faqs.map((faq, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div
                  key={faq.id}
                  className="rounded-2xl bg-white border border-slate-200 shadow-2xs overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 font-bold text-sm sm:text-base text-slate-900 hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    <span>Q. {faq.question}</span>
                    {isOpen ? (
                      <ChevronUp className="w-5 h-5 text-slate-500 shrink-0" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-slate-500 shrink-0" />
                    )}
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 pt-2 border-t border-slate-100 text-xs sm:text-sm text-slate-600 leading-relaxed bg-slate-50/60">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Related Magazine Articles (SEO Internal Keyword Anchor Links) */}
        {relatedPosts.length > 0 && (
          <section className="space-y-4 pt-6 border-t border-slate-200">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
                <FileText className="w-5 h-5 text-[#30308A]" />
                <span>{resort.name} 관련 추천 매거진 &amp; 이용 가이드</span>
              </h2>
              <a
                href="/community/"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigateRoute('/community/');
                }}
                className="text-xs font-bold text-[#30308A] hover:underline"
              >
                전체 매거진 보기 →
              </a>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {relatedPosts.map((rel) => {
                const postHref = getPostPath(rel);
                return (
                  <a
                    key={rel.id}
                    href={postHref}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigatePost(rel);
                    }}
                    className="p-4 rounded-2xl bg-slate-50 hover:bg-indigo-50/50 border border-slate-200 hover:border-[#30308A]/40 transition-all flex items-center justify-between gap-3 group no-underline text-inherit"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-2 text-[11px] text-slate-500">
                        <span className="px-2 py-0.5 rounded bg-white border border-slate-200 font-bold text-[#30308A]">
                          {rel.category}
                        </span>
                        <span>{rel.date}</span>
                      </div>
                      <h3 className="text-sm font-bold text-slate-900 group-hover:text-[#30308A] truncate">
                        {rel.title}
                      </h3>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-[#30308A] shrink-0" />
                  </a>
                );
              })}
            </div>
          </section>
        )}

        {/* Partner Resorts Cross-Linking Strip */}
        <section className="p-6 rounded-3xl bg-slate-50 border border-slate-200 space-y-4">
          <h2 className="text-base sm:text-lg font-extrabold text-slate-900">
            오아시스 공식 제휴 리조트 · 주요 서비스 바로가기
          </h2>
          <div className="flex flex-wrap gap-2">
            {RESORT_LIST.map((item) => {
              const isCurrent = item.slug === resort.slug;
              return (
                <a
                  key={item.slug}
                  href={`/resorts/${item.slug}/`}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigateResort(item.slug);
                  }}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-all no-underline ${
                    isCurrent
                      ? 'bg-[#30308A] text-white border-[#30308A]'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-[#30308A] hover:text-[#30308A]'
                  }`}
                >
                  {item.name}
                </a>
              );
            })}
            <a
              href="/promotions/"
              onClick={(e) => {
                e.preventDefault();
                onNavigateRoute('/promotions/');
              }}
              className="px-3.5 py-2 rounded-xl text-xs font-bold bg-amber-50 text-amber-900 border border-amber-200 hover:bg-amber-100 no-underline"
            >
              VIP 특별 프로모션 안내
            </a>
            <a
              href="/concierge/"
              onClick={(e) => {
                e.preventDefault();
                onNavigateRoute('/concierge/');
              }}
              className="px-3.5 py-2 rounded-xl text-xs font-bold bg-white text-slate-700 border border-slate-200 hover:border-[#30308A] no-underline"
            >
              VIP 컨시어지 이용절차
            </a>
          </div>
        </section>
      </div>
    </div>
  );
};
