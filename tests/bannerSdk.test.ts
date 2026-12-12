import { beforeEach, describe, expect, it, vi } from 'vitest';

const sdk = vi.hoisted(() => ({
  initializeBanner: vi.fn(),
  isSupported: vi.fn<() => boolean>(),
}));

vi.mock('@apps-in-toss/web-framework', () => ({
  Ads: {
    initializeBanner: Object.assign((options: unknown) => sdk.initializeBanner(options), {
      isSupported: sdk.isSupported,
    }),
    attachBanner: Object.assign(() => ({ destroy() {} }), { isSupported: sdk.isSupported }),
  },
}));

// bannerSdk는 브라우저 환경을 전제로 window.setTimeout을 써요. node 테스트 환경에서 window를 흉내 내요.
(globalThis as unknown as { window: unknown }).window = globalThis;

describe('배너 SDK 초기화 관리', () => {
  beforeEach(() => {
    vi.resetModules();
    sdk.initializeBanner.mockReset();
    sdk.isSupported.mockReset();
  });

  it('지원하지 않는 환경(일반 브라우저 등)에서는 초기화를 시도하지 않아요', async () => {
    sdk.isSupported.mockReturnValue(false);
    const { ensureBannerInitialized, isBannerSupported } = await import('../src/ads/bannerSdk');

    expect(isBannerSupported()).toBe(false);
    await expect(ensureBannerInitialized()).resolves.toBe(false);
    expect(sdk.initializeBanner).not.toHaveBeenCalled();
  });

  it('동시에 여러 번 호출해도 SDK 초기화는 한 번만 해요 (StrictMode 이중 실행 대비)', async () => {
    sdk.isSupported.mockReturnValue(true);
    sdk.initializeBanner.mockImplementation((options: { callbacks?: { onInitialized?: () => void } }) => {
      options.callbacks?.onInitialized?.();
    });

    const { ensureBannerInitialized } = await import('../src/ads/bannerSdk');

    const results = await Promise.all([ensureBannerInitialized(), ensureBannerInitialized(), ensureBannerInitialized()]);
    expect(results).toEqual([true, true, true]);
    expect(sdk.initializeBanner).toHaveBeenCalledTimes(1);
  });

  it('초기화에 실패하면 false를 돌려주고 다시 시도하지 않아요', async () => {
    sdk.isSupported.mockReturnValue(true);
    sdk.initializeBanner.mockImplementation((options: { callbacks?: { onInitializationFailed?: (error: Error) => void } }) => {
      options.callbacks?.onInitializationFailed?.(new Error('init failed'));
    });

    const { ensureBannerInitialized } = await import('../src/ads/bannerSdk');
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});

    await expect(ensureBannerInitialized()).resolves.toBe(false);
    await expect(ensureBannerInitialized()).resolves.toBe(false);
    expect(sdk.initializeBanner).toHaveBeenCalledTimes(1);
    warn.mockRestore();
  });
});
