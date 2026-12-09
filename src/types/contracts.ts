import { z } from "zod";

export type StudioTab = "benchmark" | "xai" | "retention";
export type FinancialPresetId = "paper" | "d2c" | "marketplace" | "custom";
export type XaiMode = "global" | "shap-local" | "lime-local";
export type PersonaId = "maya" | "daniel" | "priya" | "custom";
export type StrategyId = "direct" | "voucher" | "email" | "notify";
export type RetentionScope = "test" | "full" | "smote";

export const FinancialConditionSchema = z.object({
  preset: z.enum(["paper", "d2c", "marketplace", "custom"]),
  cfn: z.number().min(1).max(100000),
  cfp: z.number().min(1).max(50000),
  monthlyAmt: z.number().min(1).max(10000),
  cac: z.number().min(0).max(10000),
});

export type FinancialCondition = z.infer<typeof FinancialConditionSchema>;

export const CustomerProfileSchema = z.object({
  tenure: z.number().min(0).max(60),
  complain: z.union([z.literal(0), z.literal(1)]),
  satisfaction: z.number().min(1).max(5),
  addresses: z.number().min(1).max(20),
  cashback: z.number().min(0).max(1000),
  devices: z.number().min(1).max(10),
});

export type CustomerProfile = z.infer<typeof CustomerProfileSchema>;

export interface ModelBenchmark {
  id: "cost-sensitive" | "smote" | "single";
  name: string;
  subtitle: string;
  tp: number;
  fn: number;
  fp: number;
  tn: number;
  recallChurn: number;
  precisionChurn: number;
  f1Churn: number;
  accuracy: number;
  auc: number;
}

export interface ModelCostBreakdown {
  model: ModelBenchmark;
  fnCost: number;
  fpCost: number;
  total: number;
}

export interface ShapGlobalDriver {
  feature: string;
  importance: number;
  direction: 1 | -1;
  businessLabel: string;
  summary: string;
}

export interface CustomerPersona {
  id: Exclude<PersonaId, "custom">;
  name: string;
  tenure: number;
  complain: 0 | 1;
  satisfaction: number;
  addresses: number;
  cashback: number;
  devices: number;
  paperNote: string;
}

export interface LocalXaiFactor {
  label: string;
  value: number;
  limeRule: string;
}

export interface StrategyConfig {
  id: StrategyId;
  name: string;
  defaultCost: number;
  defaultSaveRate: number;
  desc: string;
}

export interface StrategyMetrics {
  strategy: StrategyConfig;
  unitCost: number;
  saveRate: number;
  totalFlagged: number;
  trueChurnersInCohort: number;
  retainedCustomers: number;
  campaignCost: number;
  revenueSaved: number;
  netProfit: number;
  roi: number;
  basisLabel: string;
}
