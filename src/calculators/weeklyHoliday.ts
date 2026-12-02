import { LEGAL_RATES_2026 } from '../constants/legalRates2026';

export interface WeeklyHolidayInput {
  /** 시급 (원, 기본값 2026 최저시급 10,320원) */
  hourlyWage: number;
  /** 1주 소정근로시간 (시간) */
  weeklyHours: number;
  /** 1주 소정근로일 개근 여부 */
  perfectAttendance: boolean;
}

export interface WeeklyHolidayResult {
  eligible: boolean;
  reason?: string;
  isBelowMinWage: boolean;
  weeklyBasePay: number;
  weeklyHolidayHours: number;
  weeklyHolidayPay: number;
  weeklyTotalPay: number;
  estimatedMonthlyPay: number;
}

/**
 * 2026년 주휴수당 및 최저임금 계산기 (근로기준법 제55조, 시행령 제30조)
 * - 주 15시간 미만 또는 결근 시 미발생
 * - 주 15~40시간: (1주 소정근로시간 ÷ 40) × 8시간 × 시급
 * - 주 40시간 이상: 8시간 × 시급 (상한 8시간)
 */
export function calculateWeeklyHoliday(input: WeeklyHolidayInput): WeeklyHolidayResult {
  const { hourlyWage, weeklyHours, perfectAttendance } = input;
  const isBelowMinWage = hourlyWage > 0 && hourlyWage < LEGAL_RATES_2026.minWageHourly;
  const weeklyBasePay = Math.round(hourlyWage * weeklyHours);

  if (weeklyHours < LEGAL_RATES_2026.weeklyHolidayMinHours) {
    return {
      eligible: false,
      reason: '1주 소정근로시간이 15시간 미만이면 법정 주휴수당이 발생하지 않아요.',
      isBelowMinWage,
      weeklyBasePay,
      weeklyHolidayHours: 0,
      weeklyHolidayPay: 0,
      weeklyTotalPay: weeklyBasePay,
      estimatedMonthlyPay: Math.round(weeklyBasePay * 4.345),
    };
  }

  if (!perfectAttendance) {
    return {
      eligible: false,
      reason: '해당 주의 소정근로일을 개근해야 주휴수당이 발생해요.',
      isBelowMinWage,
      weeklyBasePay,
      weeklyHolidayHours: 0,
      weeklyHolidayPay: 0,
      weeklyTotalPay: weeklyBasePay,
      estimatedMonthlyPay: Math.round(weeklyBasePay * 4.345),
    };
  }

  const weeklyHolidayHours = Math.min(
    LEGAL_RATES_2026.weeklyHolidayMaxHours,
    (weeklyHours / LEGAL_RATES_2026.weeklyFullHours) * LEGAL_RATES_2026.weeklyHolidayMaxHours,
  );
  const weeklyHolidayPay = Math.round(weeklyHolidayHours * hourlyWage);
  const weeklyTotalPay = weeklyBasePay + weeklyHolidayPay;
  const estimatedMonthlyPay = Math.round(weeklyTotalPay * 4.345);

  return {
    eligible: true,
    isBelowMinWage,
    weeklyBasePay,
    weeklyHolidayHours: Number(weeklyHolidayHours.toFixed(2)),
    weeklyHolidayPay,
    weeklyTotalPay,
    estimatedMonthlyPay,
  };
}
