import type {
  CustomerPersona,
  FinancialCondition,
  FinancialPresetId,
  ModelBenchmark,
  ShapGlobalDriver,
  StrategyConfig,
  StrategyId,
} from "@/types/contracts";

export const DATASET_N0 = 4682;
export const DATASET_N1 = 948;
export const IMBALANCE_RATIO = DATASET_N0 / DATASET_N1; // 4.9388

export const FINANCIAL_ATTRIBUTION =
  "*dummy financial condition researched from Coupler.io (2026), Salesken, and Artisan Growth Strategies (2026)";

export const SIMULATION_ATTRIBUTION = "*simulation follow up impact";

export const FINANCIAL_PRESETS: Record<
  Exclude<FinancialPresetId, "custom">,
  FinancialCondition & { label: string }
> = {
  paper: {
    preset: "paper",
    label: "Paper Baseline (E-Commerce 6:1 Ratio)",
    monthlyAmt: 85,
    cfn: 1020,
    cfp: 170,
    cac: 0,
  },
  d2c: {
    preset: "d2c",
    label: "Mid-Market D2C Storefront",
    monthlyAmt: 110,
    cfn: 1320,
    cfp: 165,
    cac: 180,
  },
  marketplace: {
    preset: "marketplace",
    label: "High-Frequency Marketplace",
    monthlyAmt: 65,
    cfn: 780,
    cfp: 130,
    cac: 95,
  },
};

export const MODEL_BENCHMARKS: ModelBenchmark[] = [
  {
    id: "cost-sensitive",
    name: "Cost-Sensitive Ensemble",
    subtitle: "XGBoost + CatBoost + LightGBM + RF (w = dynamic)",
    tp: 189,
    fn: 1,
    fp: 52,
    tn: 884,
    recallChurn: 0.99,
    precisionChurn: 0.78,
    f1Churn: 0.88,
    accuracy: 0.95,
    auc: 0.998,
  },
  {
    id: "smote",
    name: "Standard SMOTE Ensemble",
    subtitle: "Unweighted data-level oversampling",
    tp: 156,
    fn: 34,
    fp: 12,
    tn: 924,
    recallChurn: 0.82,
    precisionChurn: 0.93,
    f1Churn: 0.87,
    accuracy: 0.96,
    auc: 0.9882,
  },
  {
    id: "single",
    name: "Single Self-Trained Model",
    subtitle: "Unweighted single Random Forest baseline",
    tp: 137,
    fn: 53,
    fp: 24,
    tn: 912,
    recallChurn: 0.72,
    precisionChurn: 0.85,
    f1Churn: 0.78,
    accuracy: 0.93,
    auc: 0.89,
  },
];

export const SHAP_GLOBAL_DRIVERS: ShapGlobalDriver[] = [
  {
    feature: "Tenure",
    importance: 0.42,
    direction: -1,
    businessLabel: "Subscription length (months)",
    summary:
      "Strongest protective signal. Customers past their initial onboarding months are substantially less likely to leave.",
  },
  {
    feature: "NumberOfAddress",
    importance: 0.27,
    direction: 1,
    businessLabel: "Delivery addresses on file",
    summary:
      "Accounts with many delivery addresses show higher churn volatility, often signaling fragmented or one-off gifting behavior.",
  },
  {
    feature: "Complain & ComplaintImpact",
    importance: 0.24,
    direction: 1,
    businessLabel: "Complaints × dissatisfaction",
    summary:
      "A recent complaint paired with a low satisfaction score is the sharpest immediate trigger for near-term churn.",
  },
  {
    feature: "CashbackAmount",
    importance: 0.19,
    direction: -1,
    businessLabel: "Monthly cashback earned",
    summary:
      "Consistent cashback engagement anchors repeat checkout habits; sharp drops often precede account abandonment.",
  },
  {
    feature: "NumberOfDeviceRegistered",
    importance: 0.14,
    direction: -1,
    businessLabel: "Linked shopping devices",
    summary:
      "Multi-device shoppers (mobile + desktop) exhibit deeper ecosystem stickiness and lower churn probability.",
  },
  {
    feature: "WarehouseToHome",
    importance: 0.11,
    direction: 1,
    businessLabel: "Delivery distance (km)",
    summary:
      "Longer fulfillment distances gently raise friction and churn risk when delivery speed falls behind local rivals.",
  },
];

export const CUSTOMER_PERSONAS: Record<CustomerPersona["id"], CustomerPersona> = {
  maya: {
    id: "maya",
    name: "Maya R. (Paper Non-Churn Case)",
    tenure: 18,
    complain: 0,
    satisfaction: 4,
    addresses: 5,
    cashback: 142,
    devices: 4,
    paperNote:
      "Mirrors the paper's Non-Churn case (97% Non-Churn confidence): Tenure > 0.25 and Complain <= 0.0 dominate over moderate address count and cashback sensitivity.",
  },
  daniel: {
    id: "daniel",
    name: "Daniel K. (Paper Churn Case)",
    tenure: 2,
    complain: 1,
    satisfaction: 2,
    addresses: 7,
    cashback: 110,
    devices: 2,
    paperNote:
      "Mirrors the paper's Churn case (90% Churn confidence): active complaints and high NumberOfAddress outweigh moderate tier and distance buffers.",
  },
  priya: {
    id: "priya",
    name: "Priya S. (Borderline Watchlist)",
    tenure: 4,
    complain: 1,
    satisfaction: 3,
    addresses: 4,
    cashback: 115,
    devices: 2,
    paperNote:
      "Borderline watchlist account: Standard SMOTE frequently misses this profile (False Negative), whereas Cost-Sensitive weighting flags her for proactive outreach.",
  },
};

export const STRATEGIES: Record<StrategyId, StrategyConfig> = {
  direct: {
    id: "direct",
    name: "Direct Follow-Up",
    defaultCost: 28,
    defaultSaveRate: 55,
    desc: "Proactive 1-on-1 support call or concierge outreach prioritizing customers with recent complaints and high ComplaintImpact.",
  },
  voucher: {
    id: "voucher",
    name: "Voucher Discount %",
    defaultCost: 12.75,
    defaultSaveRate: 42,
    desc: "Personalized checkout discount voucher scaled by percentage. Balances meaningful retention lift against margin cost.",
  },
  email: {
    id: "email",
    name: "Email Follow-Up",
    defaultCost: 2.5,
    defaultSaveRate: 28,
    desc: "Automated, XAI-tailored win-back email highlighting unused cashback or fast-shipping items.",
  },
  notify: {
    id: "notify",
    name: "Regular E-Commerce Product Notifications",
    defaultCost: 0.75,
    defaultSaveRate: 16,
    desc: "Low-cost push and in-app reminders surfacing personalized restocks and loyalty perks.",
  },
};
