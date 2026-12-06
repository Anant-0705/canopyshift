# CanopyShift API Reference

- `GET /api/health` — Liveness, version, and Gemini configuration status.
- `POST /api/calculate` — Computes exact yearly kg-CO2e avoided, monthly savings (USD/INR), water liters saved, and tree equivalents.
- `POST /api/plan` — Generates a personalized 7-day zero-cost Eco-Swap Plan via Gemini 3.5 Flash-Lite with Zod validation.
- `GET / POST /api/ledger` — Reads and records collective student-logged carbon shifts.
