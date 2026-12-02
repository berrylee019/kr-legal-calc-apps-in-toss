import { LEGAL_RATES_2026 } from '../constants/legalRates2026';

/**
 * [앱인토스 정책 주의 — 기본 비활성 모듈]
 * 앱인토스 서비스 오픈 정책상 '부동산(임대차 관리·세금 계산 등)' 카테고리는 한시적 출시 불가 대상이에요.
 * 첫 출시 심사에서는 기본 탭에서 제외해 두고, 향후 정책 해제 시 탭에 연결해 사용할 수 있도록
 * 2026년 12월 기준(한국은행 기준금리 3.25% + 2.00%p = 연 5.25%) 산식을 분리해 두었어요.
 */
export interface JeonseConversionInput {
  /** 전환할 보증금 금액 (원) */
  convertingDeposit: number;
  /** 기존 보증금 (5% 상한 계산용, 선택) */
  currentDeposit?: number;
  /** 기존 월세 (5% 상한 계산용, 선택) */
  currentMonthlyRent?: number;
}

export interface JeonseConversionResult {
  appliedRatePercent: number;
  maxAdditionalMonthlyRent: number;
  maxRenewalDeposit: number;
  maxRenewalMonthlyRent: number;
}

export function calculateJeonseConversion(input: JeonseConversionInput): JeonseConversionResult {
  const { convertingDeposit, currentDeposit = 0, currentMonthlyRent = 0 } = input;
  const rate = Math.min(
    LEGAL_RATES_2026.housingOptional.statutoryCap,
    LEGAL_RATES_2026.housingOptional.bokBaseRate + LEGAL_RATES_2026.housingOptional.statutoryAddOn,
  );

  return {
    appliedRatePercent: Number((rate * 100).toFixed(2)),
    maxAdditionalMonthlyRent: Math.floor((Math.max(0, convertingDeposit) * rate) / 12),
    maxRenewalDeposit: Math.floor(Math.max(0, currentDeposit) * (1 + LEGAL_RATES_2026.housingOptional.renewalCapRate)),
    maxRenewalMonthlyRent: Math.floor(
      Math.max(0, currentMonthlyRent) * (1 + LEGAL_RATES_2026.housingOptional.renewalCapRate),
    ),
  };
}
