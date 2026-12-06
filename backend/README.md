# RiskScope backend (Spring Boot + PostgreSQL)

Stores accounts, profiles, answers and results for the React app in `../frontend`.

## First-time setup

1. **Create the database** (once), in pgAdmin or in a terminal with `psql -U postgres`:

   ```sql
   CREATE DATABASE riskscope;
   ```

   You don't create any tables: Flyway runs `src/main/resources/db/migration/V1__init.sql` the first
   time the app starts.

2. **Database password.** `application.properties` uses user `postgres`, password `postgres` unless
   you set the environment variables `DB_USERNAME` / `DB_PASSWORD` (in IntelliJ: Run → Edit
   Configurations → Environment variables). Setting them keeps your real password out of the code.

## Run it

```bash
cd backend
mvn spring-boot:run          # or run RiskScopeApplication from IntelliJ
```

It listens on http://localhost:8080. Then run `npm run dev` in `frontend` and open
http://localhost:5173.

## Tests

```bash
mvn test                     # JUnit + Mockito: tokens, login/register, profile ranges, account deletion
```

They don't need the database.

## Endpoints

All under `/api`. Everything except register and login needs `Authorization: Bearer <token>`,
and always works on the signed-in user (the id comes from the token, never from the URL).

| Method and path | Body | Answer |
|---|---|---|
| `POST /api/auth/register` | `{ username, password }` | `{ token, username }` (409 if taken) |
| `POST /api/auth/login` | `{ username, password }` | `{ token, username }` (401 if wrong) |
| `GET /api/auth/me` | | `{ username }` |
| `GET /api/profile` | | profile |
| `PUT /api/profile` | profile | saved profile |
| `GET /api/answers` | | `{ diabetes: { answers, calculated }, ... }` |
| `PUT /api/answers/{key}` | `{ answers, calculated }` | saved answers |
| `GET /api/results` | | `{ diabetes: { latest, history }, ... }` |
| `POST /api/results/{key}` | `{ total, tierKey, tierLabel }` | new entry |
| `GET /api/results/history` | | every result, newest first: `[{ id, key, total, tierKey, tierLabel, at }]` |
| `DELETE /api/results/{id}` | | 204 (404 if not yours) |
| `DELETE /api/results/by-key/{key}` | | 204: every result of one check |
| `GET /api/account/export` | | everything about you as JSON (the app turns it into a PDF) |
| `DELETE /api/account/data` | | 204: profile, answers and results deleted, account kept |
| `POST /api/account/delete` | `{ password }` | 204: account deleted (403 if the password is wrong) |

Errors come back as `{ "message": "..." }`.

Try it without the React app (PowerShell: use `curl.exe`):

```bash
curl -X POST localhost:8080/api/auth/register -H "Content-Type: application/json" -d "{\"username\":\"amin\",\"password\":\"secret1\"}"
curl localhost:8080/api/profile -H "Authorization: Bearer <paste the token>"
```

## Code layout

```
com.riskscope
  RiskScopeApplication     entry point
  auth/                    register/login, JWT creation + checking, Spring Security setup
  user/                    User entity + repository (the users table)
  profile/                 user_profiles: entity, repository, service, controller, DTO
  answers/                 assessment_answers (answers is a jsonb column, a Map in Java)
  results/                 results: one row per "See my result"; latest = newest row; history and delete
  account/                 download your data, delete data, delete account
  common/                  turns errors into { "message": ... }
```

Each request: `JwtFilter` reads the token → Spring Security knows the user id → the controller
gets it with `@AuthenticationPrincipal Long userId` → service → repository → PostgreSQL.

## Changing the schema later

Add a new file such as `V2__add_notes.sql` next to `V1__init.sql`. Never edit a migration
that has already run: Flyway checks them and will refuse to start.

## Before putting it online

- Set `JWT_SECRET` to a long random value (the default in `application.properties` is for your PC only).
- Use a database password that isn't `postgres`.
