# CanopyShift — Practical Eco-Friendly Shifts

Built by **Team BurgerOS** (Anant Singhal, Aaditya Singhal, Satvik Srivastava — KIET Deemed to be University) for **Green Shift Hacks 2026**.

- **Live App (Vercel):** https://canopyshift.vercel.app
- **Demo Video (1080p + ElevenLabs):** https://drive.google.com/file/d/16KQD1AXxDPAVu12QATdtAFZzJKcfM7ar/view

## What It Does
CanopyShift turns everyday student and household sustainability choices into measurable yearly carbon avoidance (kg-CO2e), monthly wallet savings (USD & INR), personalized zero-cost 7-day action plans powered by **Gemini 3.5 Flash-Lite**, and a collective **Campus Impact Ledger**.

## Features
- **Weekly Carbon & Savings Calculator:** Toggle real habits (LED/AC temperature shift, transit/bike commute, plant-forward meals, cold-water laundry, repair-over-buy) with instant USD/INR tabular updates.
- **AI 7-Day Eco-Swap Planner (`POST /api/plan`):** Generates tailored, zero-cost daily eco-swaps using `gemini-3.5-flash-lite` + strict Zod validation.
- **Campus Impact Ledger (`GET/POST /api/ledger`):** Logs active shifts into the collective semester carbon-avoided counter.
- **Daylight Editorial UI:** Built with Fraunces + Hanken Grotesk on warm paper surfaces (`#f8f8f0`) with high-contrast forest ink (`#24251e`).

## Local Setup & Verification
```bash
npm install
cp .env.example .env.local   # Add GEMINI_API_KEY
npm test                     # Runs all 6 deterministic test suites
npm run build                # Next.js 16 production build
npm run dev                  # http://localhost:3000
```
