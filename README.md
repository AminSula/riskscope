# RiskScope

Short health checks (diabetes, heart, blood pressure, sleep, migraine, allergies, colds) with one shared profile,
in English and Albanian.

| Folder         | What                                                               |
| -------------- | ------------------------------------------------------------------ |
| `frontend/`    | React app (Vite). See `frontend/README.md`                         |
| `backend/`     | Spring Boot + PostgreSQL API. See `backend/README.md`              |
| `classic-port/`| Frozen copy of the first React port, for comparing. Not built      |

Quick start: create the `riskscope` database once, run the backend (`mvn spring-boot:run` in `backend`),
then `npm install` and `npm run dev` in `frontend`, and open http://localhost:5173.
