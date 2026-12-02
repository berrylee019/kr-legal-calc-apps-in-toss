import { describe, expect, it } from 'vitest';
import {
  calculateAnnualLeave,
  calculateJeonseConversion,
  calculateLegalInterest,
  calculateSeverance,
  calculateUnemployment,
  calculateWeeklyHoliday,
} from '../src/calculators';

describe('2026 한국 생활 법정 계산기 단위 테스트', () => {
  it('퇴직금: 1년 미만은 미대상, 1년 이상은 평균임금/통상임금 보정 반영', () => {
    const ineligible = calculateSeverance({
      tenureDays: 364,
      recent3MonthsWage: 9_000_000,
      recent3MonthsDays: 90,
    });
    expect(ineligible.eligible).toBe(false);

    const eligible = calculateSeverance({
      tenureDays: 365,
      recent3MonthsWage: 9_000_000,
      recent3MonthsDays: 90,
      dailyOrdinaryWage: 120_000,
    });
    expect(eligible.eligible).toBe(true);
    expect(eligible.ordinaryWageApplied).toBe(true);
    expect(eligible.estimatedSeverancePay).toBe(3_600_000);
  });

  it('연차: 3년 근속 시 16일, 1년 미만 6개월 개근 시 6일', () => {
    const r3 = calculateAnnualLeave({
      completedYears: 3,
      attendance80OrMore: true,
      unusedDays: 2,
      monthlyOrdinaryWage: 2_090_000,
    });
    expect(r3.statutoryLeaveDays).toBe(16);
    expect(r3.dailyOrdinaryWage).toBe(80_000);
    expect(r3.unusedLeaveAllowance).toBe(160_000);

    const rUnder1 = calculateAnnualLeave({
      completedYears: 0,
      completedMonthsUnderYear: 6,
      attendance80OrMore: true,
      unusedDays: 1,
      monthlyOrdinaryWage: 2_090_000,
    });
    expect(rUnder1.statutoryLeaveDays).toBe(6);
  });

  it('2026 실업급여: 1일 상한 68,100원 / 8시간 하한 66,048원 적용', () => {
    const high = calculateUnemployment({
      isAge50OrDisabled: false,
      insuredPeriod: '3to5',
      monthlyAverageWage: 6_000_000,
      dailyWorkHours: 8,
    });
    expect(high.dailyBenefitApplied).toBe(68_100);
    expect(high.benefitDays).toBe(180);
    expect(high.totalEstimatedBenefit).toBe(68_100 * 180);

    const low = calculateUnemployment({
      isAge50OrDisabled: true,
      insuredPeriod: '10plus',
      monthlyAverageWage: 2_156_880,
      dailyWorkHours: 8,
    });
    expect(low.dailyBenefitApplied).toBe(66_048);
    expect(low.benefitDays).toBe(270);
  });

  it('2026 주휴수당: 최저시급 10,320원 · 주 40시간 = 82,560원, 주 14시간 = 0원', () => {
    const full = calculateWeeklyHoliday({
      hourlyWage: 10_320,
      weeklyHours: 40,
      perfectAttendance: true,
    });
    expect(full.eligible).toBe(true);
    expect(full.weeklyHolidayPay).toBe(82_560);

    const part = calculateWeeklyHoliday({
      hourlyWage: 10_320,
      weeklyHours: 20,
      perfectAttendance: true,
    });
    expect(part.weeklyHolidayPay).toBe(41_280);

    const under15 = calculateWeeklyHoliday({
      hourlyWage: 10_320,
      weeklyHours: 14,
      perfectAttendance: true,
    });
    expect(under15.eligible).toBe(false);
    expect(under15.weeklyHolidayPay).toBe(0);
  });

  it('법정이자: 소송촉진법 연 12% · 1,000만원 · 365일 = 120만원', () => {
    const res = calculateLegalInterest({
      principal: 10_000_000,
      days: 365,
      type: 'litigation',
    });
    expect(res.interestAmount).toBe(1_200_000);
  });

  it('[옵션 모듈] 2026.12 법정 전월세 전환율 연 5.25% 반영', () => {
    const res = calculateJeonseConversion({
      convertingDeposit: 120_000_000,
      currentDeposit: 100_000_000,
      currentMonthlyRent: 1_000_000,
    });
    expect(res.appliedRatePercent).toBe(5.25);
    expect(res.maxAdditionalMonthlyRent).toBe(525_000);
    expect(res.maxRenewalDeposit).toBe(105_000_000);
  });
});
