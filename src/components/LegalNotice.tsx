import React from 'react';
import { LEGAL_RATES_2026 } from '../constants/legalRates2026';

interface LegalNoticeProps {
  basisText: string;
}

export const LegalNotice: React.FC<LegalNoticeProps> = ({ basisText }) => {
  return (
    <aside className="legal-notice">
      <strong style={{ color: '#4E5968' }}>법령 기준 ({LEGAL_RATES_2026.lastVerifiedDate} 확인)</strong>
      <div style={{ marginTop: 4 }}>{basisText}</div>
      <div style={{ marginTop: 4 }}>
        계산 결과는 법정 기준에 따른 참고용 예상액이에요. 실제 지급액은 취업규칙·단체협약·세금 및 4대보험 공제에 따라 달라질 수 있어요.
      </div>
    </aside>
  );
};
