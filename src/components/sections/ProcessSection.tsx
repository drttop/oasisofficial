import React, { useState } from 'react';
import { useSite } from '../../context/SiteContext';
import {
  MessageSquare,
  Building2,
  Car,
  ShieldCheck,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  Sparkles,
  HelpCircle,
  Clock,
  Send,
  MessageCircle,
} from 'lucide-react';
import { navigateToPath } from '../../utils/navigation';

interface ProcessSectionProps {
  isStandalone?: boolean;
}

export const ProcessSection: React.FC<ProcessSectionProps> = ({ isStandalone = false }) => {
  const { serviceSteps, faqs, siteConfig, setActiveInfoModal, setActiveRoute } = useSite();
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);

  const stepIcons = [MessageSquare, Building2, Car, ShieldCheck, CheckCircle2];

  const toggleFaq = (index: number) => {
    setOpenFaqIndex(openFaqIndex === index ? null : index);
  };

  const TitleTag = isStandalone ? 'h1' : 'h2';
  const FaqHeadingTag = isStandalone ? 'h2' : 'h3';

  return (
    <section id="process" className="py-12 sm:py-20 bg-slate-50 text-slate-900 scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {isStandalone && (
          <div className="mb-6 flex items-center justify-between">
            <button
              type="button"
              onClick={() => {
                setActiveInfoModal(null);
                setActiveRoute({ type: 'home' });
                navigateToPath('/', { scrollTop: true });
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-200 border border-slate-200 text-slate-700 hover:text-slate-900 font-bold text-xs transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>메인 화면으로 돌아가기</span>
            </button>
          </div>
        )}
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3 mb-16">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold tracking-wider text-[#30308A] bg-[#30308A]/10 uppercase font-montserrat">
            <Clock className="w-3.5 h-3.5" />
            <span>VIP SERVICE PROCESS</span>
          </div>
          <TitleTag className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight whitespace-pre-line break-keep">
            {(siteConfig.processTitle || '오아시스 VIP 의전 서비스 이용절차').replace('오아시스 VIP 의전 서비스 이용절차', '오아시스 VIP 의전\n서비스 이용절차').replace('오아시스 VIP의전 서비스 이용절차', '오아시스 VIP의전\n서비스 이용절차')}
          </TitleTag>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed text-balance whitespace-pre-line">
            {siteConfig.processSubtitle || '첫 상담부터 호텔 예약, 공항 패스트트랙, 현지 1:1 케어 및 출국 정산까지 빈틈없는 5단계 원스톱 VIP 프로세스로 모십니다.'}
          </p>
        </div>

        {/* 5-Step Process Timeline Cards */}
        <div className="grid grid-cols-3 md:grid-cols-5 gap-2 sm:gap-6 mb-16 sm:mb-24 lg:mb-32 relative">
          {serviceSteps.map((step, idx) => {
            const Icon = stepIcons[idx] || MessageSquare;
            return (
              <div
                key={idx}
                className="bg-white rounded-2xl sm:rounded-3xl py-3.5 sm:py-8 px-2 sm:px-4 border-2 border-slate-100 shadow-sm hover:shadow-2xl hover:-translate-y-2 hover:border-[#30308A] transition-all duration-300 flex flex-col relative group overflow-hidden"
              >
                {/* Giant Watermark Number */}
                <div className="absolute -bottom-3 -right-2 sm:-bottom-6 sm:-right-4 text-[48px] sm:text-[140px] font-black text-slate-50 group-hover:text-[#30308A]/5 transition-colors z-0 pointer-events-none select-none font-montserrat leading-none tracking-tighter">
                  {step.stepNumber}
                </div>

                {/* Top Accent Line */}
                <div className="absolute top-0 left-0 w-full h-1 sm:h-2 bg-slate-100 group-hover:bg-gradient-to-r group-hover:from-[#30308A] group-hover:to-[#E5B54F] transition-all duration-500" />
                
                <div className="relative z-10 flex flex-col h-full">
                  {/* Step Number Top */}
                  <div className="flex justify-between items-start mb-2.5 sm:mb-8">
                    <div className="flex flex-col">
                      <span className="text-[8px] sm:text-xs font-black text-slate-600 group-hover:text-[#30308A] tracking-widest transition-colors mb-0.5 sm:mb-1">STEP</span>
                      <span className="font-montserrat text-xl sm:text-4xl font-black text-[#30308A] tracking-tight group-hover:scale-105 origin-left transition-transform leading-none">
                        {step.stepNumber.replace(/^0+/, '')}
                      </span>
                    </div>
                    <div className="w-8 h-8 sm:w-14 sm:h-14 rounded-xl sm:rounded-2xl bg-slate-50 border sm:border-2 border-slate-100 flex items-center justify-center text-[#30308A]/70 shadow-sm group-hover:bg-[#30308A] group-hover:border-[#30308A] group-hover:text-[#E5B54F] group-hover:shadow-md transition-all duration-300">
                      <Icon className="w-4 h-4 sm:w-7 sm:h-7" />
                    </div>
                  </div>

                  {/* Content */}
                  <div className="flex flex-col flex-1">
                    <div className="space-y-1 sm:space-y-3">
                      <h3 className="text-xs sm:text-lg font-extrabold text-slate-900 leading-snug group-hover:text-[#30308A] transition-colors break-keep">
                        {step.title}
                      </h3>
                      <p className="text-[8px] sm:text-xs font-bold text-slate-600 font-montserrat uppercase tracking-wider truncate hidden min-[360px]:block">
                        {step.engTitle}
                      </p>
                    </div>
                    <div className="w-6 sm:w-10 h-0.5 sm:h-1 rounded-full bg-slate-200 group-hover:bg-[#E5B54F] transition-colors my-1.5 sm:my-5" />
                    <p className="text-[10px] sm:text-sm text-slate-600 leading-tight sm:leading-relaxed font-medium break-keep flex-1">
                      {step.description}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* FAQ Section */}
        <div className="max-w-4xl mx-auto">
          <div className="text-center space-y-2 mb-10">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 uppercase tracking-widest">
              <HelpCircle className="w-4 h-4 text-[#30308A]" />
              <span>FREQUENTLY ASKED QUESTIONS</span>
            </div>
            <FaqHeadingTag className="text-2xl sm:text-3xl font-extrabold text-slate-900 break-keep text-balance">
              {siteConfig.faqTitle || '자주 묻는 질문 (FAQ)'}
            </FaqHeadingTag>
            <p className="text-xs sm:text-sm text-slate-600 break-keep text-balance mt-2">
              {siteConfig.faqSubtitle || 'VIP 고객님들께서 가장 자주 문의하시는 내용을 정리했습니다.'}
            </p>
          </div>

          <div className="space-y-3">
            {faqs.map((faq, fIdx) => {
              const isOpen = openFaqIndex === fIdx;
              return (
                <div
                  key={fIdx}
                  className="rounded-xl bg-white border border-slate-200/90 shadow-sm overflow-hidden transition-all"
                >
                  <button
                    onClick={() => toggleFaq(fIdx)}
                    className="w-full px-5 sm:px-6 py-4 text-left flex items-start sm:items-center justify-between gap-4 font-bold text-sm sm:text-base text-slate-900 hover:bg-slate-50/80 transition-colors"
                  >
                    <span className="flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-3">
                      <span className="text-[10px] sm:text-xs font-bold px-2 py-0.5 rounded bg-[#30308A]/10 text-[#30308A] whitespace-nowrap shrink-0">
                        {faq.category}
                      </span>
                      <span className="leading-snug break-keep">{faq.question}</span>
                    </span>
                    {isOpen ? (
                      <ChevronUp className="w-5 h-5 text-slate-500 shrink-0" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-slate-500 shrink-0" />
                    )}
                  </button>

                  {isOpen && (
                    <div className="px-6 pb-5 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3 bg-slate-50/50">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

        </div>
      </div>
    </section>
  );
};
