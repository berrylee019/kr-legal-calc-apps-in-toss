export interface SeveranceInput {
  /** 총 재직일수 (입사일~퇴사일) */
  tenureDays: number;
  /** 퇴직 전 3개월 세전 급여 합계 (원) */
  recent3MonthsWage: number;
  /** 퇴직 전 3개월 총 일수 (기본 90~92일) */
  recent3MonthsDays: number;
  /** 연간 상여금 총액 (원, 선택) */
  annualBonus?: number;
  /** 퇴직 전 이미 발생한 연차미사용수당 (원, 선택) */
  unusedAnnualLeaveAllowance?: number;
  /** 1일 통상임금 (원, 선택 - 평균임금이 통상임금보다 낮을 때 자동 보정) */
  dailyOrdinaryWage?: number;
}

export interface SeveranceResult {
  eligible: boolean;
  reason?: string;
  rawDailyAverageWage: number;
  appliedDailyWage: number;
  ordinaryWageApplied: boolean;
  estimatedSeverancePay: number;
  threeMonthTotalWageWithAdditions: number;
}

/**
 * 퇴직금 계산기 (근로자퇴직급여 보장법 제8조, 근로기준법 제2조 제2항)
 * 퇴직금 = 1일 평균임금 × 30일 × (총 재직일수 ÷ 365)
 */
export function calculateSeverance(input: SeveranceInput): SeveranceResult {
  const {
    tenureDays,
    recent3MonthsWage,
    recent3MonthsDays,
    annualBonus = 0,
    unusedAnnualLeaveAllowance = 0,
    dailyOrdinaryWage = 0,
  } = input;

  if (tenureDays < 365) {
    return {
      eligible: false,
      reason: '계속근로기간이 1년(365일) 미만이면 법정 퇴직금 지급 대상이 아니에요.',
      rawDailyAverageWage: 0,
      appliedDailyWage: 0,
      ordinaryWageApplied: false,
      estimatedSeverancePay: 0,
      threeMonthTotalWageWithAdditions: 0,
    };
  }

  const validDays = recent3MonthsDays > 0 ? recent3MonthsDays : 90;
  const bonusPortion = annualBonus * (3 / 12);
  const leavePortion = unusedAnnualLeaveAllowance * (3 / 12);
  const threeMonthTotalWageWithAdditions = recent3MonthsWage + bonusPortion + leavePortion;

  const rawDailyAverageWage = threeMonthTotalWageWithAdditions / validDays;
  const ordinaryWageApplied = dailyOrdinaryWage > rawDailyAverageWage;
  const appliedDailyWage = ordinaryWageApplied ? dailyOrdinaryWage : rawDailyAverageWage;

  const estimatedSeverancePay = Math.round(appliedDailyWage * 30 * (tenureDays / 365));

  return {
    eligible: true,
    rawDailyAverageWage: Math.round(rawDailyAverageWage),
    appliedDailyWage: Math.round(appliedDailyWage),
    ordinaryWageApplied,
    estimatedSeverancePay,
    threeMonthTotalWageWithAdditions: Math.round(threeMonthTotalWageWithAdditions),
  };
}
