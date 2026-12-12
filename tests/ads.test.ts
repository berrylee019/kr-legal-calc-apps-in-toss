import { describe, expect, it } from 'vitest';
import { AD_GROUP_IDS, BANNER_SLOT_HEIGHT, INTERSTITIAL_COOLDOWN_MS } from '../src/config/ads';

describe('인앱 광고 설정', () => {
  it('환경변수가 없으면 콘솔에서 발급받은 실제(live) 광고 그룹 ID를 기본값으로 써요', () => {
    // 이 테스트는 VITE_TOSS_* 환경변수가 없는 상태(로컬·CI 기본)를 기준으로 해요.
    if (import.meta.env.VITE_TOSS_BANNER_AD_GROUP_ID || import.meta.env.VITE_TOSS_INTERSTITIAL_AD_GROUP_ID) {
      return;
    }
    expect(AD_GROUP_IDS.banner).toBe('ait.v2.live.963df7c2a1144842');
    expect(AD_GROUP_IDS.interstitial).toBe('ait.v2.live.a55b3236c46a4e74');
  });

  it('배너 높이와 전면 광고 쿨다운이 가이드 값으로 유지돼요', () => {
    expect(BANNER_SLOT_HEIGHT).toBe(102);
    expect(INTERSTITIAL_COOLDOWN_MS).toBeGreaterThanOrEqual(60 * 1000);
  });
});
