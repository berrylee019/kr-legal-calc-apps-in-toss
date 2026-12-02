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

## 공식 참고 문서
- [서비스 오픈 정책 | 앱인토스 개발자센터](https://developers-apps-in-toss.toss.im/guide)
- [비게임 출시 가이드](https://developers-apps-in-toss.toss.im/checklist/app-nongame)
- [v3 SDK 문서](https://developers-apps-in-toss.toss.im/documentation/sdk/v3)
- [TDS Mobile 시작하기](https://tossmini-docs.toss.im/tds-mobile/start/)
- [토스 앱에 노출하기 (추천·부스팅 미니앱)](https://developers-apps-in-toss.toss.im/guide/exposure)
- [인앱 광고 가이드 (자연 유입 500명 기준)](https://developers-apps-in-toss.toss.im/guide/monetization/in-app-ad)
