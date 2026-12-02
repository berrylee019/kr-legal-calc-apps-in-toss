import React, { useMemo, useState } from 'react';
import { calculateSeverance } from '../calculators/severance';
import { diffDaysInclusive, formatKRW, parseNumberInput } from '../utils/format';
import { ResultSummaryCard } from './ResultSummaryCard';
import { LegalNotice } from './LegalNotice';

interface Props {
  onSaveRecord: (category: string, title: string, resultText: string, detailText: string) => void;
}

export const SeveranceForm: React.FC<Props> = ({ onSaveRecord }) => {
  const [startDate, setStartDate] = useState('2023-01-02');
  const [endDate, setEndDate] = useState('2026-12-01');
  const [recent3MonthsWage, setRecent3MonthsWage] = useState('10500000');
  const [recent3MonthsDays, setRecent3MonthsDays] = useState('91');
  const [annualBonus, setAnnualBonus] = useState('0');
  const [unusedLeavePay, setUnusedLeavePay] = useState('0');
  const [dailyOrdinaryWage, setDailyOrdinaryWage] = useState('0');

  const tenureDays = useMemo(() => diffDaysInclusive(startDate, endDate), [startDate, endDate]);

  const result = useMemo(
    () =>
      calculateSeverance({
        tenureDays,
        recent3MonthsWage: parseNumberInput(recent3MonthsWage),
        recent3MonthsDays: parseNumberInput(recent3MonthsDays) || 91,
        annualBonus: parseNumberInput(annualBonus),
        unusedAnnualLeaveAllowance: parseNumberInput(unusedLeavePay),
        dailyOrdinaryWage: parseNumberInput(dailyOrdinaryWage),
      }),
    [tenureDays, recent3MonthsWage, recent3MonthsDays, annualBonus, unusedLeavePay, dailyOrdinaryWage],
  );

  return (
    <>
      <div className="segment-row">
        <div className="field-group">
          <label className="field-label" htmlFor="sev-start">입사일</label>
          <input
            id="sev-start"
            className="tds-input"
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
        </div>
        <div className="field-group">
          <label className="field-label" htmlFor="sev-end">퇴사일</label>
          <input
            id="sev-end"
            className="tds-input"
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
          />
        </div>
      </div>

      <div className="field-group">
        <label className="field-label" htmlFor="sev-3m">퇴직 전 3개월 세전 급여 합계</label>
        <div className="tds-input-wrap">
          <input
            id="sev-3m"
            className="tds-input has-unit"
            inputMode="numeric"
            value={recent3MonthsWage}
            onChange={(e) => setRecent3MonthsWage(e.target.value)}
            placeholder="예: 10500000"
          />
          <span className="tds-input-unit">원</span>
        </div>
      </div>

      <div className="segment-row">
        <div className="field-group">
          <label className="field-label" htmlFor="sev-days">최근 3개월 일수</label>
          <div className="tds-input-wrap">
            <input
              id="sev-days"
              className="tds-input has-unit"
              inputMode="numeric"
              value={recent3MonthsDays}
              onChange={(e) => setRecent3MonthsDays(e.target.value)}
            />
            <span className="tds-input-unit">일</span>
          </div>
        </div>
        <div className="field-group">
          <label className="field-label" htmlFor="sev-bonus">연간 상여금 (선택)</label>
          <div className="tds-input-wrap">
            <input
              id="sev-bonus"
              className="tds-input has-unit"
              inputMode="numeric"
              value={annualBonus}
              onChange={(e) => setAnnualBonus(e.target.value)}
            />
            <span className="tds-input-unit">원</span>
          </div>
        </div>
      </div>

      <div className="segment-row">
        <div className="field-group">
          <label className="field-label" htmlFor="sev-leave">연차수당 (선택)</label>
          <div className="tds-input-wrap">
            <input
              id="sev-leave"
              className="tds-input has-unit"
              inputMode="numeric"
              value={unusedLeavePay}
              onChange={(e) => setUnusedLeavePay(e.target.value)}
            />
            <span className="tds-input-unit">원</span>
          </div>
        </div>
        <div className="field-group">
          <label className="field-label" htmlFor="sev-ord">1일 통상임금 (선택)</label>
          <div className="tds-input-wrap">
            <input
              id="sev-ord"
              className="tds-input has-unit"
              inputMode="numeric"
              value={dailyOrdinaryWage}
              onChange={(e) => setDailyOrdinaryWage(e.target.value)}
            />
            <span className="tds-input-unit">원</span>
          </div>
        </div>
      </div>

      {result.eligible ? (
        <ResultSummaryCard
          eyebrow="예상 세전 퇴직금"
          mainValue={formatKRW(result.estimatedSeverancePay)}
          rows={[
            { label: '총 재직일수', value: `${tenureDays.toLocaleString('ko-KR')}일` },
            { label: '산정 3개월 임금총액', value: formatKRW(result.threeMonthTotalWageWithAdditions) },
            {
              label: result.ordinaryWageApplied ? '적용 1일 임금 (통상임금 보정)' : '1일 평균임금',
              value: formatKRW(result.appliedDailyWage),
            },
          ]}
          note="퇴직 후 14일 이내 미지급 시 근로기준법 제37조에 따라 연 20% 지연이자가 적용돼요."
          onSave={() =>
            onSaveRecord(
              '퇴직금',
              `재직 ${tenureDays.toLocaleString('ko-KR')}일 기준`,
              formatKRW(result.estimatedSeverancePay),
              `1일 임금 ${formatKRW(result.appliedDailyWage)}`,
            )
          }
        />
      ) : (
        <ResultSummaryCard
          eyebrow="지급 요건 확인"
          mainValue="지급 대상 아님"
          tone="warn"
          rows={[{ label: '현재 재직일수', value: `${tenureDays.toLocaleString('ko-KR')}일` }]}
          note={result.reason}
        />
      )}

      <LegalNotice basisText="근로자퇴직급여 보장법 제8조: 1년 이상 계속근로(주 15시간 이상) 시 1년에 대하여 30일분 이상의 평균임금 지급. 1일 평균임금이 통상임금보다 적으면 통상임금을 적용해요." />
    </>
  );
};
