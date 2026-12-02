import React, { useMemo, useState } from 'react';
import { LEGAL_RATES_2026 } from '../constants/legalRates2026';
import { calculateLegalInterest, type LegalInterestType } from '../calculators/legalInterest';
import { formatKRW, parseNumberInput } from '../utils/format';
import { ResultSummaryCard } from './ResultSummaryCard';
import { LegalNotice } from './LegalNotice';

interface Props {
  onSaveRecord: (category: string, title: string, resultText: string, detailText: string) => void;
}

const RATE_KEYS = Object.keys(LEGAL_RATES_2026.interestRates) as LegalInterestType[];

export const LegalInterestForm: React.FC<Props> = ({ onSaveRecord }) => {
  const [principal, setPrincipal] = useState('10000000');
  const [days, setDays] = useState('90');
  const [rateType, setRateType] = useState<LegalInterestType>('litigation');

  const result = useMemo(
    () =>
      calculateLegalInterest({
        principal: parseNumberInput(principal),
        days: parseNumberInput(days),
        type: rateType,
      }),
    [principal, days, rateType],
  );

  return (
    <>
      <div className="field-group">
        <label className="field-label" htmlFor="li-type">적용 법정이율 구분</label>
        <select
          id="li-type"
          className="tds-select"
          value={rateType}
          onChange={(e) => setRateType(e.target.value as LegalInterestType)}
        >
          {RATE_KEYS.map((key) => {
            const item = LEGAL_RATES_2026.interestRates[key];
            return (
              <option key={key} value={key}>
                {item.label} (연 {Math.round(item.rate * 100)}%)
              </option>
            );
          })}
        </select>
      </div>

      <div className="segment-row">
        <div className="field-group">
          <label className="field-label" htmlFor="li-principal">원금</label>
          <div className="tds-input-wrap">
            <input
              id="li-principal"
              className="tds-input has-unit"
              inputMode="numeric"
              value={principal}
              onChange={(e) => setPrincipal(e.target.value)}
            />
            <span className="tds-input-unit">원</span>
          </div>
        </div>

        <div className="field-group">
          <label className="field-label" htmlFor="li-days">경과 일수</label>
          <div className="tds-input-wrap">
            <input
              id="li-days"
              className="tds-input has-unit"
              inputMode="numeric"
              value={days}
              onChange={(e) => setDays(e.target.value)}
            />
            <span className="tds-input-unit">일</span>
          </div>
        </div>
      </div>

      <ResultSummaryCard
        eyebrow={`${result.label} · 예상 이자`}
        mainValue={formatKRW(result.interestAmount)}
        rows={[
          { label: '적용 이율', value: `연 ${result.ratePercent}%` },
          { label: '원리금 합계', value: formatKRW(result.totalAmount) },
          { label: '1일 발생 이자', value: formatKRW(result.dailyInterest) },
        ]}
        note={`근거: ${result.basis}`}
        onSave={() =>
          onSaveRecord(
            '법정이자',
            `${result.label} · ${days}일`,
            formatKRW(result.interestAmount),
            `원리금 합계 ${formatKRW(result.totalAmount)}`,
          )
        }
      />

      <LegalNotice basisText="민법 연 5%, 상법 연 6%, 소송촉진특례법 지연손해금 연 12%, 이자제한법 최고이자율 및 미지급 임금·퇴직금 지연이자 연 20%를 365일 일할 계산해요." />
    </>
  );
};
