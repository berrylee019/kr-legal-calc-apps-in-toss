/**
 * 2026년 12월 기준 대한민국 법정 계산 상수
 * 매년 고시·기준금리 변동 시 이 파일만 업데이트하면 전체 계산기에 반영돼요.
 */
export const LEGAL_RATES_2026 = {
  effectiveYear: 2026,
  lastVerifiedDate: '2026-12-02',

  // 2026년 최저임금 (고용노동부 고시, 전 업종 동일)
  minWageHourly: 10_320,
  minWageMonthly209: 2_156_880,
  standardMonthlyHours: 209,
  weeklyFullHours: 40,
  weeklyHolidayMinHours: 15,
  weeklyHolidayMaxHours: 8,

  // 2026년 1월 1일 이후 이직자 구직급여(실업급여) 상·하한액 (고용보험법 시행령 제68조)
  unemployment: {
    replacementRate: 0.6,
    dailyUpperLimit: 68_100, // 급여기초임금일액 상한 113,500원 × 60%
    dailyLowerHourlyBase: 8_256, // 2026 최저시급 10,320원 × 80%
    dailyLower8h: 66_048, // 8,256원 × 8시간
  },

  // 연차유급휴가 (근로기준법 제60조)
  annualLeave: {
    underOneYearMaxDays: 11,
    baseDaysAfterOneYear: 15,
    maxTotalDays: 25,
  },

  // 법정이율 및 지연손해금 (연이율, 소수)
  interestRates: {
    civil: { label: '민법 법정이율', rate: 0.05, basis: '민법 제379조 (연 5%)' },
    commercial: { label: '상법 법정이율', rate: 0.06, basis: '상법 제54조 (연 6%)' },
    litigation: {
      label: '소송촉진법 지연손해금',
      rate: 0.12,
      basis: '소송촉진 등에 관한 특례법 제3조 (연 12%)',
    },
    wageDelay: {
      label: '미지급 임금·퇴직금 지연이자',
      rate: 0.2,
      basis: '근로기준법 제37조·시행령 제17조 (연 20%)',
    },
    maxInterest: {
      label: '이자제한법 최고이자율',
      rate: 0.2,
      basis: '이자제한법 제2조 (연 20%)',
    },
  },

  // [정책 주의] 주택임대차보호법 전월세 전환율 (2026.11.26 한국은행 기준금리 3.25% 반영)
  // 앱인토스 '부동산 한시적 출시 불가' 정책에 따라 기본 탭에는 비노출 처리
  housingOptional: {
    bokBaseRate: 0.0325,
    statutoryAddOn: 0.02,
    statutoryCap: 0.1,
    effectiveConversionRate: 0.0525, // min(10%, 3.25% + 2.00%p)
    renewalCapRate: 0.05, // 계약갱신청구권 5% 상한
  },
} as const;
