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
          <Button display="full" size="medium" variant="weak" onClick={onSave}>
            {savedLabel}
          </Button>
        </div>
      )}
    </section>
  );
};
