import React from 'react';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import { SITE_CONFIG } from '../../config/siteConfig';

interface LegalPageProps {
  onNavigateHome: () => void;
  onNavigateTerms?: () => void;
}

export const PrivacyPage: React.FC<LegalPageProps> = ({ onNavigateHome, onNavigateTerms }) => {
  const phoneDisplay = !SITE_CONFIG.isPlaceholderValue(SITE_CONFIG.contact.phoneNumber)
    ? SITE_CONFIG.contact.phoneNumber
    : null;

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
          {onNavigateTerms && (
            <a
              href="/terms/"
              onClick={(e) => {
                e.preventDefault();
                onNavigateTerms();
              }}
              className="text-xs font-bold text-[#30308A] hover:underline"
            >
              이용약관 보기 →
            </a>
          )}
        </div>

        <article className="bg-white rounded-3xl border border-slate-200 shadow-xs p-6 sm:p-10 space-y-8">
          <header className="space-y-2 border-b border-slate-100 pb-6">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#30308A]">
              <ShieldCheck className="w-4 h-4" />
              <span>PRIVACY POLICY</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              개인정보처리방침
            </h1>
            <p className="text-xs sm:text-sm text-slate-500">
              시행일자: {SITE_CONFIG.legal.effectiveDate} | 운영주체: {SITE_CONFIG.businessName}
            </p>
          </header>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900">제1조 (개인정보의 처리 목적)</h2>
            <p className="text-sm text-slate-700 leading-relaxed">
              {SITE_CONFIG.brandName}(이하 “회사”)는 필리핀 마닐라 및 클락 제휴 복합 리조트 VIP 의전, 호텔 스위트룸 예약 대행,
              공항 픽업·패스트트랙 안내 및 1:1 고객 상담을 위해 최소한의 연락처 정보를 처리합니다. 수집된 정보는 상담 및 예약
              안내 목적 외의 용도로 사용되지 않습니다.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900">제2조 (수집하는 개인정보 항목 및 수집 방법)</h2>
            <ul className="list-disc pl-5 text-sm text-slate-700 space-y-1.5 leading-relaxed">
              <li>상담 신청 항목: 성함(또는 닉네임), 연락처(카카오톡 ID, 텔레그램 ID 또는 전화번호), 희망 지역 및 일정, 문의 내용</li>
              <li>수집 방법: 공식 웹사이트 상담 폼, 카카오톡 공식 채널({SITE_CONFIG.contact.kakaoId}), 텔레그램({SITE_CONFIG.contact.telegramId}) 및 공식 이메일</li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900">제3조 (개인정보의 보유 및 이용 기간)</h2>
            <p className="text-sm text-slate-700 leading-relaxed">
              고객 상담 및 예약 일정 처리 완료 후 관계 법령에 따른 보존 필요가 있는 경우를 제외하고 지체 없이 파기하며,
              정보 주체의 삭제 요청 시 즉시 영구 삭제합니다.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900">제4조 (제3자 제공 및 프라이버시 보호 원칙)</h2>
            <p className="text-sm text-slate-700 leading-relaxed">
              회사는 이용자의 사전 동의 없이는 개인정보를 외부에 제공하거나 판매하지 않습니다. 제휴 리조트 객실 배정 및 공항 의전
              진행을 위해 필요한 최소 범위(영문 성함, 도착 항공편)에 한해 고객 동의하에 전달됩니다.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900">제5조 (개인정보 보호책임자 및 문의처)</h2>
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-sm text-slate-700 space-y-1">
              <p>상호: {SITE_CONFIG.businessName}</p>
              <p>개인정보 보호책임자: {SITE_CONFIG.legal.privacyOfficerName}</p>
              <p>문의 이메일: {SITE_CONFIG.legal.privacyOfficerEmail}</p>
              {phoneDisplay && <p>공식 연락처: {phoneDisplay}</p>}
              <p>
                공식 메신저: 카카오톡 ({SITE_CONFIG.contact.kakaoId}) · 텔레그램 ({SITE_CONFIG.contact.telegramId})
              </p>
            </div>
          </section>
        </article>
      </div>
    </div>
  );
};
