# E-Commerce Churn Decision Studio (v1.1)

Deployment-ready Next.js (App Router, TypeScript) frontend matching the **v5 Live Prototype** design system and grounded in:

> Hadhinata & Sidharta (2026), *"Cost-Sensitive Heterogeneous Ensemble Learning for E-commerce Customer Churn Prediction with Explainable AI"*, Procedia Computer Science 289 (2026) 49–58.

## Features
1. **Model & Financial Benchmark:** Compare the Cost-Sensitive Heterogeneous Ensemble (`XGBoost + CatBoost + LightGBM + Random Forest`) against Standard SMOTE and a Single Self-Trained Model while adjusting company financial conditions (`CFN`, `CFP`, `AMT`, `CAC`).
2. **XAI Customer Simulator:** Switch between **SHAP Global** (all 5,630 accounts), **SHAP Local**, and **LIME Local** with preset personas (`Maya R.`, `Daniel K.`, `Priya S.`) and manual attribute sliders.
3. **Retention & Profit Simulator:** Test **Direct Follow-Up**, **Voucher Discount %**, **Email Follow-Up**, and **Regular E-Commerce Product Notifications** across target cohorts.

## Quick Start & Deploy

```bash
npm install
npm run typecheck
npm run build
npm run start
```

### Deploy to Vercel
Push this folder to a Git repository and import it into Vercel. No environment variables are required for the v1.1 default-data release.
