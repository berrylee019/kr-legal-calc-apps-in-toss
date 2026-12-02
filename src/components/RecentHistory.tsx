import React from 'react';
import type { CalcHistoryItem } from '../utils/storage';

interface RecentHistoryProps {
  items: CalcHistoryItem[];
  onClear: () => void;
}

export const RecentHistory: React.FC<RecentHistoryProps> = ({ items, onClear }) => {
  if (items.length === 0) return null;

  return (
    <section className="history-section">
      <div className="history-header">
        <h2 className="history-title">최근 계산 기록</h2>
        <button type="button" className="history-clear" onClick={onClear}>
          전체 삭제
        </button>
      </div>
      <div className="history-list">
        {items.map((item) => (
          <div className="history-item" key={item.id}>
            <div>
              <div className="history-item-meta">
                {item.category} · {item.createdAt}
              </div>
              <div className="history-item-title">{item.title}</div>
              <div className="history-item-meta">{item.detailText}</div>
            </div>
            <div className="history-item-result">{item.resultText}</div>
          </div>
        ))}
      </div>
    </section>
  );
};
