import React, { useState, useEffect } from 'react';
import { useSite } from '../../context/SiteContext';
import { Crown } from 'lucide-react';
import { SITE_INFO } from '../../config/siteConfig';

const FALLBACK_HERO_IMAGE = 'https://images.unsplash.com/photo-1518609878373-06d740f60d8b?auto=format&fm=webp&fit=crop&w=2000&q=80&ext=.webp';

export const HeroSection: React.FC = () => {
  const { bannerSlides } = useSite();
  const [imgSrc, setImgSrc] = useState<string>('');
  
  // Use only the 1st slide
  const slide = bannerSlides && bannerSlides.length > 0 ? bannerSlides[0] : null;

  useEffect(() => {
    setImgSrc('');
  }, [slide?.bgImage]);

  const rawBg = slide?.bgImage || '/images/hero_bg.webp';
  const isCasinoTable = rawBg.includes('casino_table');
  const isHeroBg = rawBg.includes('hero_bg') || !rawBg;
  const isKnownHero = isCasinoTable || isHeroBg;
  
  const desktopBg = isCasinoTable ? '/images/casino_table.webp' : '/images/hero_bg.webp';
  const mobileBg = isCasinoTable ? '/images/casino_table_mobile.webp' : '/images/hero_bg_mobile.webp';
  const currentBg = imgSrc || (isKnownHero ? desktopBg : rawBg);

  if (!slide) return null;

  return (
    <section
      id="home"
      className="relative w-full overflow-hidden bg-slate-950 text-white min-h-[max(560px,calc(100svh-106px))] lg:min-h-[max(600px,calc(100svh-73px))] flex items-center justify-center"
    >
      {/* Background Image - LCP Element */}
      <div className="absolute inset-0">
        {isKnownHero ? (
          <picture className="w-full h-full block">
            <source media="(max-width: 640px)" srcSet={mobileBg} type="image/webp" width="640" height="357" />
            <source media="(min-width: 641px)" srcSet={desktopBg} type="image/webp" width="1376" height="768" />
            <img
              src={desktopBg}
              sizes="100vw"
              alt={slide.title}
              loading="eager"
              fetchPriority="high"
              decoding="async"
              width={1376}
              height={768}
              className="w-full h-full object-cover object-center transition-opacity duration-700"
              referrerPolicy="no-referrer"
            />
          </picture>
        ) : (
          <img
            src={currentBg}
            sizes="100vw"
            alt={slide.title}
            loading="eager"
            fetchPriority="high"
            decoding="async"
            onError={() => {
              if (currentBg !== '/images/casino_table.webp') {
                setImgSrc('/images/casino_table.webp');
              } else {
                setImgSrc(FALLBACK_HERO_IMAGE);
              }
            }}
            className="w-full h-full object-cover object-center transition-opacity duration-700"
            referrerPolicy="no-referrer"
          />
        )}
        {/* Subtle contrast dark gradient for luxury table atmosphere and crisp legibility */}
        <div className="absolute inset-0 bg-gradient-to-b from-slate-950/55 via-slate-950/45 to-slate-950/80" />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-transparent to-black/35" />
      </div>

      {/* Hero Content Container - Center Aligned */}
      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-24 sm:pt-14 sm:pb-28 w-full flex flex-col items-center text-center">
        
        {/* Certified Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-[#E5B54F] text-xs font-bold tracking-wider uppercase mb-6 shadow-lg break-keep">
          <Crown className="w-3.5 h-3.5 text-[#E5B54F] shrink-0" />
          <span>{slide.badge || 'PAGCOR OFFICIAL CERTIFIED VIP AGENCY'}</span>
        </div>

        {/* Main Hero Title */}
        <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-white tracking-tight leading-[1.25] drop-shadow-xl max-w-4xl mx-auto mb-6 break-keep whitespace-pre-line">
          {slide.title.replace(/\\n/g, '\n').replace('필리핀 카지노 공식 VIP 에이전트', '필리핀 카지노 공식\nVIP 에이전트').split('\n').map((line, lIdx, arr) => (
            <React.Fragment key={lIdx}>
              {line}
              {lIdx < arr.length - 1 && <br />}
            </React.Fragment>
          ))}
        </h1>

        {/* Subtitle */}
        <p className="text-base sm:text-lg lg:text-xl text-slate-200 font-normal leading-relaxed max-w-3xl mx-auto mb-10 drop-shadow break-keep whitespace-pre-line">
          {slide.subtitle.replace(/\\n/g, '\n').split('\n').map((line, lIdx, arr) => (
            <React.Fragment key={lIdx}>
              {line}
              {lIdx < arr.length - 1 && <br />}
            </React.Fragment>
          ))}
        </p>

        {/* VIP Key Service Pillars Bar */}
        <div className="w-full max-w-3xl pt-8 border-t border-white/15 grid grid-cols-2 sm:grid-cols-4 gap-4 text-center backdrop-blur-[2px] break-keep">
          <div className="space-y-1">
            <span className="text-[#E5B54F] font-bold block text-sm sm:text-base tracking-wide">100% 무료</span>
            <span className="text-slate-300 text-xs break-keep">5성급 스위트룸 바우처</span>
          </div>
          <div className="space-y-1">
            <span className="text-[#E5B54F] font-bold block text-sm sm:text-base tracking-wide">FAST-TRACK</span>
            <span className="text-slate-300 text-xs break-keep">공항 전용 패스트트랙</span>
          </div>
          <div className="space-y-1">
            <span className="text-[#E5B54F] font-bold block text-sm sm:text-base tracking-wide">1:1 전담의전</span>
            <span className="text-slate-300 text-xs break-keep">최고급 알파드 리무진</span>
          </div>
          <div className="space-y-1">
            <span className="text-[#E5B54F] font-bold block text-sm sm:text-base tracking-wide">{SITE_INFO.yearsSummary}</span>
            <span className="text-slate-300 text-xs break-keep">실시간 투명 정산 원칙</span>
          </div>
        </div>
      </div>
    </section>
  );
};
