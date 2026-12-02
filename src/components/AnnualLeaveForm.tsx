import React, { useMemo, useState } from 'react';
import { calculateAnnualLeave } from '../calculators/annualLeave';
import { formatKRW, parseNumberInput } from '../utils/format';
import { ResultSummaryCard } from './ResultSummaryCard';
import { LegalNotice } from './LegalNotice';

interface Props {
  onSaveRecord: (category: string, title: string, resultText: string, detailText: string) => void;
}

export const AnnualLeaveForm: React.FC<Props> = ({ onSaveRecord }) => {
  const [completedYears, setCompletedYears] = useState('3');
  const [monthsUnderYear, setMonthsUnderYear] = useState('6');
  const [attendance80, setAttendance80] = useState(true);
  const [unusedDays, setUnusedDays] = useState('5');
  const [monthlyOrdinaryWage, setMonthlyOrdinaryWage] = useState('3200000');

  const yearsNum = parseNumberInput(completedYears);

  const result = useMemo(
    () =>
      calculateAnnualLeave({
        completedYears: yearsNum,
        completedMonthsUnderYear: parseNumberInput(monthsUnderYear),
        attendance80OrMore: attendance80,
        unusedDays: parseNumberInput(unusedDays),
        monthlyOrdinaryWage: parseNumberInput(monthlyOrdinaryWage),
      }),
    [yearsNum, monthsUnderYear, attendance80, unusedDays, monthlyOrdinaryWage],
  );

  return (
    <>
      <div className="segment-row">
        <div className="field-group">
          <label className="field-label" htmlFor="al-years">만 근속연수</label>
          <div className="tds-input-wrap">
            <input
              id="al-years"
              className="tds-input has-unit"
              inputMode="numeric"
              value={completedYears}
              onChange={(e) => setCompletedYears(e.target.value)}
            />
            <span className="tds-input-unit">년</span>
          </div>
        </div>

        <div className="field-group">
          <label className="field-label" htmlFor="al-unused">미사용 연차 일수</label>
          <div className="tds-input-wrap">
            <input
              id="al-unused"
              className="tds-input has-unit"
              inputMode="decimal"
              value={unusedDays}
              onChange={(e) => setUnusedDays(e.target.value)}
            />
            <span className="tds-input-unit">일</span>
          </div>
        </div>
      </div>

      {yearsNum < 1 || !attendance80 ? (
        <div className="field-group">
          <label className="field-label" htmlFor="al-months">개근한 월 수 (최대 11개월)</label>
          <div className="tds-input-wrap">
            <input
              id="al-months"
              className="tds-input has-unit"
              inputMode="numeric"
              value={monthsUnderYear}
              onChange={(e) => setMonthsUnderYear(e.target.value)}
            />
            <span className="tds-input-unit">개월</span>
          </div>
        </div>
      ) : null}

      {yearsNum >= 1 && (
        <div className="field-group">
          <span className="field-label">전년도 출근율 80% 이상 여부</span>
          <div className="segment-row">
            <button
              type="button"
              className={`segment-btn ${attendance80 ? 'active' : ''}`}
              onClick={() => setAttendance80(true)}
            >
              80% 이상
            </button>
            <button
              type="button"
              className={`segment-btn ${!attendance80 ? 'active' : ''}`}
              onClick={() => setAttendance80(false)}
            >
              80% 미만
            </button>
          </div>
        </div>
      )}

      <div className="field-group">
        <label className="field-label" htmlFor="al-wage">월 통상임금 (기본급 + 고정수당)</label>
        <div className="tds-input-wrap">
          <input
            id="al-wage"
            className="tds-input has-unit"
            inputMode="numeric"
            value={monthlyOrdinaryWage}
            onChange={(e) => setMonthlyOrdinaryWage(e.target.value)}
          />
          <span className="tds-input-unit">원</span>
        </div>
        <span className="field-hint">주 40시간·월 209시간(1일 8시간) 기준으로 1일 통상임금을 계산해요.</span>
      </div>

      <ResultSummaryCard
        eyebrow={`법정 발생 연차 ${result.statutoryLeaveDays}일 · 예상 미사용수당`}
        mainValue={formatKRW(result.unusedLeaveAllowance)}
        rows={[
          { label: '발생 기준', value: result.basisNote },
          { label: '시간급 통상임금', value: formatKRW(result.hourlyOrdinaryWage) },
          { label: '1일 통상임금 (8시간)', value: formatKRW(result.dailyOrdinaryWage) },
        ]}
        note="상시 5인 미만 사업장은 연차 규정이 적용되지 않으며, 적법한 연차사용촉진 시 수당 지급 의무가 면제돼요."
        onSave={() =>
          onSaveRecord(
            '연차수당',
            `근속 ${yearsNum}년 · 미사용 ${unusedDays}일`,
            formatKRW(result.unusedLeaveAllowance),
            `발생 연차 ${result.statutoryLeaveDays}일`,
          )
        }
      />

      <LegalNotice basisText="근로기준법 제60조: 1년 미만은 1개월 개근 시 1일(최대 11일), 1년 이상 80% 출근 시 15일, 3년 이상은 매 2년마다 1일 가산(최대 25일)." />
    </>
  );
};
