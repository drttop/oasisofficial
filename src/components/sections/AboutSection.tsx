import React from 'react';
import { useSite } from '../../context/SiteContext';
import { ShieldCheck, Sparkles, Award, CheckCircle2, ChevronLeft, Landmark, Image as ImageIcon } from 'lucide-react';
import { navigateToPath } from '../../utils/navigation';
import { SITE_INFO } from '../../config/siteConfig';

interface AboutSectionProps {
  isStandalone?: boolean;
}

export const AboutSection: React.FC<AboutSectionProps> = ({ isStandalone = false }) => {
  const { siteConfig, activeInfoModal, setActiveInfoModal, setActiveRoute } = useSite();

  const title = siteConfig.aboutTitle || `필리핀 공인 ${SITE_INFO.operatingYears} 공식 에이전트`;
  const subtitle = siteConfig.aboutSubtitle || `오아시스는 ${SITE_INFO.partnerCredentialLabel}로서 마닐라 및 클락 메이저 카지노 복합리조트와 직통 파트너십을 맺고 ${SITE_INFO.operatingYears} 축적된 현지 직영 케어 솔루션을 제공합니다.`;
  const heading = siteConfig.aboutStoryHeading || `“${SITE_INFO.operatingYears} 노하우, 완벽한 현지 밀착 케어로 완성합니다”`;
  const para1 = siteConfig.aboutStoryParagraph1 || `오아시스 공식 에이전트는 ${SITE_INFO.foundedYear}년 설립 이래 ${SITE_INFO.operatingYears}으로 필리핀 현지에 상주하며 ${SITE_INFO.yearsSummary} 운영 원칙을 고수해 왔습니다. ${SITE_INFO.licenseNumber} 기준에 맞춰 투명하고 안전한 여정을 지원합니다.`;
  const para2 = siteConfig.aboutStoryParagraph2 || '단순한 중개를 넘어 마닐라(오카다, 솔레어, 시티오브드림즈, 뉴포트월드, 웨스트사이드시티) 및 클락(한 카지노) 현지 인프라를 바탕으로, 공항 VIP 패스트트랙 입국부터 최고급 의전 차량, 5성급 스위트룸 무료 바우처, 전담 한국인 매니저의 24시간 현지 밀착 케어까지 원스톱으로 책임집니다.';
  const highlight = siteConfig.aboutStoryHighlight || `■ 오아시스 핵심 보증: ${SITE_INFO.partnerCredentialLabel} | ${SITE_INFO.yearsSummary} 신뢰 | 100% 실시간 투명 정산 | 완벽한 1:1 고객 프라이버시 보호`;

  const stats = [
    { number: siteConfig.aboutStat1Num || '13+', label: siteConfig.aboutStat1Label || '년 현지 직영 VIP 운영' },
    { number: siteConfig.aboutStat2Num || '100%', label: siteConfig.aboutStat2Label || SITE_INFO.partnerCredentialLabel },
    { number: siteConfig.aboutStat3Num || '20,000+', label: siteConfig.aboutStat3Label || '누적 VIP 고객 현지 케어' },
    { number: siteConfig.aboutStat4Num || '24 / 7', label: siteConfig.aboutStat4Label || '한국인 베테랑 현지 상주' },
  ];

  const TitleTag = isStandalone ? 'h1' : 'h2';

  return (
    <section id="about" className="py-12 sm:py-20 min-h-[clamp(560px,80dvh,780px)] flex flex-col justify-center bg-white text-slate-900 scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        
        {/* Back to Home Navigation Button */}
        {(isStandalone || activeInfoModal === 'about') && (
          <div className="mb-6 flex items-center justify-between">
            <button
              type="button"
              onClick={() => {
                setActiveInfoModal(null);
                setActiveRoute({ type: 'home' });
                navigateToPath('/', { scrollTop: true });
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 hover:text-slate-900 font-bold text-xs transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>메인 화면으로 돌아가기</span>
            </button>
          </div>
        )}

        {/* Section Header */}
        <div className="text-center max-w-4xl mx-auto space-y-4 mb-6 sm:mb-8">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold tracking-wider text-[#30308A] bg-[#30308A]/10 uppercase font-montserrat shadow-sm">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{siteConfig.aboutBadge || 'ABOUT OASIS AGENT'}</span>
          </div>

          <TitleTag className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight whitespace-pre-line leading-[1.3] break-keep">
            {title.split('\n').map((line, idx, arr) => (
              <React.Fragment key={idx}>
                {line}
                {idx < arr.length - 1 && <br />}
              </React.Fragment>
            ))}
          </TitleTag>
        </div>

        {/* 16:9 Banner Image Container (Directly under Title - Read Only Display) */}
        <div className="max-w-5xl mx-auto mb-8 sm:mb-12 w-full">
          <div className="relative aspect-video w-full rounded-2xl sm:rounded-3xl overflow-hidden shadow-xl sm:shadow-2xl border border-slate-200/80 bg-slate-950">
            {siteConfig.aboutImageUrl ? (
              <img
                src={siteConfig.aboutImageUrl}
                alt={title.replace(/\n/g, ' ')}
                className="w-full h-full object-cover transition-transform duration-700 hover:scale-[1.01]"
                loading="lazy"
                decoding="async"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center space-y-3 bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 select-none">
                <div className="w-16 h-16 rounded-2xl bg-white/5 border border-amber-400/30 flex items-center justify-center text-[#E5B54F] shadow-lg">
                  <ImageIcon className="w-8 h-8" />
                </div>
                <div className="space-y-1">
                  <p className="text-base sm:text-lg font-bold text-white tracking-wide">
                    {SITE_INFO.operatingYears} 공식 VIP 에이전트
                  </p>
                  <p className="text-xs sm:text-sm text-slate-400">
                    {SITE_INFO.licenseNumber}
                  </p>
                </div>
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/20 via-transparent to-transparent pointer-events-none" />
          </div>
        </div>

        {/* Subtitle / Narrative Introduction Text (Directly below Image) */}
        {subtitle && subtitle.trim() !== '' && (
          <div className="text-center max-w-3xl mx-auto mb-14 sm:mb-16 px-4">
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed break-keep whitespace-pre-line">
              {subtitle}
            </p>
          </div>
        )}

        {/* Main 2-Column Clean Story Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center mb-16">
          
          {/* Left: 3 Government Agency Official Accreditation Emblem Cards (PAGCOR, GAB, PCSO) */}
          <div className="lg:col-span-6">
            {/* 3 Government Agency Emblem Cards */}
            <div className="grid grid-cols-3 gap-2 sm:gap-4">
              
              {/* 1. PAGCOR Card */}
              <div className="p-3 sm:p-8 rounded-2xl sm:rounded-3xl bg-gradient-to-b from-slate-900 via-slate-950 to-slate-900 border-2 border-amber-400/40 shadow-xl text-center flex flex-col items-center justify-center relative overflow-hidden group hover:border-[#E5B54F] hover:shadow-2xl hover:shadow-amber-500/10 transition-all duration-300">
                <div className="w-10 h-10 sm:w-18 sm:h-18 rounded-xl sm:rounded-2xl bg-gradient-to-br from-[#E5B54F] via-[#F4D078] to-[#B38528] flex items-center justify-center text-slate-950 font-black mb-4 shadow-lg group-hover:scale-110 transition-transform">
                  <Landmark className="w-5 h-5 sm:w-9 sm:h-9 text-slate-950" />
                </div>
                <span className="text-sm sm:text-2xl font-black text-[#E5B54F] font-montserrat tracking-wider block">
                  PAGCOR
                </span>
                <span className="text-[9px] sm:text-sm text-white font-bold block mt-1 sm:mt-1.5 tracking-tighter sm:tracking-normal break-keep">
                  게이밍규제위원회
                </span>
                <div className="mt-2 sm:mt-4 pt-2 sm:pt-3 border-t border-white/10 w-full">
                  <span className="text-[8px] sm:text-[11px] text-emerald-400 whitespace-nowrap tracking-tighter px-1.5 sm:px-3  font-bold bg-emerald-950/60 border border-emerald-500/30 px-3 py-1 rounded-full inline-flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                    공식 승인
                  </span>
                </div>
              </div>

              {/* 2. GAB Card */}
              <div className="p-3 sm:p-8 rounded-2xl sm:rounded-3xl bg-gradient-to-b from-slate-900 via-slate-950 to-slate-900 border-2 border-emerald-400/40 shadow-xl text-center flex flex-col items-center justify-center relative overflow-hidden group hover:border-emerald-400 hover:shadow-2xl hover:shadow-emerald-500/10 transition-all duration-300">
                <div className="w-10 h-10 sm:w-18 sm:h-18 rounded-xl sm:rounded-2xl bg-gradient-to-br from-emerald-400 via-teal-300 to-emerald-600 flex items-center justify-center text-slate-950 font-black mb-4 shadow-lg group-hover:scale-110 transition-transform">
                  <ShieldCheck className="w-5 h-5 sm:w-9 sm:h-9 text-slate-950" />
                </div>
                <span className="text-sm sm:text-2xl font-black text-emerald-300 font-montserrat tracking-wider block">
                  GAB
                </span>
                <span className="text-[9px] sm:text-sm text-white font-bold block mt-1 sm:mt-1.5 tracking-tighter sm:tracking-normal break-keep">
                  경기감독위원회
                </span>
                <div className="mt-2 sm:mt-4 pt-2 sm:pt-3 border-t border-white/10 w-full">
                  <span className="text-[8px] sm:text-[11px] text-emerald-400 whitespace-nowrap tracking-tighter px-1.5 sm:px-3  font-bold bg-emerald-950/60 border border-emerald-500/30 px-3 py-1 rounded-full inline-flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                    정부 승인
                  </span>
                </div>
              </div>

              {/* 3. PCSO Card */}
              <div className="p-3 sm:p-8 rounded-2xl sm:rounded-3xl bg-gradient-to-b from-slate-900 via-slate-950 to-slate-900 border-2 border-sky-400/40 shadow-xl text-center flex flex-col items-center justify-center relative overflow-hidden group hover:border-sky-400 hover:shadow-2xl hover:shadow-sky-500/10 transition-all duration-300">
                <div className="w-10 h-10 sm:w-18 sm:h-18 rounded-xl sm:rounded-2xl bg-gradient-to-br from-sky-400 via-cyan-300 to-blue-600 flex items-center justify-center text-slate-950 font-black mb-4 shadow-lg group-hover:scale-110 transition-transform">
                  <Award className="w-5 h-5 sm:w-9 sm:h-9 text-slate-950" />
                </div>
                <span className="text-sm sm:text-2xl font-black text-sky-300 font-montserrat tracking-wider block">
                  PCSO
                </span>
                <span className="text-[9px] sm:text-sm text-white font-bold block mt-1 sm:mt-1.5 tracking-tighter sm:tracking-normal break-keep">
                  자선복권관리공사
                </span>
                <div className="mt-2 sm:mt-4 pt-2 sm:pt-3 border-t border-white/10 w-full">
                  <span className="text-[8px] sm:text-[11px] text-emerald-400 whitespace-nowrap tracking-tighter px-1.5 sm:px-3  font-bold bg-emerald-950/60 border border-emerald-500/30 px-3 py-1 rounded-full inline-flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                    공식 인가
                  </span>
                </div>
              </div>

            </div>
          </div>

          {/* Right Narrative & Direct Local Care Features */}
          <div className="lg:col-span-6 space-y-6">
            <div className="space-y-4 text-slate-700 text-sm sm:text-base leading-relaxed break-keep">
              <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900 leading-snug whitespace-pre-line">
                {heading}
              </h3>
              <p className="whitespace-pre-line text-slate-600">
                {para1}
              </p>
              <p className="whitespace-pre-line text-slate-600">
                {para2}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

