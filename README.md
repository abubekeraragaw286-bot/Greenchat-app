# GreenChat

Dark + green real-time chat app (Expo + Supabase). Email/password sign-up, people list, live 1-to-1 messaging.

The Supabase project `greenchat` is already created and the database schema (tables, Row Level Security, realtime) is already applied. `supabase.js` already holds the project URL and publishable key.

## Run

```
npm install
npx expo install --fix
npx expo start
```

Open with Expo Go (scan the QR code). Create two accounts (two phones, or one phone plus one emulator) and chat.

## Email confirmation

Supabase requires email confirmation by default. For quick testing, turn it off in the Supabase dashboard:
Authentication > Sign In / Providers > Email > disable "Confirm email".

## Build an APK with EAS

```
npm i -g eas-cli
eas login
eas build -p android --profile preview
```

The project ID in `app.json` already points to `@abubeker21s-team/chat`.
