import React from 'react';
import { ArrowLeft, FileCheck2 } from 'lucide-react';
import { SITE_CONFIG } from '../../config/siteConfig';

interface TermsPageProps {
  onNavigateHome: () => void;
  onNavigatePrivacy?: () => void;
}

export const TermsPage: React.FC<TermsPageProps> = ({ onNavigateHome, onNavigatePrivacy }) => {
  return (
    <div className="w-full bg-slate-50 min-h-screen py-10 sm:py-16 text-slate-900">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onNavigateHome}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:border-[#30308A] text-slate-700 text-xs font-bold cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>홈으로 돌아가기</span>
          </button>
          {onNavigatePrivacy && (
            <a
              href="/privacy/"
              onClick={(e) => {
                e.preventDefault();
                onNavigatePrivacy();
              }}
              className="text-xs font-bold text-[#30308A] hover:underline"
            >
              개인정보처리방침 보기 →
            </a>
          )}
        </div>

        <article className="bg-white rounded-3xl border border-slate-200 shadow-xs p-6 sm:p-10 space-y-8">
          <header className="space-y-2 border-b border-slate-100 pb-6">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#30308A]">
              <FileCheck2 className="w-4 h-4" />
              <span>TERMS OF SERVICE</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              이용약관
            </h1>
            <p className="text-xs sm:text-sm text-slate-500">
              시행일자: {SITE_CONFIG.legal.effectiveDate} | 운영주체: {SITE_CONFIG.businessName}
            </p>
          </header>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900">제1조 (목적)</h2>
            <p className="text-sm text-slate-700 leading-relaxed">
              본 약관은 {SITE_CONFIG.brandName}(웹사이트 {SITE_CONFIG.siteUrl})가 제공하는 필리핀 마닐라 및 클락 제휴 복합
              리조트 안내, VIP 컨시어지 상담, 호텔 예약 연계 및 여행 정보 매거진 서비스의 이용 조건과 절차를 규정함을 목적으로
              합니다.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900">제2조 (서비스 내용 및 제휴 기준)</h2>
            <p className="text-sm text-slate-700 leading-relaxed">
              회사는 필리핀 현지 공인 복합 리조트(오카다 마닐라, 솔레어 리조트, 시티 오브 드림즈, 뉴포트 월드 리조트, 클락 한
              카지노 등)와의 공식 파트너십을 바탕으로 숙박 바우처, 차량 의전, 통역 및 여행 가이드를 안내합니다. 프로모션 및
              프리룸 제공 조건은 방문 시기와 리조트 내규에 따라 달라질 수 있으며 사전 상담을 통해 확정됩니다.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900">제3조 (이용자의 준수사항 및 건전 이용 원칙)</h2>
            <ul className="list-disc pl-5 text-sm text-slate-700 space-y-1.5 leading-relaxed">
              <li>만 21세 이상 성인 및 필리핀 현지 출입국 규정에 결격 사유가 없는 고객에 한해 리조트 VIP 의전 서비스 이용이 가능합니다.</li>
              <li>이용자는 필리핀 현지 법령 및 제휴 리조트 내 보안·금연 규정을 준수해야 합니다.</li>
              <li>웹사이트에 게시된 매거진·가이드 콘텐츠의 무단 복제 및 상업적 재배포를 금지합니다.</li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900">제4조 (공식 운영 정보 및 고객센터)</h2>
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-sm text-slate-700 space-y-1">
              <p>상호: {SITE_CONFIG.businessName}</p>
              <p>대표자: {SITE_CONFIG.representative}</p>
              <p>운영 지역: {SITE_CONFIG.operatingRegion}</p>
              <p>
                공식 문의: {SITE_CONFIG.contact.email} · 카카오톡 {SITE_CONFIG.contact.kakaoId} · 텔레그램{' '}
                {SITE_CONFIG.contact.telegramId}
              </p>
            </div>
          </section>
        </article>
      </div>
    </div>
  );
};
