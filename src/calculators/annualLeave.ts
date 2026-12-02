import { LEGAL_RATES_2026 } from '../constants/legalRates2026';

export interface AnnualLeaveInput {
  /** 계속근로연수 (예: 0.5년, 1년, 3년, 5년) - 만 년수 */
  completedYears: number;
  /** 1년 미만 근속 시 개근한 월 수 (0~11) */
  completedMonthsUnderYear?: number;
  /** 전년도 출근율 80% 이상 여부 */
  attendance80OrMore: boolean;
  /** 미사용 연차 일수 (수당 계산용) */
  unusedDays: number;
  /** 월 통상임금 (원) */
  monthlyOrdinaryWage: number;
  /** 1일 소정근로시간 (기본 8시간) */
  dailyWorkHours?: number;
  /** 월 소정근로시간 (기본 209시간) */
  monthlyWorkHours?: number;
}

export interface AnnualLeaveResult {
  statutoryLeaveDays: number;
  hourlyOrdinaryWage: number;
  dailyOrdinaryWage: number;
  unusedLeaveAllowance: number;
  basisNote: string;
}

/**
 * 연차유급휴가 발생일수 및 미사용수당 계산기 (근로기준법 제60조)
 */
export function calculateAnnualLeave(input: AnnualLeaveInput): AnnualLeaveResult {
  const {
    completedYears,
    completedMonthsUnderYear = 0,
    attendance80OrMore,
    unusedDays,
    monthlyOrdinaryWage,
    dailyWorkHours = 8,
    monthlyWorkHours = LEGAL_RATES_2026.standardMonthlyHours,
  } = input;

  let statutoryLeaveDays = 0;
  let basisNote = '';

  if (completedYears < 1) {
    statutoryLeaveDays = Math.min(
      Math.max(0, Math.floor(completedMonthsUnderYear)),
      LEGAL_RATES_2026.annualLeave.underOneYearMaxDays,
    );
    basisNote = '근속 1년 미만: 1개월 개근 시 1일 발생 (최대 11일)';
  } else if (!attendance80OrMore) {
    statutoryLeaveDays = Math.min(
      Math.max(0, Math.floor(completedMonthsUnderYear)),
      LEGAL_RATES_2026.annualLeave.underOneYearMaxDays,
    );
    basisNote = '전년도 출근율 80% 미만: 1개월 개근 시 1일 발생';
  } else {
    const extraDays = completedYears >= 3 ? Math.floor((completedYears - 1) / 2) : 0;
    statutoryLeaveDays = Math.min(
      LEGAL_RATES_2026.annualLeave.baseDaysAfterOneYear + extraDays,
      LEGAL_RATES_2026.annualLeave.maxTotalDays,
    );
    basisNote =
      extraDays > 0
        ? `근속 ${completedYears}년 (기본 15일 + 가산 ${extraDays}일, 최대 25일 한도)`
        : '근속 1년 이상·출근율 80% 이상: 기본 15일 발생';
  }

  const validMonthlyHours = monthlyWorkHours > 0 ? monthlyWorkHours : 209;
  const hourlyOrdinaryWage = monthlyOrdinaryWage / validMonthlyHours;
  const dailyOrdinaryWage = hourlyOrdinaryWage * dailyWorkHours;
  const unusedLeaveAllowance = Math.round(Math.max(0, unusedDays) * dailyOrdinaryWage);

  return {
    statutoryLeaveDays,
    hourlyOrdinaryWage: Math.round(hourlyOrdinaryWage),
    dailyOrdinaryWage: Math.round(dailyOrdinaryWage),
    unusedLeaveAllowance,
    basisNote,
  };
}
