"use client";

import React, { useEffect, useMemo, useState } from "react";

interface HabitItem {
  id: string;
  name: string;
  category: "Energy & Water" | "Commute & Mobility" | "Food & Waste" | "Campus Reuse";
  enabled: boolean;
  daysPerWeek: number; // editable 1..7
  co2PerDayYear: number; // kg CO2e avoided per year per weekly day
  usdPerDayMonth: number; // USD saved per month per weekly day
  waterPerDayYear: number; // liters saved per year per weekly day
}

interface SwapDay {
  day: string;
  title: string;
  badge: "Energy & Water" | "Commute & Mobility" | "Food & Waste" | "Campus Reuse";
  estimatedCo2KgPerYear: number;
  zeroCostTip: string;
}

interface LedgerEntry {
  id: string;
  campus: string;
  habitsCount: number;
  annualCo2Kg: number;
  timestamp: string;
}

const INITIAL_HABITS: HabitItem[] = [
  {
    id: "led-ac-shift",
    name: "Raise AC by 2°C & use LEDs",
    category: "Energy & Water",
    enabled: true,
    daysPerWeek: 5,
    co2PerDayYear: 17,
    usdPerDayMonth: 2.8,
    waterPerDayYear: 84,
  },
  {
    id: "transit-bike",
    name: "Walk, bike, or take bus to campus",
    category: "Commute & Mobility",
    enabled: true,
    daysPerWeek: 5,
    co2PerDayYear: 15,
    usdPerDayMonth: 3.0,
    waterPerDayYear: 36,
  },
  {
    id: "plant-forward",
    name: "Eat a plant-based meal instead of meat",
    category: "Food & Waste",
    enabled: true,
    daysPerWeek: 4,
    co2PerDayYear: 27.5,
    usdPerDayMonth: 12.5,
    waterPerDayYear: 4625,
  },
  {
    id: "cold-laundry",
    name: "Wash clothes in cold water & air dry",
    category: "Energy & Water",
    enabled: true,
    daysPerWeek: 2,
    co2PerDayYear: 22.5,
    usdPerDayMonth: 6.0,
    waterPerDayYear: 600,
  },
  {
    id: "repair-over-buy",
    name: "Repair or swap gear instead of buying new",
    category: "Campus Reuse",
    enabled: true,
    daysPerWeek: 1,
    co2PerDayYear: 45,
    usdPerDayMonth: 36.0,
    waterPerDayYear: 3400,
  },
];

const DEFAULT_SWAPS: SwapDay[] = [
  {
    day: "Day 1",
    title: "Switch to LED & Raise AC +2°C",
    badge: "Energy & Water",
    estimatedCo2KgPerYear: 85,
    zeroCostTip: "Set AC to 25°C with a ceiling fan — cuts cooling power by up to 18% immediately.",
  },
  {
    day: "Day 2",
    title: "Bike or Take Transit to Campus",
    badge: "Commute & Mobility",
    estimatedCo2KgPerYear: 75,
    zeroCostTip: "Share a ride or use campus shuttle twice a week to cut fuel spend and tailpipe CO2.",
  },
  {
    day: "Day 3",
    title: "Carry a Reusable Bottle & Lunch Box",
    badge: "Food & Waste",
    estimatedCo2KgPerYear: 60,
    zeroCostTip: "Skip single-use takeout boxes and plastic bottles on campus — saves money every day.",
  },
  {
    day: "Day 4",
    title: "Cold-Water Laundry & Air Dry",
    badge: "Energy & Water",
    estimatedCo2KgPerYear: 45,
    zeroCostTip: "90% of washing machine energy heats water; cold cycles clean modern detergent just as well.",
  },
  {
    day: "Day 5",
    title: "Cook Two Plant-Forward Meals",
    badge: "Food & Waste",
    estimatedCo2KgPerYear: 110,
    zeroCostTip: "Swap two meat meals for dal, chickpeas, or seasonal veggies — cheaper and lower carbon.",
  },
  {
    day: "Day 6",
    title: "Campus Textbook & Electronics Swap",
    badge: "Campus Reuse",
    estimatedCo2KgPerYear: 45,
    zeroCostTip: "Borrow lab manuals, chargers, or textbooks from seniors instead of buying brand new.",
  },
  {
    day: "Day 7",
    title: "Unplug Idle Chargers Overnight",
    badge: "Energy & Water",
    estimatedCo2KgPerYear: 30,
    zeroCostTip: "Use one power strip for your desk so laptop bricks and monitors draw zero standby power.",
  },
];

const BADGE_META: Record<SwapDay["badge"], { cls: string; img: string }> = {
  "Energy & Water": {
    cls: "badge-ink",
    img: "https://images.tryjuice.ai/assets/gen_qFVDiyCCq2ARLOYI-3q2fnIp/3.jpg",
  },
  "Commute & Mobility": {
    cls: "badge-black",
    img: "https://images.tryjuice.ai/assets/gen_qFVDiyCCq2ARLOYI-3q2fnIp/4.jpg",
  },
  "Food & Waste": {
    cls: "badge-mint",
    img: "https://images.tryjuice.ai/assets/gen_qFVDiyCCq2ARLOYI-3q2fnIp/5.jpg",
  },
  "Campus Reuse": {
    cls: "badge-black",
    img: "https://images.tryjuice.ai/assets/gen_qFVDiyCCq2ARLOYI-3q2fnIp/4.jpg",
  },
};

const USD_TO_INR = 85;

export default function CanopyPage() {
  const [habits, setHabits] = useState<HabitItem[]>(INITIAL_HABITS);
  const [currency, setCurrency] = useState<"USD" | "INR">("INR");

  // Custom habit adder
  const [customName, setCustomName] = useState("");
  const [customCategory, setCustomCategory] = useState<HabitItem["category"]>("Energy & Water");
  const [customDays, setCustomDays] = useState(3);

  // AI 7-Day Planner state
  const [swaps, setSwaps] = useState<SwapDay[]>(DEFAULT_SWAPS);
  const [plannerHeadline, setPlannerHeadline] = useState("Zero-cost swaps tailored to your habits");
  const [startIndex, setStartIndex] = useState(0);
  const [userContext, setUserContext] = useState("College student living in a hostel/shared flat");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiGenerated, setAiGenerated] = useState(false);

  // Live Campus Impact Ledger state
  const [campusTotal, setCampusTotal] = useState(38420560);
  const [recentEntries, setRecentEntries] = useState<LedgerEntry[]>([]);
  const [campusName, setCampusName] = useState("KIET Ghaziabad");
  const [loggingShift, setLoggingShift] = useState(false);
  const [ledgerMessage, setLedgerMessage] = useState<string | null>(null);

  // Load initial ledger from live API
  useEffect(() => {
    fetch("/api/ledger")
      .then((r) => r.json())
      .then((d) => {
        if (typeof d.totalCo2Kg === "number") setCampusTotal(d.totalCo2Kg);
        if (Array.isArray(d.recentEntries)) setRecentEntries(d.recentEntries);
      })
      .catch(() => {});
  }, []);

  const totals = useMemo(() => {
    let co2 = 0;
    let usd = 0;
    let water = 0;
    for (const h of habits) {
      if (!h.enabled) continue;
      co2 += h.co2PerDayYear * h.daysPerWeek;
      usd += h.usdPerDayMonth * h.daysPerWeek;
      water += h.waterPerDayYear * h.daysPerWeek;
    }
    const localMoney = currency === "INR" ? Math.round(usd * USD_TO_INR) : Math.round(usd);
    const formattedMoney =
      currency === "INR" ? `₹${localMoney.toLocaleString("en-IN")}` : `$${localMoney.toLocaleString("en-US")}`;
    return {
      co2Kg: Math.round(co2),
      formattedMoney,
      waterLiters: Math.round(water),
      trees: (co2 / 21.77).toFixed(1),
    };
  }, [habits, currency]);

  const toggleHabit = (id: string) => {
    setHabits((prev) => prev.map((h) => (h.id === id ? { ...h, enabled: !h.enabled } : h)));
  };

  const updateDays = (id: string, delta: number) => {
    setHabits((prev) =>
      prev.map((h) =>
        h.id === id
          ? { ...h, enabled: true, daysPerWeek: Math.max(1, Math.min(7, h.daysPerWeek + delta)) }
          : h
      )
    );
  };

  const addCustomHabit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = customName.trim();
    if (!trimmed) return;
    setHabits((prev) => [
      ...prev,
      {
        id: `custom-${Date.now()}`,
        name: trimmed,
        category: customCategory,
        enabled: true,
        daysPerWeek: customDays,
        co2PerDayYear: 14,
        usdPerDayMonth: 3.5,
        waterPerDayYear: 250,
      },
    ]);
    setCustomName("");
  };

  const generateAiPlan = async () => {
    setAiLoading(true);
    setAiError(null);
    try {
      const activeHabits = habits.filter((h) => h.enabled).map((h) => `${h.name} (${h.daysPerWeek}d/wk)`);
      const res = await fetch("/api/plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ activeHabits, currency, context: userContext }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not generate AI plan.");
      setSwaps(data.plan.days);
      setPlannerHeadline(data.plan.headline);
      setStartIndex(0);
      setAiGenerated(true);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : "Failed to generate plan.");
    } finally {
      setAiLoading(false);
    }
  };

  const logMyShift = async (e: React.FormEvent) => {
    e.preventDefault();
    if (totals.co2Kg <= 0) {
      setLedgerMessage("Turn on at least one habit in the calculator above first.");
      return;
    }
    setLoggingShift(true);
    setLedgerMessage(null);
    try {
      const activeNames = habits.filter((h) => h.enabled).map((h) => h.name);
      const res = await fetch("/api/ledger", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentCampus: campusName.trim() || "KIET Ghaziabad",
          habitLabels: activeNames,
          annualCo2Kg: totals.co2Kg,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not save shift.");
      setCampusTotal(data.snapshot.totalCo2Kg);
      setRecentEntries(data.snapshot.recentEntries || []);
      setLedgerMessage(`Added +${totals.co2Kg} kg-CO₂e/year from ${campusName.trim() || "your campus"}!`);
    } catch (err) {
      setLedgerMessage(err instanceof Error ? err.message : "Failed to log shift.");
    } finally {
      setLoggingShift(false);
    }
  };

  const visibleSwaps = [0, 1, 2].map((offset) => swaps[(startIndex + offset) % swaps.length]);

  const formatRowSavings = (h: HabitItem) => {
    const val = currency === "INR" ? Math.round(h.usdPerDayMonth * h.daysPerWeek * USD_TO_INR) : Math.round(h.usdPerDayMonth * h.daysPerWeek);
    return currency === "INR" ? `₹${val.toLocaleString("en-IN")}/mo` : `$${val}/mo`;
  };

  return (
    <div className="container">
      {/* Navigation */}
      <header className="nav">
        <a href="#top" className="brand" aria-label="CanopyShift home">
          <svg className="brand-mark" viewBox="0 0 28 28" fill="none" aria-hidden="true">
            <circle cx="14" cy="9" r="5" fill="#24251e" />
            <line x1="14" y1="14" x2="14" y2="21" stroke="#24251e" strokeWidth="2.4" strokeLinecap="round" />
            <path d="M7 18C7 22.4 10.1 25 14 25C17.9 25 21 22.4 21 18" stroke="#24251e" strokeWidth="2.4" strokeLinecap="round" />
          </svg>
          <span>CanopyShift</span>
        </a>

        <div className="nav-right">
          <nav className="nav-links" aria-label="Primary">
            <a href="#calculator" className="nav-link">Calculator</a>
            <a href="#planner" className="nav-link">AI 7-Day Plan</a>
            <a href="#campus" className="nav-link">Campus Ledger</a>
          </nav>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => document.getElementById("calculator")?.scrollIntoView({ behavior: "smooth" })}
          >
            Calculate Savings
          </button>
        </div>
      </header>

      <main id="top">
        {/* Hero */}
        <section className="hero">
          <h1 className="hero-title">
            <span className="hero-line-wrap"><span className="hero-line">Make green shifts,</span></span>
            <span className="hero-line-wrap"><span className="hero-line">track the change,</span></span>
            <span className="hero-line-wrap"><span className="hero-line">and save money.</span></span>
          </h1>
          <p className="hero-sub">
            Pick your daily habits, adjust how many days a week you do them, get a real AI 7-day plan, and log your savings to the campus ledger.
          </p>
          <div className="hero-actions">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => document.getElementById("calculator")?.scrollIntoView({ behavior: "smooth" })}
            >
              Open Habit Calculator
            </button>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => {
                document.getElementById("planner")?.scrollIntoView({ behavior: "smooth" });
                generateAiPlan();
              }}
            >
              Generate AI 7-Day Plan
            </button>
          </div>

          <div className="card-grid">
            <article className="hero-card">
              <div className="story-card-media">
                <img src="https://images.tryjuice.ai/assets/gen_qFVDiyCCq2ARLOYI-3q2fnIp/0.jpg" alt="Energy and water conservation illustration" />
              </div>
              <h2 className="story-card-title">Save Power &amp; Water</h2>
            </article>
            <article className="hero-card">
              <div className="story-card-media">
                <img src="https://images.tryjuice.ai/assets/gen_qFVDiyCCq2ARLOYI-3q2fnIp/1.jpg" alt="Campus community sustainability illustration" />
              </div>
              <h2 className="story-card-title">Act as a Campus</h2>
            </article>
            <article className="hero-card">
              <div className="story-card-media">
                <img src="https://images.tryjuice.ai/assets/gen_qFVDiyCCq2ARLOYI-3q2fnIp/2.jpg" alt="Daily habit tracking illustration" />
              </div>
              <h2 className="story-card-title">Track Real Savings</h2>
            </article>
          </div>
        </section>

        {/* Interactive Weekly Carbon & Savings Calculator */}
        <section id="calculator" className="panel calc-panel" aria-labelledby="calc-heading">
          <div className="calc-header">
            <div>
              <h2 id="calc-heading" className="section-title">Weekly Carbon &amp; Savings Calculator</h2>
              <p className="calc-sub">Toggle any habit on/off, adjust days per week, or add your own habit below.</p>
            </div>
            <div className="currency-switch" role="group" aria-label="Currency">
              <button
                type="button"
                className="currency-btn"
                aria-pressed={currency === "INR"}
                onClick={() => setCurrency("INR")}
              >
                INR (₹)
              </button>
              <button
                type="button"
                className="currency-btn"
                aria-pressed={currency === "USD"}
                onClick={() => setCurrency("USD")}
              >
                USD ($)
              </button>
            </div>
          </div>

          <div className="calc-grid">
            <div>
              <p className="calc-col-label">Your daily habits (click − / + to edit days per week)</p>
              <ul className="habit-list">
                {habits.map((h) => (
                  <li key={h.id} className="habit-row" style={{ gap: "12px", flexWrap: "wrap" }}>
                    <div style={{ flex: "1 1 220px" }}>
                      <div className="habit-name" style={{ opacity: h.enabled ? 1 : 0.45 }}>{h.name}</div>
                      <div style={{ fontSize: "12px", color: "#85887b", marginTop: "2px", fontVariantNumeric: "tabular-nums" }}>
                        {h.category} · {Math.round(h.co2PerDayYear * h.daysPerWeek)} kg CO₂e/yr
                      </div>
                    </div>

                    <div className="habit-controls" style={{ gap: "12px" }}>
                      {/* Editable Days/Week Stepper */}
                      <div style={{ display: "inline-flex", alignItems: "center", gap: "6px", background: "#fff", border: "1px solid #d9dacd", borderRadius: "8px", padding: "3px 6px" }}>
                        <button
                          type="button"
                          aria-label={`Decrease days for ${h.name}`}
                          onClick={() => updateDays(h.id, -1)}
                          style={{ width: "22px", height: "22px", fontWeight: 700, fontSize: "15px", color: "#24251e" }}
                        >
                          −
                        </button>
                        <span style={{ fontSize: "13px", fontWeight: 600, minWidth: "40px", textAlign: "center", fontVariantNumeric: "tabular-nums" }}>
                          {h.daysPerWeek}d/wk
                        </span>
                        <button
                          type="button"
                          aria-label={`Increase days for ${h.name}`}
                          onClick={() => updateDays(h.id, 1)}
                          style={{ width: "22px", height: "22px", fontWeight: 700, fontSize: "15px", color: "#24251e" }}
                        >
                          +
                        </button>
                      </div>

                      <span className="habit-val" style={{ minWidth: "74px", textAlign: "right", fontVariantNumeric: "tabular-nums" }}>
                        {formatRowSavings(h)}
                      </span>

                      <button
                        type="button"
                        className="toggle"
                        role="switch"
                        aria-checked={h.enabled}
                        aria-label={`Toggle ${h.name}`}
                        onClick={() => toggleHabit(h.id)}
                      >
                        <span className="toggle-knob" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>

              {/* Add your own habit */}
              <form onSubmit={addCustomHabit} style={{ marginTop: "20px", display: "flex", gap: "8px", flexWrap: "wrap" }}>
                <input
                  type="text"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  placeholder="Add your own habit (e.g. Bring steel water bottle)"
                  style={{
                    flex: "1 1 200px",
                    height: "40px",
                    padding: "0 12px",
                    borderRadius: "9px",
                    border: "1px solid #d9dacd",
                    background: "#ffffff",
                    fontSize: "14px",
                    color: "#24251e",
                  }}
                />
                <select
                  value={customCategory}
                  onChange={(e) => setCustomCategory(e.target.value as HabitItem["category"])}
                  style={{
                    height: "40px",
                    padding: "0 10px",
                    borderRadius: "9px",
                    border: "1px solid #d9dacd",
                    background: "#ffffff",
                    fontSize: "13px",
                    color: "#24251e",
                  }}
                >
                  <option value="Energy & Water">Energy &amp; Water</option>
                  <option value="Commute & Mobility">Commute &amp; Mobility</option>
                  <option value="Food & Waste">Food &amp; Waste</option>
                  <option value="Campus Reuse">Campus Reuse</option>
                </select>
                <input
                  type="number"
                  min={1}
                  max={7}
                  value={customDays}
                  onChange={(e) => setCustomDays(Math.max(1, Math.min(7, Number(e.target.value) || 1)))}
                  aria-label="Days per week"
                  style={{
                    width: "64px",
                    height: "40px",
                    padding: "0 10px",
                    borderRadius: "9px",
                    border: "1px solid #d9dacd",
                    background: "#ffffff",
                    fontSize: "14px",
                    color: "#24251e",
                  }}
                />
                <button type="submit" className="btn btn-primary" style={{ height: "40px", padding: "0 16px" }}>
                  Add Habit
                </button>
              </form>
            </div>

            <div className="impact-box">
              <p className="impact-caption">Total yearly carbon avoided</p>
              <p className="impact-figure" style={{ fontVariantNumeric: "tabular-nums" }}>
                <span className="green-num">{totals.co2Kg.toLocaleString("en-US")}</span> kg-CO&#8322;e / year
              </p>
              <p style={{ marginTop: "14px", fontSize: "15px", color: "#596051", lineHeight: "22px", fontVariantNumeric: "tabular-nums" }}>
                Equal to planting <strong>{totals.trees} mature trees</strong> and saving{" "}
                <strong>{totals.waterLiters.toLocaleString("en-US")} liters of water</strong> every year.
              </p>
            </div>
          </div>

          <div className="calc-totals">
            <p className="impact-caption">Total monthly wallet savings</p>
            <div className="totals-rule" />
            <p className="impact-figure" style={{ fontVariantNumeric: "tabular-nums" }}>
              <span className="green-num">{totals.formattedMoney}</span> saved per month
            </p>
            <div className="totals-rule" />
          </div>
        </section>

        {/* Live AI 7-Day Eco-Swap Planner */}
        <section id="planner" className="panel planner-panel" aria-labelledby="planner-heading">
          <div className="planner-top" style={{ gap: "16px", flexWrap: "wrap" }}>
            <div>
              <h2 id="planner-heading" className="section-title">AI 7-Day Eco-Swap Planner</h2>
              <p className="planner-sub">{plannerHeadline}</p>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
              <input
                type="text"
                value={userContext}
                onChange={(e) => setUserContext(e.target.value)}
                aria-label="Your living setup"
                placeholder="Describe your dorm, home, or commute..."
                style={{
                  width: "280px",
                  height: "40px",
                  padding: "0 12px",
                  borderRadius: "9px",
                  border: "1px solid #d9dacd",
                  background: "#ffffff",
                  fontSize: "13px",
                  color: "#24251e",
                }}
              />
              <button
                type="button"
                className="btn btn-primary"
                onClick={generateAiPlan}
                disabled={aiLoading}
                style={{ height: "40px", padding: "0 16px" }}
              >
                {aiLoading ? "Building AI Plan..." : aiGenerated ? "Regenerate AI Plan" : "Generate Live AI Plan"}
              </button>
            </div>
          </div>

          {aiError && (
            <p style={{ color: "#9f1239", fontSize: "14px", marginTop: "10px" }}>{aiError}</p>
          )}

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "12px", marginBottom: "12px" }}>
            <span className="planner-meta">
              Showing Days {(startIndex % swaps.length) + 1}–{((startIndex + 2) % swaps.length) + 1} of {swaps.length}
              {aiGenerated ? " · Freshly generated by Gemini 3.5 Flash-Lite" : " · Click Generate Live AI Plan to personalize"}
            </span>
            <div style={{ display: "flex", gap: "8px" }}>
              <button
                type="button"
                className="btn btn-outline"
                style={{ height: "34px", padding: "0 12px", fontSize: "13px" }}
                onClick={() => setStartIndex((i) => (i - 1 + swaps.length) % swaps.length)}
              >
                ← Prev
              </button>
              <button
                type="button"
                className="btn btn-outline"
                style={{ height: "34px", padding: "0 12px", fontSize: "13px" }}
                onClick={() => setStartIndex((i) => (i + 1) % swaps.length)}
              >
                Next →
              </button>
            </div>
          </div>

          <div className="planner-stage">
            <div className="planner-grid">
              {visibleSwaps.map((item, idx) => {
                const meta = BADGE_META[item.badge] || BADGE_META["Energy & Water"];
                return (
                  <article key={`${item.day}-${idx}`} className="planner-card">
                    <div className="day-card-media">
                      <img src={meta.img} alt={item.title} />
                    </div>
                    <p className="day-label" style={{ fontVariantNumeric: "tabular-nums" }}>
                      {item.day} · ~{item.estimatedCo2KgPerYear} kg CO₂e/yr
                    </p>
                    <h3 className="day-title">{item.title}</h3>
                    <p style={{ fontSize: "14px", lineHeight: "20px", color: "#596051", margin: "8px 0 12px" }}>
                      {item.zeroCostTip}
                    </p>
                    <span className={`badge ${meta.cls}`}>{item.badge}</span>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* Live Campus Impact Ledger */}
        <section id="campus" className="campus-band" aria-labelledby="campus-heading" style={{ height: "auto", paddingBottom: "56px" }}>
          <img
            className="campus-bg"
            src="https://images.tryjuice.ai/assets/gen_qFVDiyCCq2ARLOYI-3q2fnIp/6.jpg"
            alt="Aerial view of green university campus trees and brick walkways"
          />
          <div className="campus-veil" aria-hidden="true" />

          <div className="campus-content">
            <span className="badge badge-black">Live Campus Ledger</span>
            <h2 id="campus-heading" className="campus-title">Our Campus Impact Ledger</h2>
            <p className="campus-counter" style={{ fontVariantNumeric: "tabular-nums" }}>
              <span>{campusTotal.toLocaleString("en-US")}</span>
              <span className="campus-unit"> kg-CO&#8322;e</span>
            </p>
            <p className="campus-caption">Total student-logged carbon avoided this semester</p>

            <form
              onSubmit={logMyShift}
              style={{
                marginTop: "24px",
                display: "flex",
                justifyContent: "center",
                gap: "10px",
                flexWrap: "wrap",
              }}
            >
              <input
                type="text"
                value={campusName}
                onChange={(e) => setCampusName(e.target.value)}
                placeholder="Your college or city"
                aria-label="Your college or city"
                style={{
                  width: "220px",
                  height: "42px",
                  padding: "0 14px",
                  borderRadius: "9px",
                  border: "1px solid rgba(246,247,233,0.4)",
                  background: "rgba(36,37,30,0.65)",
                  color: "#f6f7e9",
                  fontSize: "14px",
                }}
              />
              <button
                type="submit"
                disabled={loggingShift}
                className="btn btn-primary"
                style={{ background: "#f6f7e9", color: "#24251e", height: "42px", padding: "0 20px" }}
              >
                {loggingShift ? "Logging..." : `Log My +${totals.co2Kg} kg/yr Shift`}
              </button>
            </form>

            {ledgerMessage && (
              <p style={{ marginTop: "12px", fontSize: "14px", color: "#f6f7e9", fontWeight: 600 }}>
                {ledgerMessage}
              </p>
            )}

            {recentEntries.length > 0 && (
              <div
                style={{
                  marginTop: "24px",
                  maxWidth: "640px",
                  marginInline: "auto",
                  background: "rgba(36,37,30,0.72)",
                  borderRadius: "12px",
                  padding: "14px 18px",
                  textAlign: "left",
                  color: "#f6f7e9",
                  fontSize: "13px",
                }}
              >
                <div style={{ fontWeight: 600, marginBottom: "8px", opacity: 0.85 }}>Recent Logged Shifts</div>
                {recentEntries.slice(0, 4).map((en) => (
                  <div
                    key={en.id}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      padding: "4px 0",
                      borderTop: "1px solid rgba(246,247,233,0.14)",
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    <span>{en.campus} ({en.habitsCount} habits)</span>
                    <span style={{ color: "#92c59a", fontWeight: 600 }}>+{en.annualCo2Kg} kg CO₂e/yr</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </main>

      <footer className="footer" style={{ paddingBottom: "48px" }}>
        <div>
          <strong>CanopyShift</strong> · Built by Team BurgerOS (Anant Singhal, Aaditya Singhal, Satvik Srivastava) for Green Shift Hacks 2026
        </div>
        <div>
          <a href="https://github.com/Anant-0705/canopyshift" target="_blank" rel="noreferrer" style={{ textDecoration: "underline" }}>
            View Source on GitHub
          </a>
        </div>
      </footer>
    </div>
  );
}
