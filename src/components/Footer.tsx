import React from 'react';
import { useSite } from '../context/SiteContext';
import { SITE_CONFIG } from '../config/siteConfig';
import { RESORT_LIST, FOOTER_RESORT_LIST } from '../data/resortsData';
import { navigateToPath } from '../utils/navigation';
import { clearBoardState, clearPostOriginBoard } from '../utils/boardState';
import { ResortSlug } from '../types';
import { Mail, Phone, MessageCircle, Send, Clock, ShieldCheck } from 'lucide-react';

export const Footer: React.FC = () => {
  const {
    siteConfig,
    setIsAdminOpen,
    setSelectedPost,
    setActiveInfoModal,
    setActiveRoute,
  } = useSite();

  const brandName = siteConfig.siteName || SITE_CONFIG.brandName;
  const representative = siteConfig.representative || SITE_CONFIG.representative;
  const licenseText = !SITE_CONFIG.isPlaceholderValue(siteConfig.licenseNumber)
    ? siteConfig.licenseNumber
    : SITE_CONFIG.licenseNumber;
  const email = !SITE_CONFIG.isPlaceholderValue(siteConfig.email)
    ? siteConfig.email
    : SITE_CONFIG.contact.email;
  const phone = !SITE_CONFIG.isPlaceholderValue(siteConfig.phoneNumber)
    ? siteConfig.phoneNumber
    : !SITE_CONFIG.isPlaceholderValue(SITE_CONFIG.contact.phoneNumber)
    ? SITE_CONFIG.contact.phoneNumber
    : '';
  const kakaoId = siteConfig.kakaoId || SITE_CONFIG.contact.kakaoId;
  const kakaoUrl = siteConfig.kakaoUrl || SITE_CONFIG.contact.kakaoUrl;
  const telegramId = siteConfig.telegramId || SITE_CONFIG.contact.telegramId;
  const telegramUrl = siteConfig.telegramUrl || SITE_CONFIG.contact.telegramUrl;
  const address = !SITE_CONFIG.isPlaceholderValue(siteConfig.companyAddress)
    ? siteConfig.companyAddress
    : !SITE_CONFIG.isPlaceholderValue(SITE_CONFIG.companyAddress)
    ? SITE_CONFIG.companyAddress
    : '';
  const operatingHours = siteConfig.operatingHours || SITE_CONFIG.contact.operatingHours;

  const navigateRoute = (
    e: React.MouseEvent<HTMLAnchorElement>,
    path: string,
    routeType: 'home' | 'about' | 'concierge' | 'community' | 'promotions' | 'privacy' | 'terms' | 'resort',
    resortSlug?: ResortSlug
  ) => {
    e.preventDefault();
    setSelectedPost(null);
    if (routeType === 'resort' && resortSlug) {
      setActiveInfoModal(null);
      setActiveRoute({ type: 'resort', slug: resortSlug });
    } else if (routeType === 'about') {
      setActiveInfoModal('about');
      setActiveRoute({ type: 'about' });
    } else if (routeType === 'concierge') {
      setActiveInfoModal('process');
      setActiveRoute({ type: 'concierge' });
    } else if (routeType === 'community') {
      clearBoardState('community');
      clearPostOriginBoard();
      setActiveInfoModal('community');
      setActiveRoute({ type: 'community' });
    } else if (routeType === 'promotions') {
      clearBoardState('promotion');
      clearPostOriginBoard();
      setActiveInfoModal(null);
      setActiveRoute({ type: 'promotions' });
    } else {
      setActiveInfoModal(null);
      setActiveRoute({ type: routeType } as any);
    }
    navigateToPath(path, { scrollTop: true });
  };

  return (
    <footer
      className="bg-slate-950 text-slate-300 pt-12 pb-24 sm:pb-24 border-t border-slate-800/80"
      id="site-footer"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Top 3-Column E-E-A-T Directory */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-8 border-b border-slate-800/80">
          {/* Column 1: Brand, Governance & Editorial Attribution */}
          <div className="md:col-span-5 space-y-3">
            <div className="flex items-center gap-2">
              <span className="text-base sm:text-lg font-extrabold text-white tracking-tight">
                {brandName}
              </span>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-[#E5B54F]/15 text-[#E5B54F] border border-[#E5B54F]/30">
                {SITE_CONFIG.englishBrandName}
              </span>
            </div>

            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed break-keep">
              {SITE_CONFIG.foundedYear}년부터 필리핀 마닐라 및 클락 현지 직영 인프라를 바탕으로
              5성급 복합 카지노 리조트 VIP 의전, 객실 바우처 및 컨시어지 안내를 제공합니다.
            </p>

            <div className="space-y-1 text-xs text-slate-400 pt-1">
              <div className="flex items-center gap-1.5 text-slate-300">
                <ShieldCheck className="w-3.5 h-3.5 text-[#E5B54F] shrink-0" />
                <span>콘텐츠 작성 · 검수: {SITE_CONFIG.editorialTeamName}</span>
              </div>
              <p>운영 지역: {SITE_CONFIG.operatingRegion}</p>
              <p>
                대표자: {representative}
                {SITE_CONFIG.businessRegistrationNumber
                  ? ` | 사업자등록번호: ${SITE_CONFIG.businessRegistrationNumber}`
                  : ''}
              </p>
              <p>자격 및 협력: {licenseText}</p>
              {address && <p>현지 안내 데스크: {address}</p>}
            </div>
          </div>

          {/* Column 2: Partner Resorts & Clean Service Links */}
          <div className="md:col-span-4 space-y-3">
            <h2 className="text-xs font-extrabold text-white uppercase tracking-wider">
              제휴 리조트 &amp; 주요 서비스
            </h2>
            <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
              {FOOTER_RESORT_LIST.map((resort) => (
                <a
                  key={resort.slug}
                  href={`/resorts/${resort.slug}/`}
                  onClick={(e) => navigateRoute(e, `/resorts/${resort.slug}/`, 'resort', resort.slug)}
                  className="text-slate-300 hover:text-[#E5B54F] transition-colors truncate"
                >
                  {resort.name}
                </a>
              ))}
              <a
                href="/promotions/"
                onClick={(e) => navigateRoute(e, '/promotions/', 'promotions')}
                className="text-slate-300 hover:text-[#E5B54F] transition-colors"
              >
                VIP 프로모션
              </a>
              <a
                href="/concierge/"
                onClick={(e) => navigateRoute(e, '/concierge/', 'concierge')}
                className="text-slate-300 hover:text-[#E5B54F] transition-colors"
              >
                이용절차 · FAQ
              </a>
              <a
                href="/community/"
                onClick={(e) => navigateRoute(e, '/community/', 'community')}
                className="text-slate-300 hover:text-[#E5B54F] transition-colors"
              >
                VIP 매거진 전체보기
              </a>
              <a
                href="/about/"
                onClick={(e) => navigateRoute(e, '/about/', 'about')}
                className="text-slate-300 hover:text-[#E5B54F] transition-colors"
              >
                오아시스 소개
              </a>
            </div>
          </div>

          {/* Column 3: Official Contact Channels */}
          <div className="md:col-span-3 space-y-3">
            <h2 className="text-xs font-extrabold text-white uppercase tracking-wider">
              공식 문의 채널
            </h2>
            <ul className="space-y-2 text-xs text-slate-300">
              {phone && (
                <li className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-[#E5B54F] shrink-0" />
                  <a href={`tel:${phone.replace(/[^+\d]/g, '')}`} className="hover:text-white transition-colors">
                    {phone}
                  </a>
                </li>
              )}
              <li className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-[#E5B54F] shrink-0" />
                <a href={`mailto:${email}`} className="hover:text-white transition-colors break-all">
                  공식 이메일주소: {email}
                </a>
              </li>
              <li className="flex items-center gap-2">
                <MessageCircle className="w-3.5 h-3.5 text-[#FEE500] shrink-0" />
                <a
                  href={kakaoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors"
                >
                  카카오톡 공식 상담 ({kakaoId})
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Send className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                <a
                  href={telegramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors"
                >
                  텔레그램 공식 채널 ({telegramId})
                </a>
              </li>
              <li className="flex items-start gap-2 text-slate-400 pt-1">
                <Clock className="w-3.5 h-3.5 text-slate-500 shrink-0 mt-0.5" />
                <span>{operatingHours}</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright & Legal Navigation */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-3 gap-y-1">
            <span>
              Copyright © {new Date().getFullYear()} {brandName}. All rights reserved.
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
            <a
              href="/privacy/"
              onClick={(e) => navigateRoute(e, '/privacy/', 'privacy')}
              className="text-slate-300 hover:text-white font-semibold transition-colors"
            >
              개인정보처리방침
            </a>
            <span className="text-slate-700">|</span>
            <a
              href="/terms/"
              onClick={(e) => navigateRoute(e, '/terms/', 'terms')}
              className="text-slate-300 hover:text-white font-semibold transition-colors"
            >
              이용약관
            </a>
            <span className="text-slate-700">|</span>
            <a href="/sitemap.xml" className="text-slate-400 hover:text-white transition-colors">
              사이트맵
            </a>
            <span className="text-slate-700">|</span>
            <button
              type="button"
              onClick={() => setIsAdminOpen(true)}
              className="text-slate-400 hover:text-white transition-colors text-xs font-semibold underline underline-offset-2 cursor-pointer"
              title="관리자 설정"
            >
              관리자 모드
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
