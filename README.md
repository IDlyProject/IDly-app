# 아이들리 앱

구독을 가장 싸게 쓰는 방법. Expo(React Native)로 만든 모바일 앱의 프론트엔드입니다.

## 실행

```
npm install
npx expo start
```

터미널의 QR을 휴대폰으로 찍거나 `w`를 누르면 웹으로 열립니다.

## 구조

- `src/app` 화면 (expo-router)
- `src/components` 공용 컴포넌트
- `src/data` 구독, 에이전트, 스토어 데이터와 앱 상태

로그인, 메일 분석, 절약 계산은 백엔드를 붙이기 전의 임시 동작이고 가격과 혜택도 임시 데이터입니다.

## 웹 배포

`main`에 푸시하면 GitHub Actions가 EAS Hosting에 배포합니다. 저장소 시크릿에 `EXPO_TOKEN`이 있어야 합니다.
