# Angular → React: how this rewrite maps

Your Angular app (Angular 18, standalone components + signals) next to this React version.
Every React file also has `// Angular: …` comments where the two frameworks differ.

## 1. Concepts

| Angular                                              | React                                                                      | Where to look                                                             |
| ---------------------------------------------------- | -------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| `@Component` class + `.html` template                | A function that returns JSX                                                | any file in `components/`                                                 |
| `@Input() x`                                         | props: `function C({ x })`                                                 | `components/OptionTile/OptionTile.tsx`                                    |
| `@Output() ev = new EventEmitter()`                  | a callback prop: `onSelect={() => …}`                                      | `components/OptionTile/OptionTile.tsx`                                    |
| `<ng-content>`                                       | `children` prop                                                            | `components/ConfirmDialog/ConfirmDialog.tsx`                              |
| `*ngIf`                                              | `{cond && <X/>}` or `cond ? <A/> : <B/>`                                   | `components/Wizard/Wizard.tsx` (nav buttons)                              |
| `*ngFor`                                             | `{items.map(i => <X key={i.id} />)}` — `key` is required                   | `components/ProfileFieldInput/ProfileFieldInput.tsx`                      |
| `[ngSwitch]`                                         | a `switch` inside a function/component                                     | `components/Mascot/Mascot.tsx`, `components/WizardStep/WizardStep.tsx`    |
| `<ng-container>`                                     | Fragment `<>…</>`                                                          | `components/Icon/Icon.tsx`                                                |
| `[class.selected]="x"`                               | build `className` yourself                                                 | `components/OptionTile/OptionTile.tsx`                                    |
| `[style.width.%]="pct"`                              | `style={{ width: \`${pct}%\` }}`                                           | `components/Wizard/Wizard.tsx` (progress bar)                             |
| `[ngModel]` + `(ngModelChange)`                      | controlled input: `value` + `onChange`                                     | `components/NumberInput/NumberInput.tsx`, `pages/LoginPage/LoginPage.tsx` |
| `signal(x)`                                          | `const [x, setX] = useState(x)`                                            | everywhere                                                                |
| `computed(() => …)`                                  | a plain `const` (the function re-runs each render); `useMemo` if expensive | `hooks/useAssessment.ts`                                                  |
| `effect(() => …)`                                    | `useEffect(() => …, [deps])`                                               | `usePersistentState.ts`                                                   |
| `ngOnChanges`                                        | `useEffect` with that prop in the deps array                               | `components/ScoreGauge/ScoreGauge.tsx`                                    |
| `ngOnDestroy`                                        | the cleanup function returned from `useEffect`                             | `components/ScoreGauge/ScoreGauge.tsx`                                    |
| class field that isn't UI state                      | `useRef`                                                                   | `components/ScoreGauge/ScoreGauge.tsx` (frame id)                         |
| `@Injectable({ providedIn: 'root' })` service        | Context provider + `useX()` hook                                           | `context/*.tsx`                                                           |
| `constructor(private svc: Service)`                  | `const { … } = useX()`                                                     | everywhere                                                                |
| a class you `new` per component (`AssessmentEngine`) | a custom hook (`useAssessment`)                                            | `hooks/useAssessment.ts`                                                  |
| `canActivate` guard                                  | layout route that renders `<Navigate>` or `<Outlet>`                       | `components/RequireAuth/RequireAuth.tsx`                                  |
| `<router-outlet>`                                    | `<Outlet />`                                                               | `components/AppShell/AppShell.tsx`                                        |
| `routerLink` / `routerLinkActive`                    | `<NavLink>` (adds `.active` itself)                                        | `components/AppShell/AppShell.tsx`                                        |
| `ActivatedRoute.paramMap`                            | `useParams()`                                                              | `pages/AssessmentPage/AssessmentRoute.tsx`                                |
| `Router.navigate()`                                  | `useNavigate()` or `<Navigate>`                                            | `components/PageHeader/PageHeader.tsx`, `pages/LoginPage/LoginPage.tsx`   |

### The two ideas that matter most

**Re-rendering.** An Angular component is a long-lived object; signals tell it what changed.
A React component is a _function that runs again_ whenever its state, its props or a context it reads changes.
That's why derived values are plain `const`s and why there's nothing to subscribe to.

**`key` resets state.** Giving a component a different `key` makes React throw it away and build a new one, with fresh state.
This app uses that three times:

- `pages/AssessmentPage/AssessmentRoute.tsx`: `key={config.key}`. Without it, going from Cold to Heart would keep Cold's answers.
- `components/RequireAuth/RequireAuth.tsx`: per-user providers keyed by username, so logging in as someone else loads their data.
- `components/Wizard/Wizard.tsx`: each step is keyed, so its input state resets and the entrance animation replays.

A related trick: **`useState(() => …)` runs its initializer only once, when the component mounts.**
That's how the wizard and scroll view take their "which profile questions to show" snapshot
(Angular needed a separate signal and a manual re-snapshot in `reassess()`).

## 2. File-by-file

Each Angular component folder (`.ts` + `.html` + `.scss`) became a React component folder
(`Name.tsx` + `Name.module.scss` + `index.ts`). The `.html` has no separate file: the markup is
JSX inside `Name.tsx`.

| Angular                                                                  | React                                                                                                          |
| ------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------- |
| `main.ts`                                                                | `src/main.tsx`                                                                                                 |
| `app.config.ts`                                                          | providers in `src/App.tsx`                                                                                     |
| `app.component.ts/.html` (shell, sidebar, ngSwitch "router")             | `App.tsx` (routes), `components/AppShell/`, `pages/HomePage/`                                                  |
| `styles.scss` (global)                                                   | `styles/_tokens.scss` + `styles/_base.scss` (global) and a `*.module.scss` next to each component              |
| `services/auth.service.ts`                                               | `context/AuthContext.tsx`                                                                                      |
| `services/theme.service.ts`                                              | `context/PreferencesContext.tsx` (theme, plus language, units and reminders)                                   |
| `shared/services/user-profile.service.ts`                                | `context/UserProfileContext.tsx`                                                                               |
| `shared/services/results-log.service.ts`                                 | `context/ResultsLogContext.tsx`                                                                                |
| `shared/services/assessment-engine.ts`                                   | `hooks/useAssessment.ts` + `utils/assessment.ts` (pure helpers)                                                |
| the repeated `localStorage` load/save code                               | `hooks/usePersistentState.ts`, `utils/storage.ts`                                                              |
| `components/login/`                                                      | `pages/LoginPage/`                                                                                             |
| `components/profile/`                                                    | `pages/ProfilePage/`                                                                                           |
| `components/diabetes/`, `cold-severity/`, `heart-risk/`, `hypertension/` | `assessments/diabetes.tsx`, `cold.tsx`, `heart.tsx`, `hypertension.tsx` (config + advice)                      |
| the ~80% identical markup in those 4 templates                           | `pages/AssessmentPage/` + `components/Wizard/` + `components/ResultPanel/` (written once)                      |
| `shared/components/wizard/`                                              | `components/Wizard/`                                                                                           |
| `shared/components/wizard-step/`                                         | `components/WizardStep/`                                                                                       |
| `shared/components/profile-questions/`                                   | `components/ProfileFieldInput/`                                                                                |
| `shared/components/question-card/`                                       | each question is a `components/WizardStep/`                                                                    |
| `shared/components/option-tile/`                                         | `components/OptionTile/`                                                                                       |
| `shared/components/progress-bar/`                                        | part of `components/Wizard/`                                                                                   |
| `shared/components/jump-next/`                                           | a link inside `components/Wizard/`                                                                             |
| `shared/components/score-gauge/`                                         | `components/ScoreGauge/`                                                                                       |
| `shared/components/mascot/` + `mascot.util.ts`                           | `components/Mascot/`                                                                                           |
| `shared/components/icon/`                                                | `components/Icon/`                                                                                             |
| `shared/models/*`, `models/user.model.ts`                                | `src/models/*`                                                                                                 |
| `shared/scroll.util.ts`                                                  | removed (it was never used)                                                                                    |
| (new)                                                                    | `components/NumberInput/`, `RequireAuth/`, `PageHeader/`, `Logo/`, `HistoryChart/`; `hooks/useSavedResults.ts` |

### Styling: Angular component styles vs CSS Modules

| Angular                                     | React (CSS Modules)                                                                             |
| ------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| `styleUrls: ['./x.component.scss']`         | `import styles from './X.module.scss'`                                                          |
| `class="option"`                            | `className={styles.option}`                                                                     |
| `[class.selected]="selected"`               | ``className={selected ? `${styles.option} ${styles.selected}` : styles.option}``                |
| `:host ::ng-deep .x` (reach a global class) | `:global(.x)` (see `Wizard.module.scss`)                                                        |
| `:host` with CSS variables, set by a parent | the same: the login page sets `--logo-word` and `--mascot-color`, and `Logo`/`Mascot` read them |

Class names in a module are generated (`OptionTile-module_option_x1y2z`), so don't query them
from code. Where code needs to find elements, use a `data-*` attribute (the wizard's keyboard
shortcuts look for `[data-option]`).

## 3. Bugs and logic issues fixed in the React version

Each one is marked with a `FIX vs Angular:` comment in the code.

| #   | Issue in the Angular app                                                                                                           | Fix                                                                   | File                                                                   |
| --- | ---------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| 1   | In edit (scroll) mode, a profile card disappeared as soon as you typed its first digit, and every question number below it shifted | The list of profile questions is a snapshot taken when the view opens | (edit mode was later replaced by the wizard)                           |
| 2   | Profile, answers and results were stored under global keys, so a second account on the same browser saw the first user's data      | Every per-user key includes the username; providers remount per user  | `utils/storage.ts`, `components/RequireAuth/RequireAuth.tsx`           |
| 3   | Any non-zero number counted as answered (age −5 or 900 was scored)                                                                 | Range checks for age, weight, height and waist, plus an inline hint   | `models/user-profile.ts`, `components/NumberInput/NumberInput.tsx`     |
| 4   | The hypertension high-risk text was copied from the cold assessor ("potentially the flu or a bad cold")                            | Proper hypertension text                                              | `assessments/hypertension.tsx`                                         |
| 5   | The heart "Moderate Risk" tier said "Your risk is low"                                                                             | Text matches the tier                                                 | `assessments/heart.tsx`                                                |
| 6   | Heart advice told a BMI under 18.5 to "maintain your healthy BMI range"                                                            | Separate underweight advice                                           | `assessments/heart.tsx`                                                |
| 7   | Heart advice hard-coded the tier thresholds (≤5, ≤10…) instead of using the tiers                                                  | Switches on `tierKey`                                                 | `assessments/heart.tsx`                                                |
| 8   | The diabetes middle tier key `intermediate` wasn't recognised by the home badge, so it showed red like "high"                      | Badge colours handle `intermediate`                                   | `pages/HomePage/HomePage.tsx`                                          |
| 9   | Tile points were duplicated by hand in every `computeTotal`, so the "3 pts" shown and the points scored could drift apart          | `sumTilePoints` reads them from the question list                     | `assessments/define.ts`                                                |
| 10  | The gauge jumped back to the old value if the score changed mid-animation                                                          | Animates from what's currently on screen                              | `components/ScoreGauge/ScoreGauge.tsx`                                 |
| 11  | Live edits updated the "latest" result but not its history row                                                                     | The matching history row updates too                                  | `context/ResultsLogContext.tsx`                                        |
| 12  | The "Checked today" nudge used 24-hour blocks rather than calendar days                                                            | Counts calendar days                                                  | `utils/date.ts`                                                        |
| 13  | Login: Enter didn't submit, usernames weren't trimmed, labels weren't linked to inputs                                             | `<form onSubmit>`, `trim()`, `htmlFor`                                | `pages/LoginPage/LoginPage.tsx`, `context/AuthContext.tsx`             |
| 14  | `<main>` kept the previous page's scroll position when switching pages                                                             | Scrolls to the top on route change                                    | `components/AppShell/AppShell.tsx`                                     |
| 15  | `triggerCalculate()` didn't check that all questions were answered (only the button did)                                           | `calculate()` guards it                                               | `hooks/useAssessment.ts`                                               |
| 16  | The waist hint said points are calculated "once you calculate", but in edit mode it's live                                         | Text corrected                                                        | (edit mode was later replaced by the wizard)                           |
| 17  | Wizard dots were clickable `<span>`s (no keyboard access); option tiles didn't announce their selected state                       | `<button>`s, `aria-pressed`, `aria-current`                           | `components/Wizard/Wizard.tsx`, `components/OptionTile/OptionTile.tsx` |
| 18  | Heart diet advice read "commit to getting servings of fruits…"                                                                     | "at least five servings"                                              | `assessments/heart.tsx`                                                |

### Second review pass (after the port)

| #   | Issue                                                                                                                                                                                                                                                          | Fix                                                                                                | File                                                                         |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| 19  | **Diabetes scoring didn't match AUSDRISK** (the official Australian tool it follows): question 3a (Aboriginal, Torres Strait Islander, Pacific Islander or Maori descent, +2) was missing, so the max was 36 instead of 38                                     | Question added                                                                                     | `assessments/diabetes.tsx`                                                   |
| 20  | **Wrong waist cut-offs**: "Asia" and "Middle East / North Africa / Southern Europe" were one answer, so the lower Asian waist cut-offs were also applied to Southern Europeans. AUSDRISK uses them only for Asian or Aboriginal/Torres Strait Islander descent | Birthplace split into separate answers; cut-offs follow AUSDRISK                                   | `assessments/diabetes.tsx`                                                   |
| 21  | The home badges showed the score from the last visit to each assessment, so editing your age or weight on the Profile page left them wrong                                                                                                                     | Home and sidebar recompute from the saved answers + current profile                                | `utils/assessment.ts` (`savedResult`), `hooks/useSavedResults.ts`            |
| 22  | In edit mode, out-of-range numbers were still scored (age 900 counted as 65+)                                                                                                                                                                                  | Scoring ignores out-of-range values                                                                | `utils/assessment.ts` (`scoringInputs`)                                      |
| 23  | The cold assessor had no answer for symptoms lasting more than 14 days                                                                                                                                                                                         | New option, plus a "see a doctor" note                                                             | `assessments/cold.tsx`                                                       |
| 24  | The fever options were in °F only, though the intro used °C too                                                                                                                                                                                                | Both units on every option                                                                         | `assessments/cold.tsx`                                                       |
| 25  | Up to 10 results per assessment were saved but never shown                                                                                                                                                                                                     | "Over time" chart in the result panel                                                              | `components/HistoryChart/HistoryChart.tsx`                                   |
| 26  | The floating result panel covered most of the questions on phones                                                                                                                                                                                              | The panel sits beside the questions on wide screens and above them on phones, and can be collapsed | `components/ResultPanel/ResultPanel.tsx`                                     |
| 27  | "See my result" only appeared on the last wizard step, even with everything answered                                                                                                                                                                           | Shown as soon as all questions are answered                                                        | `components/Wizard/Wizard.tsx`                                               |
| 28  | "Sign in" and "Create account" were side by side on the same fields, so it was easy to create an account by accident                                                                                                                                           | You choose the mode first                                                                          | `pages/LoginPage/LoginPage.tsx`                                              |
| 29  | A stale `currentUser` whose account no longer existed kept you signed in as a "ghost"                                                                                                                                                                          | Only known accounts count as signed in                                                             | `context/AuthContext.tsx`                                                    |
| 30  | The app always opened in dark mode                                                                                                                                                                                                                             | The first visit follows the device setting                                                         | `context/PreferencesContext.tsx` (theme, plus language, units and reminders) |
| 31  | Only two of the four assessments said they aren't a diagnosis                                                                                                                                                                                                  | The same note on every result                                                                      | `components/ResultPanel/ResultPanel.tsx`                                     |
| 32  | Fonts loaded from Google's servers, so every visit told Google someone was using a health app                                                                                                                                                                  | Fonts are self-hosted from npm                                                                     | `src/main.tsx`                                                               |

**Not changed, but worth knowing:** of the four questionnaires, only the diabetes one is a published, validated tool.
The heart, hypertension and cold scores are home-made point systems. For example, the heart score ignores sex and blood pressure readings.
They work for a learning project, but shouldn't be presented as clinical risk estimates.

Also cleaned up: the unused `number` field on questions, the unused `scroll.util.ts`, and the
`.diabetes` CSS class that every page borrowed (now `.assessment`).

## 4. Redesign

After the straight port, the visuals were redesigned. The pre-redesign code is frozen in `classic-port/src/` (next to `frontend/`,
not built), so you can diff any file to see what changed.

- **Identity:** renamed to **RiskScope** ("risk" + stethoscope). Deep teal as the brand colour on a cool grey-teal background, and a heartbeat-line logo mark.
  Inter for all text (second redesign, see section 6).
- **The gauge** now shows the tier zones in an outer ring, labelled where each tier starts, so you can see how close you are to the next one.
  The same scale appears in miniature on the home list.
- **Wizard:** a segmented progress bar (click any segment to jump to that question), auto-advance after picking an answer,
  number keys to pick and arrow keys to move.
- **Results:** two columns (answers, plus a sticky result panel), a history chart, and the disclaimer on every result.
- **Home:** a list of checks with your current score on each scale, plus a profile summary.
- **Phones:** a top bar with a drawer menu (Escape closes it), and the result above the answers.
- **Accessibility:** visible keyboard focus everywhere, labelled inputs, `aria-pressed` and `aria-current`, and reduced motion respected.
- **Styles** live next to each component as CSS Modules. `src/styles/_tokens.scss` holds every colour for both themes.

New React patterns in the redesign, if you're reading for learning:

- `useEffect` adding and removing a `window` keydown listener: `components/Wizard/Wizard.tsx`, `components/AppShell/AppShell.tsx`
- `useRef` holding a `setTimeout` id that's cleared on unmount: `components/Wizard/Wizard.tsx`
- `useId` for label/input pairs: `components/NumberInput/NumberInput.tsx`
- a hook that reads several contexts to compute derived data: `hooks/useSavedResults.ts`

## 5. What's new compared with the Angular app

- **Real routing**: every page has a URL, the back/forward buttons work, refresh keeps you on the page,
  and the login page returns you to the page you were trying to open.
- **One assessment page instead of four**: each assessment is just a config plus its `Advice` component.

## 6. Second round: new features and a lighter look

- **Look** (inspired by the global-sales-app project): Inter font, a neutral light grey page with white cards that have a soft
  shadow and a faint teal-to-grey border, a floating sidebar whose highlight slides to the active page, segmented toggles,
  shimmering placeholders while loading, a fade between pages, and a cross-fade when the theme or language changes.
- **Three new checks:** sleep quality, migraine and seasonal allergies. Each is a config file plus its texts.
- **Conditional questions:** a question can have `showIf`, e.g. the migraine follow-ups only appear if you get headaches.
  Hidden questions don't count towards the score or the progress.
- **Albanian and English** with react-i18next. All texts live in `src/i18n/en` and `src/i18n/sq`; TypeScript and a test check
  that both languages have exactly the same keys.
- **Units:** metric or imperial (lb, in, ft + in). Values are always stored in metric; only what you see changes.
- **Tips for you:** each check picks tips from your own answers, plus shared tips for smoking and weight.
- **History page** (`/history`): every result, filter by check, delete one or all of a check.
- **Settings page** (`/settings`): theme, language, units, reminders, download your data as JSON, delete all data, delete the account.
- **Reminders:** a banner on the home page and a bell in the sidebar when a check is due again (e.g. sleep after 30 days).
- **Print / save as PDF:** a clean one-page report with your answers, advice and tips.
- **Install as an app (PWA)** with basic offline use: the app opens without a network, shows your last data, and changes you
  make offline are sent when the connection is back.
- **Tests:** Vitest + React Testing Library for the frontend (`npm test`), JUnit + Mockito for the backend (`mvn test`).
