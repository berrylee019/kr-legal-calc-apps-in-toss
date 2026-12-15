import { useEffect, useState } from 'react';
import { SafeArea } from '@apps-in-toss/web-framework';
import { Badge } from '@toss/tds-mobile';
import { SeveranceForm } from './components/SeveranceForm';
import { AnnualLeaveForm } from './components/AnnualLeaveForm';
import { UnemploymentForm } from './components/UnemploymentForm';
import { WeeklyHolidayForm } from './components/WeeklyHolidayForm';
import { LegalInterestForm } from './components/LegalInterestForm';
import { RecentHistory } from './components/RecentHistory';
import { AdBanner } from './components/AdBanner';
import { HomeScreenShareCard } from './components/HomeScreenShareCard';
import { clearHistory, loadHistory, saveHistoryItem, type CalcHistoryItem } from './utils/storage';
import { useFullScreenAd } from './ads/useFullScreenAd';
import { AD_GROUP_IDS, BANNER_SLOT_HEIGHT } from './config/ads';
import { scheduleReviewOnce, trackEvent } from './analytics/tossGrowth';

type CalcTab = 'severance' | 'annualLeave' | 'unemployment' | 'weeklyHoliday' | 'legalInterest';

const TABS: { id: CalcTab; label: string; subtitle: string }[] = [
  { id: 'severance', label: '퇴직금', subtitle: '근로자퇴직급여 보장법 기준 세전 퇴직금을 계산해요' },
  { id: 'annualLeave', label: '연차·수당', subtitle: '근속연수별 발생 연차와 미사용수당을 확인해요' },
  { id: 'unemployment', label: '실업급여', subtitle: '2026년 상·하한액 기준 예상 구직급여를 계산해요' },
  { id: 'weeklyHoliday', label: '주휴수당', subtitle: '2026년 최저시급(10,320원) 기준 주휴수당을 계산해요' },
  { id: 'legalInterest', label: '법정이자', subtitle: '민사·상사·소송촉진법·임금체불 지연이자를 계산해요' },
];

export function App() {
  const [activeTab, setActiveTab] = useState<CalcTab>('severance');
  const [bottomInset, setBottomInset] = useState(20);
  const [history, setHistory] = useState<CalcHistoryItem[]>([]);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  // 하단 배너가 실제로 그려졌는지: 토스트를 배너 위로 올려 겹침을 막는 데만 써요.
  const [bannerVisible, setBannerVisible] = useState(false);

  // 전면형 광고: 계산 기록 저장이 끝난 뒤에만, 쿨다운(3분) 안에서 한 번만 조용히 노출해요.
  const { show: showInterstitialAd } = useFullScreenAd({ adGroupId: AD_GROUP_IDS.interstitial });

  // 앱인토스 재진입 시 이전 계산 기록 복원 (비게임 출시 체크리스트: 데이터 유지)
  useEffect(() => {
    setHistory(loadHistory());
  }, []);

  // 앱인토스 SDK 3.x SafeArea 하단 여백 적용 (일반 브라우저 fallback 포함)
  useEffect(() => {
    let unsubscribe: (() => void) | undefined;
    try {
      const current = SafeArea.get();
      if (current && typeof current.bottom === 'number') {
        setBottomInset(Math.max(20, current.bottom));
      }
      if (typeof SafeArea.subscribe === 'function') {
        unsubscribe = SafeArea.subscribe({
          onEvent: (insets) => {
            if (insets && typeof insets.bottom === 'number') {
              setBottomInset(Math.max(20, insets.bottom));
            }
          },
        });
      }
    } catch {
      setBottomInset(20);
    }
    return () => {
      if (typeof unsubscribe === 'function') unsubscribe();
    };
  }, []);

  const handleSaveRecord = (category: string, title: string, resultText: string, detailText: string) => {
    const updated = saveHistoryItem({ category, title, resultText, detailText });
    setHistory(updated);
    setToastMsg('계산 기록을 저장했어요.');
    window.setTimeout(() => setToastMsg(null), 2000);
    // 핵심 지표: 어떤 계산기를 끝까지 썼는지만 남겨요. (입력값·결과 금액은 보내지 않아요)
    trackEvent('calc_completed', { calc_type: activeTab });
    // 리뷰 요청은 전면 광고가 뜨는 이 순간을 피해 잠깐 뒤에, 세션에 한 번만 시도해요.
    scheduleReviewOnce('calc_completed');
    // 저장은 이미 끝났고, 광고는 기다리지 않는 fire-and-forget이에요.
    // 광고가 없거나 실패해도 기록 저장·계산 기능은 그대로 동작해요.
    showInterstitialAd();
  };

  const handleClearHistory = () => {
    clearHistory();
    setHistory([]);
  };

  const currentMeta = TABS.find((t) => t.id === activeTab) ?? TABS[0];

  return (
    <div className="app-shell" style={{ paddingBottom: bottomInset }}>
      {/* 앱인토스 기본 네비게이션 바가 상단에 표시되므로 중복 뒤로가기 버튼을 두지 않아요 */}
      <header className="page-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
          <Badge size="small" color="blue" variant="weak">
            2026년 법정 기준
          </Badge>
        </div>
        <h1 className="page-title">{currentMeta.label} 계산기</h1>
        <p className="page-subtitle">{currentMeta.subtitle}</p>
      </header>

      <nav className="tab-scroll" aria-label="계산기 종류 선택">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={`tab-chip ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      <main className="page-content">
        {activeTab === 'severance' && <SeveranceForm onSaveRecord={handleSaveRecord} />}
        {activeTab === 'annualLeave' && <AnnualLeaveForm onSaveRecord={handleSaveRecord} />}
        {activeTab === 'unemployment' && <UnemploymentForm onSaveRecord={handleSaveRecord} />}
        {activeTab === 'weeklyHoliday' && <WeeklyHolidayForm onSaveRecord={handleSaveRecord} />}
        {activeTab === 'legalInterest' && <LegalInterestForm onSaveRecord={handleSaveRecord} />}

        <RecentHistory items={history} onClear={handleClearHistory} />

        {/* 홈 화면 추가·공유 안내: 결과를 본 뒤 자연스럽게 지나가는 콘텐츠 맨 아래에 둡니다. */}
        <HomeScreenShareCard />
      </main>

      {/* 배너 광고: 콘텐츠 맨 아래, SafeArea 여백(앱 셸 paddingBottom) 위쪽 */}
      <AdBanner onVisibilityChange={setBannerVisible} />

      {toastMsg && (
        <div
          role="status"
          style={{
            position: 'fixed',
            // 토스트는 화면 맨 아래에 고정돼요. 하단 배너와 겹치지 않도록 배너 높이만큼 올려요.
            bottom: `calc(${Math.max(24, bottomInset + 8)}px + ${bannerVisible ? BANNER_SLOT_HEIGHT : 0}px)`,
            left: '50%',
            transform: 'translateX(-50%)',
            background: 'rgba(25, 31, 40, 0.92)',
            color: '#fff',
            padding: '10px 16px',
            borderRadius: 12,
            fontSize: 13,
            fontWeight: 600,
            zIndex: 100,
            maxWidth: 'calc(100% - 32px)',
            textAlign: 'center',
          }}
        >
          {toastMsg}
        </div>
      )}
    </div>
  );
}

export default App;
