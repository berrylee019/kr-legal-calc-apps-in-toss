import React, { useMemo, useState } from 'react';
import { calculateUnemployment, type InsuredPeriodBand } from '../calculators/unemployment';
import { formatKRW, parseNumberInput } from '../utils/format';
import { ResultSummaryCard } from './ResultSummaryCard';
import { LegalNotice } from './LegalNotice';

interface Props {
  onSaveRecord: (category: string, title: string, resultText: string, detailText: string) => void;
}

const PERIOD_OPTIONS: { value: InsuredPeriodBand; label: string }[] = [
  { value: 'under1', label: '1년 미만' },
  { value: '1to3', label: '1년 이상 ~ 3년 미만' },
  { value: '3to5', label: '3년 이상 ~ 5년 미만' },
  { value: '5to10', label: '5년 이상 ~ 10년 미만' },
  { value: '10plus', label: '10년 이상' },
];

export const UnemploymentForm: React.FC<Props> = ({ onSaveRecord }) => {
  const [isAge50OrDisabled, setIsAge50OrDisabled] = useState(false);
  const [insuredPeriod, setInsuredPeriod] = useState<InsuredPeriodBand>('3to5');
  const [monthlyWage, setMonthlyWage] = useState('3500000');
  const [dailyWorkHours, setDailyWorkHours] = useState('8');

  const result = useMemo(
    () =>
      calculateUnemployment({
        isAge50OrDisabled,
        insuredPeriod,
        monthlyAverageWage: parseNumberInput(monthlyWage),
        dailyWorkHours: parseNumberInput(dailyWorkHours) || 8,
      }),
    [isAge50OrDisabled, insuredPeriod, monthlyWage, dailyWorkHours],
  );

  const capLabel =
    result.capApplied === 'upper'
      ? '2026년 1일 상한액(68,100원) 적용'
      : result.capApplied === 'lower'
        ? `2026년 1일 하한액(${formatKRW(result.dailyLowerLimit)}) 적용`
        : '평균임금의 60% 그대로 적용';

  return (
    <>
      <div className="field-group">
        <span className="field-label">이직일 기준 연령 · 장애인 여부</span>
        <div className="segment-row">
          <button
            type="button"
            className={`segment-btn ${!isAge50OrDisabled ? 'active' : ''}`}
            onClick={() => setIsAge50OrDisabled(false)}
          >
            만 50세 미만
          </button>
          <button
            type="button"
            className={`segment-btn ${isAge50OrDisabled ? 'active' : ''}`}
            onClick={() => setIsAge50OrDisabled(true)}
          >
            만 50세 이상·장애인
          </button>
        </div>
      </div>

      <div className="field-group">
        <label className="field-label" htmlFor="ue-period">고용보험 가입기간</label>
        <select
          id="ue-period"
          className="tds-select"
          value={insuredPeriod}
          onChange={(e) => setInsuredPeriod(e.target.value as InsuredPeriodBand)}
        >
          {PERIOD_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      <div className="segment-row">
        <div className="field-group">
          <label className="field-label" htmlFor="ue-wage">이직 전 월평균 급여</label>
          <div className="tds-input-wrap">
            <input
              id="ue-wage"
              className="tds-input has-unit"
              inputMode="numeric"
              value={monthlyWage}
              onChange={(e) => setMonthlyWage(e.target.value)}
            />
            <span className="tds-input-unit">원</span>
          </div>
        </div>
        <div className="field-group">
          <label className="field-label" htmlFor="ue-hours">1일 소정근로시간</label>
          <div className="tds-input-wrap">
            <input
              id="ue-hours"
              className="tds-input has-unit"
              inputMode="numeric"
              value={dailyWorkHours}
              onChange={(e) => setDailyWorkHours(e.target.value)}
            />
            <span className="tds-input-unit">시간</span>
          </div>
        </div>
      </div>

      <ResultSummaryCard
        eyebrow={`총 예상 구직급여 (${result.benefitDays}일)`}
        mainValue={formatKRW(result.totalEstimatedBenefit)}
        rows={[
          { label: '1일 구직급여액', value: formatKRW(result.dailyBenefitApplied) },
          { label: '30일 기준 예상 월액', value: formatKRW(result.estimatedMonthly30Days) },
          { label: '소정급여일수', value: `${result.benefitDays}일` },
          { label: '상·하한 적용', value: capLabel },
        ]}
        onSave={() =>
          onSaveRecord(
            '실업급여',
            `${result.benefitDays}일 · 1일 ${formatKRW(result.dailyBenefitApplied)}`,
            formatKRW(result.totalEstimatedBenefit),
            capLabel,
          )
        }
      />

      <LegalNotice basisText="고용보험법 제46조·시행령 제68조(2026.1.1 시행): 이직 전 평균임금의 60%를 지급하며, 2026년 1일 상한액은 68,100원, 8시간 기준 하한액은 66,048원이에요." />
    </>
  );
};
