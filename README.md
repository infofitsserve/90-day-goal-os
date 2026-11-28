# 90-Day Goal OS · Role-based KRA, KPI & SLA planner

A offline-first performance system for **any role, any industry**. Pick a department and designation and it builds a complete, 100%-weighted plan: goal, KRAs, KPIs with SLA, process flow, milestones, actions and habits, for a **quarterly (90-day), half-yearly (180-day) or yearly (365-day)** horizon.

## Coverage
- 16 functions, 165 designations: Sales, Marketing, Freelancer, Insurance & Financial Advisory, Relationship / Account Management, Executive (CEO, MD, COO, CFO…), Customer Support, Operations, Manufacturing & Quality, HR, Finance, IT & Engineering, Project & Delivery, Education, Healthcare, General / Custom.
- Level logic: Individual, Manager (+ team leadership KRA), Head (+ strategy & governance KRA), Executive.
- 12 industry add-ons (manufacturing, SaaS, BFSI, healthcare, retail, real estate, logistics, education, hospitality, agriculture, consulting, NGO/public sector).

## Tabs
Dashboard · Role Setup · Goal Settings · KRA & KPI (cards) · Process & SLA · Roadmap · Milestones · Actions · Habits · Reviews · Journal · Performance · AI Coach · Admin.
An AI Assistant box in every tab reviews that section; the AI Coach tab answers questions (status, forecast, weakest KRA, SLA, overdue, roadmap).

## Files
| Path | Purpose |
|---|---|
| `index.html` | App shell and core planner |
| `library.js` | Role library (generated from the department/KRA/KPI data) |
| `pro.js` | Role templates, KRA cards, process & SLA, roadmap, performance, AI assistant |
| `sync.js`, `config.js` | Optional Supabase sync (email link + Google sign-in) |
| `supabase/migrations/` | Database schema, RLS, admin summary function |
| `.github/workflows/pages.yml` | GitHub Pages deployment |
| `90-day-goal-os.xlsx` | Excel companion (60-KPI scorecard, role library, SLA tracker, roadmap, performance) |

Template targets are **starting points**, not benchmarks. Replace them with your real numbers.
