# RiskScope frontend (React)

Short health checks with one shared profile. React rewrite of the Angular **Health-Risk-Assessment** app;
see **COMPARISON.md** for the Angular → React map and everything that changed.

## Run it

The app needs the Spring Boot backend in `../backend` (see its README), which stores accounts, profiles,
answers and results in PostgreSQL. Start the backend first, then:

```bash
npm install      # once
npm run dev      # http://localhost:5173  (requests to /api are forwarded to the backend on :8080)
npm test         # Vitest: scoring, units, tips, reminders, translations, NumberInput, login page
npm run build    # type-check + production build into dist/
npm run preview  # serves dist/ (the service worker, install and offline only run in this build)
npm run format   # Prettier
```

Requires Node 20.19+ or 22.12+ (Vite 7).

## Stack

- React 19 + TypeScript, Vite 7, React Router 7
- react-i18next for English and Albanian
- SCSS: CSS Modules per component, plus global tokens and base styles in `src/styles/`
- Inter, self-hosted via `@fontsource-variable/inter` (works offline, no request to Google)
- Vitest + React Testing Library
- State is plain `useState` / Context, on purpose

## Pages

| URL                 | Page                                                                        |
| ------------------- | --------------------------------------------------------------------------- |
| `/login`            | Sign in / create account (EN/SHQ and theme switch top right)                |
| `/`                 | Home: reminders, one row per check with a round risk meter, profile summary |
| `/history`          | Better or worse over time: a chart per check, time range, delete results    |
| `/plan`             | Exercise and diet tips picked from your results (`utils/plan.ts`)           |
| `/profile`          | Shared profile (age, sex, weight/height, smoking)                           |
| `/settings`         | Theme, language, units, reminders, data as PDF, delete data or account      |
| `/assessments/:key` | `diabetes`, `heart`, `hypertension`, `sleep`, `migraine`, `allergy`, `cold` |

Everything except `/login` is behind `RequireAuth`.

## Folder layout

```
src/
  main.tsx                 entry point: fonts, global styles, translations, service worker
  App.tsx                  providers + routes
  pwa.ts                   registers public/sw.js (production build only)
  api/client.ts            apiFetch(): every call to the backend; saves run in order and retry after going offline
  assessments/             one file per check: questions, scoring, bands, advice, tips, re-check interval
  components/              one folder per component: Component.tsx + Component.module.scss + index.ts
  context/                 shared state: Auth, Preferences (theme, language, units, reminders),
                           UserProfile, AssessmentAnswers, ResultsLog
  hooks/                   useAssessment (one check page's state), useAutoSave, useDueChecks, useOnline, ...
  i18n/                    en/ and sq/: every text. index.ts sets up i18next, texts.ts builds keys
  models/                  types
  pages/                   routed pages
  styles/                  _tokens.scss (colours for both themes), _mixins.scss, _base.scss (buttons, cards, ...)
  utils/                   plain functions, no React: scoring, units, tips, reminders, dates, BMI
  test/setup.ts            runs before each test file
public/
  manifest.webmanifest     app name and icons for "Install"
  sw.js                    service worker: caches the app, API reads fall back to the last copy offline
  icons/                   app icons (PNG)
```

## Adding a check

1. Copy `src/assessments/sleep.tsx`: change the form type, questions, scoring, bands, `Advice` and tips.
2. Add its texts in `src/i18n/en/<key>.ts` and `src/i18n/sq/<key>.ts`, and list them in each `index.ts`.
3. Add it to `src/assessments/index.ts`.

The sidebar, home card, route, wizard, results, history, print report and reminders pick it up automatically.
`npm test` fails if a question, answer or band has no text in either language.

### Conditional questions

Give a question a `showIf` rule. It is only asked, counted and scored while the rule is true:

```ts
{ field: 'weeks', options: opts({ few: 0, many: 2 }), showIf: (f) => f.days === 'most' }
```

## Keyboard (in the wizard)

`1`–`9` pick an answer, `←` / `→` move between questions.

## Where data is saved

| What                                           | Where                                                     |
| ---------------------------------------------- | --------------------------------------------------------- |
| Accounts (password as a BCrypt hash)           | PostgreSQL `users`                                        |
| Profile                                        | PostgreSQL `user_profiles`, via `/api/profile`            |
| Answers of each check                          | PostgreSQL `assessment_answers`, via `/api/answers/{key}` |
| Results and history                            | PostgreSQL `results`, via `/api/results`                  |
| Login token, theme, language, units, reminders | the browser's localStorage (this device only)             |

Scores are calculated in React; the backend stores them.
