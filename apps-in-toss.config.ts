import { defineConfig } from '@apps-in-toss/web-framework/config';

/**
 * 앱인토스 SDK 3.x 공식 설정 파일 (기존 granite.config.ts 대체)
 * - appName은 앱인토스 콘솔에 등록한 고유 appName과 정확히 일치해야 해요.
 * - 브랜드명·아이콘은 콘솔에서 관리해요.
 */
export default defineConfig({
  appName: 'kr-legal-calc',
  webView: {
    bounces: true,
    pullToRefreshEnabled: false,
    overScrollMode: 'content',
  },
  navigationBar: {
    withBackButton: true,
    withHomeButton: false,
    withTitle: true,
    transparentBackground: false,
    theme: 'light',
  },
  permissions: [],
  webBundleDir: 'dist',
});
