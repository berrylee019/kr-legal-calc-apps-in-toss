import React, { useMemo, useState } from 'react';
import { LEGAL_RATES_2026 } from '../constants/legalRates2026';
import { calculateWeeklyHoliday } from '../calculators/weeklyHoliday';
import { formatKRW, parseNumberInput } from '../utils/format';
import { ResultSummaryCard } from './ResultSummaryCard';
import { LegalNotice } from './LegalNotice';

interface Props {
  onSaveRecord: (category: string, title: string, resultText: string, detailText: string) => void;
}

export const WeeklyHolidayForm: React.FC<Props> = ({ onSaveRecord }) => {
  const [hourlyWage, setHourlyWage] = useState(String(LEGAL_RATES_2026.minWageHourly));
  const [weeklyHours, setWeeklyHours] = useState('40');
  const [perfectAttendance, setPerfectAttendance] = useState(true);

  const result = useMemo(
    () =>
      calculateWeeklyHoliday({
        hourlyWage: parseNumberInput(hourlyWage),
        weeklyHours: parseNumberInput(weeklyHours),
        perfectAttendance,
      }),
    [hourlyWage, weeklyHours, perfectAttendance],
  );

  return (
    <>
      <div className="segment-row">
        <div className="field-group">
          <label className="field-label" htmlFor="wh-wage">시급 (2026 최저 10,320원)</label>
          <div className="tds-input-wrap">
            <input
              id="wh-wage"
              className="tds-input has-unit"
              inputMode="numeric"
              value={hourlyWage}
              onChange={(e) => setHourlyWage(e.target.value)}
            />
            <span className="tds-input-unit">원</span>
          </div>
        </div>

        <div className="field-group">
          <label className="field-label" htmlFor="wh-hours">1주 소정근로시간</label>
          <div className="tds-input-wrap">
            <input
              id="wh-hours"
              className="tds-input has-unit"
              inputMode="decimal"
              value={weeklyHours}
              onChange={(e) => setWeeklyHours(e.target.value)}
            />
            <span className="tds-input-unit">시간</span>
          </div>
        </div>
      </div>

      <div className="field-group">
        <span className="field-label">해당 주 소정근로일 개근 여부</span>
        <div className="segment-row">
          <button
            type="button"
            className={`segment-btn ${perfectAttendance ? 'active' : ''}`}
            onClick={() => setPerfectAttendance(true)}
          >
            개근했어요
          </button>
          <button
            type="button"
            className={`segment-btn ${!perfectAttendance ? 'active' : ''}`}
            onClick={() => setPerfectAttendance(false)}
          >
            결근이 있어요
          </button>
        </div>
      </div>

      <ResultSummaryCard
        eyebrow={result.eligible ? '1주 예상 주휴수당' : '주휴수당 미발생'}
        mainValue={formatKRW(result.weeklyHolidayPay)}
        tone={result.eligible && !result.isBelowMinWage ? 'highlight' : 'warn'}
        rows={[
          { label: '주휴 인정 시간', value: `${result.weeklyHolidayHours}시간` },
          { label: '주급 (기본급 + 주휴수당)', value: formatKRW(result.weeklyTotalPay) },
          { label: '월 환산 예상액 (×4.345주)', value: formatKRW(result.estimatedMonthlyPay) },
        ]}
        note={
          result.isBelowMinWage
            ? `입력하신 시급이 2026년 최저시급(${formatKRW(LEGAL_RATES_2026.minWageHourly)})보다 낮아요.`
            : result.reason
        }
        onSave={() =>
          onSaveRecord(
            '주휴수당',
            `시급 ${formatKRW(parseNumberInput(hourlyWage))} · 주 ${weeklyHours}시간`,
            formatKRW(result.weeklyHolidayPay),
            `주급 합계 ${formatKRW(result.weeklyTotalPay)}`,
          )
        }
      />

      <LegalNotice basisText="2026년 최저임금은 시급 10,320원(주 40시간·월 209시간 기준 2,156,880원)이에요. 1주 소정근로시간 15시간 이상·개근·근로관계 유지 요건을 모두 충족하면 주휴수당이 발생해요." />
    </>
  );
};
