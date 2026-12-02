import { LEGAL_RATES_2026 } from '../constants/legalRates2026';

export type LegalInterestType = keyof typeof LEGAL_RATES_2026.interestRates;

export interface LegalInterestInput {
  /** 원금 (원) */
  principal: number;
  /** 적용 일수 (일) */
  days: number;
  /** 법정이율 구분 */
  type: LegalInterestType;
}

export interface LegalInterestResult {
  ratePercent: number;
  basis: string;
  label: string;
  interestAmount: number;
  totalAmount: number;
  dailyInterest: number;
}

/**
 * 법정이자 및 지연손해금 일할 계산기
 * 이자 = 원금 × 연이율 × (경과일수 ÷ 365)
 */
export function calculateLegalInterest(input: LegalInterestInput): LegalInterestResult {
  const { principal, days, type } = input;
  const meta = LEGAL_RATES_2026.interestRates[type];
  const validDays = Math.max(0, days);
  const validPrincipal = Math.max(0, principal);

  const exactInterest = validPrincipal * meta.rate * (validDays / 365);
  const interestAmount = Math.round(exactInterest);
  const dailyInterest = Math.round((validPrincipal * meta.rate) / 365);

  return {
    ratePercent: Number((meta.rate * 100).toFixed(2)),
    basis: meta.basis,
    label: meta.label,
    interestAmount,
    totalAmount: validPrincipal + interestAmount,
    dailyInterest,
  };
}
