# CanopyShift Architecture

```mermaid
flowchart LR
  A[Daylight Editorial UI] --> B[POST /api/calculate]
  A --> C[POST /api/plan -> Gemini 3.5 Flash-Lite]
  A --> D[GET/POST /api/ledger]
  B --> E[Deterministic Carbon & Currency Engine]
  C --> F[Zod Schema Validator + Rate Limiter]
```
