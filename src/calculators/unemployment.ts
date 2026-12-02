import { LEGAL_RATES_2026 } from '../constants/legalRates2026';

export type InsuredPeriodBand = 'under1' | '1to3' | '3to5' | '5to10' | '10plus';

export interface UnemploymentInput {
  /** 이직일 현재 50세 이상 또는 장애인 여부 */
  isAge50OrDisabled: boolean;
  /** 고용보험 피보험기간 구간 */
  insuredPeriod: InsuredPeriodBand;
  /** 이직 전 3개월 월평균 세전 급여 (원) */
  monthlyAverageWage: number;
  /** 1일 소정근로시간 (1~8시간, 기본 8시간) */
  dailyWorkHours: number;
}

export interface UnemploymentResult {
  dailyBenefitRaw: number;
  dailyBenefitApplied: number;
  capApplied: 'upper' | 'lower' | 'none';
  benefitDays: number;
  estimatedMonthly30Days: number;
  totalEstimatedBenefit: number;
  dailyUpperLimit: number;
  dailyLowerLimit: number;
}

const BENEFIT_DAYS_TABLE: Record<'under50' | 'over50OrDisabled', Record<InsuredPeriodBand, number>> = {
  under50: {
    under1: 120,
    '1to3': 150,
    '3to5': 180,
    '5to10': 210,
    '10plus': 240,
  },
  over50OrDisabled: {
    under1: 120,
    '1to3': 180,
    '3to5': 210,
    '5to10': 240,
    '10plus': 270,
  },
};

/**
 * 2026년 실업급여(구직급여) 계산기 (고용보험법 제46조, 시행령 제68조, 별표 1)
 * - 2026.1.1 이후 이직자 기준: 1일 상한 68,100원 / 1일 하한 66,048원(8시간 기준)
 */
export function calculateUnemployment(input: UnemploymentInput): UnemploymentResult {
  const { isAge50OrDisabled, insuredPeriod, monthlyAverageWage, dailyWorkHours } = input;

  const clampedHours = Math.min(8, Math.max(1, Math.round(dailyWorkHours)));
  const dailyLowerLimit = LEGAL_RATES_2026.unemployment.dailyLowerHourlyBase * clampedHours;
  const dailyUpperLimit = LEGAL_RATES_2026.unemployment.dailyUpperLimit;

  // 1일 평균임금 근사치 = (월평균급여 × 3) ÷ 90일
  const dailyAverageWage = (monthlyAverageWage * 3) / 90;
  const dailyBenefitRaw = Math.round(dailyAverageWage * LEGAL_RATES_2026.unemployment.replacementRate);

  let dailyBenefitApplied = dailyBenefitRaw;
  let capApplied: 'upper' | 'lower' | 'none' = 'none';

  if (dailyBenefitRaw >= dailyUpperLimit) {
    dailyBenefitApplied = dailyUpperLimit;
    capApplied = 'upper';
  } else if (dailyBenefitRaw <= dailyLowerLimit) {
    dailyBenefitApplied = dailyLowerLimit;
    capApplied = 'lower';
  }

  const groupKey = isAge50OrDisabled ? 'over50OrDisabled' : 'under50';
  const benefitDays = BENEFIT_DAYS_TABLE[groupKey][insuredPeriod];

  return {
    dailyBenefitRaw,
    dailyBenefitApplied,
    capApplied,
    benefitDays,
    estimatedMonthly30Days: dailyBenefitApplied * 30,
    totalEstimatedBenefit: dailyBenefitApplied * benefitDays,
    dailyUpperLimit,
    dailyLowerLimit,
  };
}
