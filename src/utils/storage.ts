export interface CalcHistoryItem {
  id: string;
  category: string;
  title: string;
  resultText: string;
  detailText: string;
  createdAt: string;
}

const STORAGE_KEY = 'kr_legal_calc_history_v1';
const MAX_HISTORY = 15;

export function loadHistory(): CalcHistoryItem[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveHistoryItem(item: Omit<CalcHistoryItem, 'id' | 'createdAt'>): CalcHistoryItem[] {
  const existing = loadHistory();
  const next: CalcHistoryItem = {
    ...item,
    id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    createdAt: new Date().toLocaleString('ko-KR', {
      month: 'numeric',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }),
  };
  const updated = [next, ...existing].slice(0, MAX_HISTORY);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // 저장 공간 제한 시 무시
  }
  return updated;
}

export function clearHistory(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // 무시
  }
}
