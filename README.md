# E-Commerce Churn Decision Studio

**Stop optimizing for accuracy when missed churners cost 6× more than retention offers.**

E-Commerce Churn Decision Studio is a decision-support web application that turns **cost-sensitive heterogeneous ensemble learning** and **Explainable AI (SHAP &amp; LIME)** into budget-aware retention actions for e-commerce growth, CRM, and finance teams.

Built with **Next.js (App Router, TypeScript)** and grounded in peer-reviewed research:
&gt; Hadhinata &amp; Sidharta (2026), *"Cost-Sensitive Heterogeneous Ensemble Learning for E-commerce Customer Churn Prediction with Explainable AI"*, Procedia Computer Science 289 (2026) 49–58.

---

## Why This Exists

Standard churn models treat every misclassification equally—even though losing an active customer (`C_FN`) is far more expensive than sending an unnecessary retention offer (`C_FP`). When evaluated on the Kaggle E-Commerce Customer Churn dataset (`n = 5,630`; `1,126` holdout test records), embedding asymmetric financial weights directly into training dramatically reduces revenue leakage:

| Model Approach | Churn Recall | ROC-AUC | Missed Churners (FN) | Extra Offers (FP) | Baseline Error Cost (`6:1` Ratio) |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Cost-Sensitive Ensemble** *(Proposed)* | **99%** | **0.9980** | **1** | 52 | **\$9,860** |
| Standard SMOTE Ensemble | 82% | 0.9882 | 34 | 12 | \$36,720 |
| Single Self-Trained Model | 72% | 0.8900 | 53 | 24 | \$58,140 |

*At the paper's 6:1 baseline (`$1,020` annual churn loss vs. `$170` retention offer), the Cost-Sensitive Ensemble cuts total misclassification cost by **73.1%** (`$26,860` saved per `1,126` customers) compared to Standard SMOTE.*

---

## Core Workflows &amp; Routes

### 1. Model &amp; Financial Benchmark (`/`)
- **Dynamic Cost-Weight Injection:** Adjust `C_FN` (annual loss per missed churn), `C_FP` (retention offer cost), average monthly spend (`AMT`), and reacquisition `CAC`—or switch between industry presets—to recalculate the imbalance-aware class weight `w = (N0 / N1) × (CFN / CFP)` in real time.
- **Side-by-Side Error Cost Analysis:** Inspect stacked misclassification costs and full confusion matrices comparing the **Cost-Sensitive Heterogeneous Ensemble** (`XGBoost + CatBoost + LightGBM + Random Forest`, soft voting) against **Standard SMOTE** and a **Single Self-Trained Model**.
- Includes pre-populated industry benchmarks (`*dummy financial condition`).

### 2. XAI Customer Simulator (`/xai-simulator`)
- **SHAP Global:** Ranks the behavioral drivers pushing churn across all `5,630` accounts (`Tenure`, `NumberOfAddress`, `Complain &amp; ComplainImpact`, `CashbackAmount`, `NumberOfDeviceRegistered`, `WarehouseToHome`).
- **SHAP Local &amp; LIME Local:** Inspect individual customer decisions using preset personas (`Maya R.`, `Daniel K.`, `Priya S.`) or adjust behavioral sliders to see real-time risk probabilities, diverging attribution charts, and plain-language business explanations.

### 3. Retention &amp; Profit Simulator (`/retention-simulator`)
- **Campaign ROI Modeling (`*simulation follow up impact`):** Compare projected campaign cost, retained revenue, and net profit across four outreach strategies:
  - **Direct Follow-Up** (1-on-1 support &amp; complaint resolution)
  - **Voucher Discount %** (dynamic discount slider with diminishing-returns curve)
  - **Email Follow-Up** (automated XAI-tailored win-back sequence)
  - **Regular E-Commerce Product Notifications** (low-cost restock &amp; cashback nudges)
- **Cohort Scoping:** Simulate outcomes across the `1,126`-customer test holdout, the full `5,630`-customer dataset, or the SMOTE baseline cohort.

---

## Architecture &amp; Project Structure

```text
src/
├── app/
│   ├── page.tsx                     # Model &amp; Financial Benchmark (/)
│   ├── xai-simulator/page.tsx       # Direct route (/xai-simulator)
│   ├── retention-simulator/page.tsx # Direct route (/retention-simulator)
│   └── layout.tsx                   # Inter Tight + Inter typography &amp; metadata
├── components/layout/               # StudioHeader &amp; shared StudioWorkbench shell
├── features/
│   ├── benchmark-view/              # Cost-weight formula, SVG cost chart, confusion matrices
│   ├── xai-simulator/               # SHAP Global/Local &amp; LIME Local simulator
│   └── followup-simulator/          # Retention strategy selector &amp; net profit curves
├── hooks/useChurnWorkbench.ts       # Centralized workbench state
├── lib/
│   ├── defaultData.ts               # Grounded paper benchmarks, personas &amp; strategies
│   └── calculators.ts               # Cost-weight, logit XAI &amp; retention ROI calculators
├── types/contracts.ts               # TypeScript interfaces &amp; Zod-aligned types
└── styles/globals.css               # Showroom design tokens &amp; responsive breakpoints

```

---

## Quick Start &amp; Local Verification

**Prerequisites:** Node.js `18.18+` (or `20+`) and `npm`.

```
# 1. Install dependencies
npm install

# 2. Run TypeScript type checking
npm run typecheck

# 3. Build for production
npm run build

# 4. Start the production server
npm run start

```

Open `http://localhost:3000` to explore the workbench, or navigate directly to `/xai-simulator` and `/retention-simulator`.

---

## Deployment

### Security &amp; Hardening

* `next.config.ts` ships with `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, and `Referrer-Policy` headers configured out of the box.

---

## Roadmap

* **v1.1 (Current):** Standalone Next.js decision workbench pre-loaded with the `5,630`\-row Kaggle E-Commerce benchmark, editable financial conditions, and SHAP/LIME simulation.
* **v2.0 (Planned):** Optional Python FastAPI ML service for custom CSV uploads (with 19-column schema validation) and live `XGBoost` / `CatBoost` / `LightGBM` / `Random Forest` \+ `SHAP` / `LIME` inference.
