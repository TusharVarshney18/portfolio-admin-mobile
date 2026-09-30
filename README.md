# Portfolio Admin (mobile)

A dark, glassmorphism admin app for the portfolio — view leads, assistant conversations, site analytics, and link clicks from your phone. Built with Expo (React Native) + expo-router, powered by the [`portfolio-1-Backend`](https://github.com/TusharVarshney18/portfolio-1-Backend) API.

## Features

- **Login** — JWT auth (stored in SecureStore)
- **Dashboard** — lead/views/clicks stats + 30-day traffic chart + recent leads
- **Leads** — search, filter read/unread, infinite scroll, detail with mark-read / note / reply / delete
- **Chats** — assistant conversation sessions + full transcripts
- **Stats** — page views, visitors, top pages, referrers, top clicks
- **Push notifications** — alert on new leads (Expo push)

## Stack

Expo SDK 57 · React Native 0.86 · expo-router · TypeScript · TanStack Query · Zustand · expo-secure-store · react-native-gifted-charts · expo-notifications

## Run

```bash
npm install
npx expo start
```

Then open on your device via Expo Go (`npx expo start --android`), or build an APK with EAS:

```bash
npm install -g eas-cli
eas build --platform android --profile preview
```

## Configuration

The API base URL is `https://portfolio-1-backend.vercel.app` (see `src/lib/api.ts`). Change it there if your backend is hosted elsewhere.
