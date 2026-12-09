# Enterprise PRD: E-Commerce Churn Decision Studio (v1.1 Fast Release)

## 1. Document Metadata and Executive Summary
- **Product Name:** E-Commerce Churn Decision Studio
- **Version / Status:** Approved v1.1 (Fast-Release Frontend Scope — Aligned with Live Prototype v5)
- **Target Release:** MVP (Frontend-Only with Pre-Loaded Paper & Benchmark Data)
- **One-Line Value Proposition:** For non-technical e-commerce stakeholders who need to prevent expensive, uncontrolled customer churn, E-Commerce Churn Decision Studio combines financially weighted cost-sensitive ensemble benchmarks with plain-language Explainable AI (SHAP Global, SHAP Local, LIME Local) and retention-profit simulation—turning black-box churn scores into budget-aware business decisions.
- **Success Metrics (KPIs):**
  1. **Stakeholder Comprehension & Task Completion:** ≥ 90% of non-technical test users can inspect global/local churn drivers and select a profitable follow-up action within 3 minutes on both web and mobile.
  2. **Financial Decision Impact (Simulated):** ≥ 70% reduction in misclassification error cost compared to unweighted Standard SMOTE baselines (`$9,860` vs. `$36,720` on the 1,126-customer holdout at 6:1 cost ratio).
  3. **Core Web Vitals & Responsiveness:** `LCP < 2.5s`, `INP < 200ms`, `CLS < 0.1`, and zero horizontal overflow across `360px` to `1920px` viewports.

---

## 2. Problem Statement and Opportunity
- **Current Pain Points:**
  - **Uncontrolled & Expensive Churn Predictions:** Standard churn models treat all misclassifications equally, leading teams to waste retention budgets on loyal customers or miss high-value churners (`34` missed churners in SMOTE vs. `1` in Cost-Sensitive Ensemble).
  - **Opaque AI Decisions:** Non-technical stakeholders cannot see *why* an AI flagged a customer as likely to churn, creating distrust before approving outreach or discounts.
  - **Disconnected Financial Reality:** Typical class-imbalance fixes (such as standard SMOTE) balance training data mathematically without factoring in the company's actual financial condition (`CFN / CFP` ratio).
- **Why Existing Solutions Fall Short:** Most off-the-shelf churn dashboards output raw probability scores without integrating dynamic company financial weights into the decision logic or simulating the net profit of specific follow-up actions.

---

## 3. Target User Personas
1. **Maya — E-Commerce Retention & Growth Manager**
   - **Primary Device Context:** `1440px` laptop for analytical reviews; `390px` phone for quick daily checks.
   - **Core Goal:** Identify which at-risk customers warrant intervention and choose the most cost-effective follow-up (direct follow-up, voucher discount, email, or product notifications).
   - **Primary Frustration:** Black-box churn lists that don't explain *why* a customer is leaving or whether offering a discount will be profitable.
2. **David — Commercial / Finance Lead (Non-Technical Executive)**
   - **Primary Device Context:** `1440px` laptop during budget reviews; `390px` phone for executive KPI checks.
   - **Core Goal:** Ensure retention spending aligns with current company financial health, CAC, and margin targets.
   - **Primary Frustration:** Blanket discount campaigns based on unweighted AI predictions that erode net profit.

---

## 4. Prioritized User Stories and Acceptance Criteria

### Must-Have (MVP v1.1)
- **US-01 [Must-Have]: Model & Financial Benchmark**
  As a non-technical stakeholder, I want to compare the Cost-Sensitive Heterogeneous Ensemble (XGBoost, CatBoost, LightGBM, Random Forest) against Standard SMOTE and a Single Self-Trained Model while adjusting company financial conditions (`CFN`, `CFP`, `CAC`), so that I can see how financial weighting reduces error cost.
  - **Given** the dashboard is loaded with the pre-loaded Kaggle E-Commerce Churn benchmark (`n = 5,630`; `1,126` 20% holdout) and researched financial presets (`*dummy financial condition`)
  - **When** the user selects an industry preset or edits `CFN`, `CFP`, `AMT`, or `CAC`
  - **Then** the active cost-weight `w = (4,682 / 948) × (CFN_effective / CFP)`, stacked error cost chart, comparison table, and confusion matrices update immediately on both phone and laptop viewports with zero horizontal overflow.

- **US-02 [Must-Have]: Explainable AI (XAI) Customer Simulator (Global & Local)**
  As a non-technical stakeholder, I want to switch between **SHAP Global** (overall dataset drivers), **SHAP Local**, and **LIME Local** (individual customer presets and custom attribute sliders), so that I understand both overall churn behavior and why a specific customer is flagged.
  - **Given** the XAI Customer Simulator tab is active
  - **When** the user toggles between `SHAP Global`, `SHAP Local`, and `LIME Local`, selects a customer persona (`Maya R.`, `Daniel K.`, `Priya S.`), or adjusts customer attributes
  - **Then** the UI updates the global/local SVG bar charts, churn probability badge, and plain-language business explanation on both phone and laptop viewports.

- **US-03 [Must-Have]: Retention Follow-Up & Profit Impact Simulator**
  As a retention decision-maker, I want to simulate four follow-up strategies (**Direct Follow-Up**, **Voucher Discount %**, **Email Follow-Up**, and **Regular E-Commerce Product Notifications**) across target cohorts, so that I can select the action with the highest projected net profit.
  - **Given** the Retention & Profit Simulator tab is active
  - **When** the user selects a strategy, changes the target audience scope (`Test Holdout`, `Full Dataset Scaled`, or `SMOTE Cohort`), adjusts the Voucher Discount `%` slider, or tunes outreach cost/save rate
  - **Then** the projected campaign cost, revenue saved, net profit, ROI multiplier, and 4-strategy comparison chart update immediately with explicit `*simulation follow up impact` labeling.

### Deferred to v2 (Out-of-Scope for v1.1 Fast Release)
- Custom CSV upload & schema validation (deferred so v1 deploys as a zero-backend static/SSR frontend).
- Python FastAPI ML inference service (`XGBoost`, `CatBoost`, `LightGBM`, `SHAP`, `LIME` live training).
- Live CRM/ESP integrations (Klaviyo, Shopify, HubSpot).

---

## 5. Functional Requirements
- **FR-01 Navigation & Layout:** Segmented pill navigation switching cleanly between **Model & Financial Benchmark**, **XAI Customer Simulator**, and **Retention & Profit Simulator**, stacking into a full-width mobile tab track below `640px` with `≥ 44px` touch targets.
- **FR-02 Core Workflows:**
  - Pre-loaded ground-truth metrics from Hadhinata & Sidharta (2026), *Procedia Computer Science* 289, 49–58 (`n = 5,630`: `4,682` non-churn, `948` churn; `1,126` test holdout).
  - Researched default financial presets labeled `*dummy financial condition researched from Coupler.io (2026), Salesken, and Artisan Growth Strategies (2026)`.
  - Simulation profit outputs labeled `*simulation follow up impact`.
- **FR-03 Data Persistence:** Lightweight client-side state management with safe bounds clamping on all numeric inputs.

---

## 6. Non-Functional Requirements
- **Responsiveness:** Zero horizontal overflow from `360px` to `1920px`; minimum `44×44px` touch targets on interactive controls.
- **Performance:** `LCP < 2.5s`, `INP < 200ms`, `CLS < 0.1` with native SVG charts and zero heavy charting runtime overhead.
- **Accessibility:** WCAG 2.1 AA contrast, semantic landmarks (`header`, `main`, `footer`), `aria-selected`/`aria-pressed` states, `focus-visible` rings, and `prefers-reduced-motion` support.
- **Security:** Strict CSP and security headers in `next.config.ts`, runtime bounds validation, and zero exposed secrets.

---

## 7. Edge Cases and Error States
- **Numeric Boundary Clamping:** `CFN`, `CFP`, `AMT`, `CAC`, and custom retention cost/save rates are clamped to safe positive ranges so division-by-zero or negative cost ratios cannot occur.
- **Negative Net Profit / Negative Cost Savings:** When `CFP` exceeds `CFN` or outreach cost exceeds saved revenue, KPI values automatically shift to warning styling with clear copy.

---

## 8. Out-of-Scope (v1.1 Guardrails)
- Custom CSV file upload & server-side ML retraining (planned for v2 FastAPI backend).
- Multi-tenant authentication, RBAC, and live automated email/voucher dispatch.
