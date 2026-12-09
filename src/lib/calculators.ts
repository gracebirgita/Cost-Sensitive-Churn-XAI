import {
  IMBALANCE_RATIO,
  MODEL_BENCHMARKS,
  STRATEGIES,
} from "@/lib/defaultData";
import type {
  CustomerProfile,
  FinancialCondition,
  LocalXaiFactor,
  ModelCostBreakdown,
  RetentionScope,
  StrategyId,
  StrategyMetrics,
} from "@/types/contracts";

export function fmtCurrency(val: number): string {
  const sign = val < 0 ? "-" : "";
  return `${sign}$${Math.round(Math.abs(val)).toLocaleString("en-US")}`;
}

export function computeBenchmarkCosts(fin: FinancialCondition): {
  effectiveCfn: number;
  costRatio: number;
  weight: number;
  costs: ModelCostBreakdown[];
  savedVsSmote: number;
  savedPct: number;
} {
  const effectiveCfn = Math.max(1, fin.cfn) + Math.max(0, fin.cac);
  const safeCfp = Math.max(1, fin.cfp);
  const costRatio = effectiveCfn / safeCfp;
  const weight = IMBALANCE_RATIO * costRatio;

  const costs: ModelCostBreakdown[] = MODEL_BENCHMARKS.map((model) => {
    const fnCost = model.fn * effectiveCfn;
    const fpCost = model.fp * safeCfp;
    return {
      model,
      fnCost,
      fpCost,
      total: fnCost + fpCost,
    };
  });

  const csCost = costs[0].total;
  const smoteCost = costs[1].total;
  const savedVsSmote = smoteCost - csCost;
  const savedPct = smoteCost > 0 ? (savedVsSmote / smoteCost) * 100 : 0;

  return {
    effectiveCfn,
    costRatio,
    weight,
    costs,
    savedVsSmote,
    savedPct,
  };
}

export function computeLocalExplanation(c: CustomerProfile): {
  prob: number;
  shapFactors: LocalXaiFactor[];
} {
  const complaintImpact = c.complain * (6 - c.satisfaction);
  const tenureContrib = -0.14 * (c.tenure - 8);
  const complainContrib =
    c.complain === 1 ? 1.25 + 0.38 * (6 - c.satisfaction) : -1.05;
  const addrContrib = 0.24 * (c.addresses - 3.5);
  const cashbackContrib = -0.008 * (c.cashback - 150);
  const deviceContrib = -0.26 * (c.devices - 2.5);

  const baseLogit = -0.55;
  const totalLogit =
    baseLogit +
    tenureContrib +
    complainContrib +
    addrContrib +
    cashbackContrib +
    deviceContrib;
  const prob = 1 / (1 + Math.exp(-totalLogit));

  const shapFactors: LocalXaiFactor[] = [
    {
      label: `Tenure (${c.tenure} months)`,
      value: tenureContrib,
      limeRule:
        c.tenure > 6
          ? `Tenure > 0.25 (${c.tenure} mo)`
          : `Tenure <= 0.25 (${c.tenure} mo)`,
    },
    {
      label: `Complain & Impact (${complaintImpact})`,
      value: complainContrib,
      limeRule:
        c.complain === 0
          ? "Complain <= 0.0 (No complaints)"
          : `Complain = 1 (Sat: ${c.satisfaction}/5)`,
    },
    {
      label: `Registered Addresses (${c.addresses})`,
      value: addrContrib,
      limeRule:
        c.addresses > 4
          ? `NumberOfAddress > 4 (${c.addresses})`
          : `NumberOfAddress <= 4 (${c.addresses})`,
    },
    {
      label: `Devices Registered (${c.devices})`,
      value: deviceContrib,
      limeRule:
        c.devices >= 3
          ? `Devices >= 3 (${c.devices})`
          : `Devices < 3 (${c.devices})`,
    },
    {
      label: `Cashback Amount ($${c.cashback})`,
      value: cashbackContrib,
      limeRule:
        c.cashback >= 150
          ? "Cashback >= $150"
          : `Cashback < $150 ($${c.cashback})`,
    },
  ];

  return { prob, shapFactors };
}

export function computeStrategyMetrics(params: {
  strategyId: StrategyId;
  activeStrategyId: StrategyId;
  retScope: RetentionScope;
  voucherPct: number;
  customCost: number;
  customSaveRate: number;
  useCustomRetParams: boolean;
  fin: FinancialCondition;
}): StrategyMetrics {
  const s = STRATEGIES[params.strategyId];
  let unitCost = s.defaultCost;
  let saveRate = s.defaultSaveRate;

  if (params.strategyId === "voucher") {
    const pct = params.voucherPct;
    unitCost = Number((params.fin.monthlyAmt * (pct / 100)).toFixed(2));
    saveRate = Math.min(68, Math.round(16 + pct * 1.9 - pct * pct * 0.015));
  }

  if (params.useCustomRetParams && params.strategyId === params.activeStrategyId) {
    unitCost = params.customCost;
    saveRate = params.customSaveRate;
  }

  let trueChurnersInCohort = 189;
  let totalFlagged = 241;
  let basisLabel = "Cost-Sensitive Cohort (241 flagged)";

  if (params.retScope === "full") {
    trueChurnersInCohort = 945;
    totalFlagged = 1205;
    basisLabel = "Full Dataset Scaled (1,205 flagged)";
  } else if (params.retScope === "smote") {
    trueChurnersInCohort = 156;
    totalFlagged = 168;
    basisLabel = "SMOTE Baseline Cohort (168 flagged)";
  }

  const effectiveCfn = Math.max(1, params.fin.cfn) + Math.max(0, params.fin.cac);
  const campaignCost = totalFlagged * unitCost;
  const retainedCustomers = Math.round(trueChurnersInCohort * (saveRate / 100));
  const revenueSaved = retainedCustomers * effectiveCfn;
  const netProfit = revenueSaved - campaignCost;
  const roi = campaignCost > 0 ? revenueSaved / campaignCost : 0;

  return {
    strategy: s,
    unitCost,
    saveRate,
    totalFlagged,
    trueChurnersInCohort,
    retainedCustomers,
    campaignCost,
    revenueSaved,
    netProfit,
    roi,
    basisLabel,
  };
}
