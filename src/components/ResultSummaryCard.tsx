import React from 'react';
import { Button } from '@toss/tds-mobile';

export interface ResultRowItem {
  label: string;
  value: string;
}

interface ResultSummaryCardProps {
  eyebrow: string;
  mainValue: string;
  rows: ResultRowItem[];
  tone?: 'highlight' | 'neutral' | 'warn';
  note?: string;
  onSave?: () => void;
  savedLabel?: string;
}

export const ResultSummaryCard: React.FC<ResultSummaryCardProps> = ({
  eyebrow,
  mainValue,
  rows,
  tone = 'highlight',
  note,
  onSave,
  savedLabel = '계산 기록 저장하기',
}) => {
  return (
    <section className={`result-card ${tone}`} aria-live="polite">
      <div>
        <div className="result-eyebrow">{eyebrow}</div>
        <div className="result-main-value">{mainValue}</div>
      </div>

      {rows.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {rows.map((row) => (
            <div className="result-row" key={row.label}>
              <span className="result-row-label">{row.label}</span>
              <span className="result-row-value">{row.value}</span>
            </div>
          ))}
        </div>
      )}

      {note && <div className="field-hint">{note}</div>}

      {onSave && (
        <div style={{ marginTop: 4 }}>
          {/*
           * 광고 사전 안내 (앱인토스 심사 요구 사항)
           * 저장을 누르면 전면 광고가 표시될 수 있어요. 누르기 전에 알 수 있도록 버튼 바로 위에 적어 둬요.
           * (3분 쿨다운으로 건너뛰는 경우도 있어 "표시될 수 있어요"로 적어요.)
           */}
          <p className="save-ad-notice">
            <span className="save-ad-badge">광고 안내</span>
            계산 기록을 저장하면 짧은 광고가 표시될 수 있어요.
          </p>
          <Button display="full" size="medium" variant="weak" onClick={onSave}>
            {savedLabel}
          </Button>
        </div>
      )}
    </section>
  );
};
