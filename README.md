# 한국 생활 법정 계산기 (앱인토스 SDK 3.x · React + Vite + TDS)

앱인토스 개발자센터의 **SDK 3.x** 및 **TDS Mobile(`@toss/tds-mobile`, `@toss/tds-mobile-ait`)** 공식 방식으로 구성한 생활 법정 계산기 미니앱 프로젝트예요.

## 포함된 계산기 (2026년 12월 법정 기준)
1. **퇴직금 계산기** — 근로자퇴직급여 보장법 제8조 (1일 평균임금 vs 통상임금 하회 보정)
2. **연차·연차수당 계산기** — 근로기준법 제60조 (1년 미만 최대 11일, 1년 이상 15~25일)
3. **실업급여(구직급여) 계산기** — 2026년 1일 상한 **68,100원** · 8시간 하한 **66,048원** · 소정급여일수표 반영
4. **주휴수당·최저임금 계산기** — 2026년 최저시급 **10,320원** (주 40시간 주휴수당 **82,560원**)
5. **법정이자·지연손해금 계산기** — 민법 5% · 상법 6% · 소송촉진법 12% · 이자제한법/임금체불 20%
- *(참고)* 전월세 전환율 계산기(`src/calculators/jeonseOptional.ts`, 2026.12 기준 연 5.25%)는 앱인토스의 **부동산 한시적 출시 불가** 정책을 피하기 위해 기본 탭에서 제외해 두었어요.

## 빠른 시작 (로컬 실행 & 빌드)
```bash
# 1. 의존성 설치
npm install

# 2. 단위 테스트 실행
npm test

# 3. 로컬 브라우저 개발 서버 실행 (@apps-in-toss/devtools로 API 모킹)
npm run dev

# 4. 프로덕션 빌드 (.ait 번들 생성)
npm run build
```

## 콘솔 등록 및 출시 절차
1. `apps-in-toss.config.ts`의 `appName`을 앱인토스 콘솔에 등록한 고유 `appName`과 동일하게 맞춰 주세요.
2. `npm run build` 실행 후 생성된 `<appName>.ait` 파일을 콘솔에 업로드하거나, 콘솔 API 키를 발급받아 `npx ait deploy --api-key <API키>`로 업로드하세요.
3. 실제 토스 앱에서 콘솔 QR 코드(`intoss-private://`)로 최소 1회 이상 테스트한 뒤 `검토 요청하기`를 눌러 주세요.

## 인앱 광고 (앱인토스 통합 광고 SDK · `Ads` 도메인)

`@apps-in-toss/web-framework` 3.13.0부터 추가된 통합 광고 API(`Ads.initializeBanner`, `Ads.attachBanner`, `Ads.loadFullScreenAd`, `Ads.showFullScreenAd`)로 연동했어요. (`TossAds`·`GoogleAdMob`·함수형 `loadFullScreenAd`는 deprecated라 쓰지 않아요.)

### 배치
- **배너(리스트형)**: 메인 화면 콘텐츠 맨 아래, SafeArea 여백 바로 위에 배치 (`src/components/AdBanner.tsx`). 컨테이너는 가이드대로 폭 100%·높이 102px이고 안쪽은 비워 둬요.
- **전면형**: `계산 기록 저장`(`handleSaveRecord`)이 끝난 뒤에만 노출해요. 최소 간격 3분, 한 번에 하나만 로드·노출하고, 저장·계산 기능은 광고를 기다리지 않아요.

### 광고 그룹 ID 바꾸는 방법 (한 곳만 고치면 돼요)
광고 그룹 ID는 `src/config/ads.ts` 한 파일에서만 관리해요.

| 구분 | 환경변수 | 기본값(실제 운영 광고 그룹 ID) |
| --- | --- | --- |
| 배너(리스트형) | `VITE_TOSS_BANNER_AD_GROUP_ID` | `ait.v2.live.963df7c2a1144842` |
| 전면형 | `VITE_TOSS_INTERSTITIAL_AD_GROUP_ID` | `ait.v2.live.a55b3236c46a4e74` |

콘솔에서 발급받은 실제 ID를 `src/config/ads.ts`의 기본값으로 넣어 두었어요. 다른 ID로 바꿔야 하면 ① `.env.local`에 위 환경변수를 넣고 다시 빌드하거나, ② `src/config/ads.ts`의 기본값 문자열만 바꾸면 돼요. **실제 ID로는 테스트하지 마세요**(광고 운영 정책 위반으로 제재될 수 있어요).

### 안정성 처리
- 모든 광고 호출 전에 `isSupported()`로 지원 여부를 먼저 확인해요. 미지원 환경(일반 브라우저·낮은 토스 앱 버전)에서는 조용히 건너뛰어요.
- 배너: SDK 초기화는 앱당 한 번만(중복 호출 방지), 초기화 실패·`onNoFill`·`onAdFailedToRender`(1005 포함)·10초 무응답이면 영역을 숨겨 빈 박스가 남지 않아요.
- 전면: `onError`(1003·1005·네트워크), `failedToShow`를 모두 처리하고, 1005를 받으면 그 세션에서는 다시 요청하지 않아요.
- 언마운트 시 배너 `destroy()`와 모든 구독 해제 함수를 호출해요.

### 로컬 검증
```bash
npx tsc --noEmit     # 타입체크
npm test             # 단위 테스트 (광고 설정·배너 초기화 관리 포함)
npx vite build       # 프로덕션 웹 빌드
npx ait build        # .ait 번들 생성 (로그인 없이 로컬에서 동작)
```

## 공식 참고 문서
- [서비스 오픈 정책 | 앱인토스 개발자센터](https://developers-apps-in-toss.toss.im/guide)
- [비게임 출시 가이드](https://developers-apps-in-toss.toss.im/checklist/app-nongame)
- [v3 SDK 문서](https://developers-apps-in-toss.toss.im/documentation/sdk/v3)
- [TDS Mobile 시작하기](https://tossmini-docs.toss.im/tds-mobile/start/)
- [토스 앱에 노출하기 (추천·부스팅 미니앱)](https://developers-apps-in-toss.toss.im/guide/exposure)
- [인앱 광고 가이드 (자연 유입 500명 기준)](https://developers-apps-in-toss.toss.im/guide/monetization/in-app-ad)
