"use client";

import { useState } from "react";
import { computeStrategyMetrics } from "@/lib/calculators";
import { CUSTOMER_PERSONAS, FINANCIAL_PRESETS } from "@/lib/defaultData";
import type {
  CustomerProfile,
  FinancialCondition,
  FinancialPresetId,
  PersonaId,
  RetentionScope,
  StrategyId,
  StudioTab,
  XaiMode,
} from "@/types/contracts";

export function useChurnWorkbench(initialTab: StudioTab = "benchmark") {
  const [activeTab, setActiveTab] = useState<StudioTab>(initialTab);

  const [financial, setFinancial] = useState<FinancialCondition>({
    preset: "paper",
    cfn: FINANCIAL_PRESETS.paper.cfn,
    cfp: FINANCIAL_PRESETS.paper.cfp,
    monthlyAmt: FINANCIAL_PRESETS.paper.monthlyAmt,
    cac: FINANCIAL_PRESETS.paper.cac,
  });

  const [showCmNotes, setShowCmNotes] = useState(false);

  const [xaiMode, setXaiMode] = useState<XaiMode>("global");
  const [persona, setPersona] = useState<PersonaId>("maya");
  const [customer, setCustomer] = useState<CustomerProfile>({
    tenure: CUSTOMER_PERSONAS.maya.tenure,
    complain: CUSTOMER_PERSONAS.maya.complain,
    satisfaction: CUSTOMER_PERSONAS.maya.satisfaction,
    addresses: CUSTOMER_PERSONAS.maya.addresses,
    cashback: CUSTOMER_PERSONAS.maya.cashback,
    devices: CUSTOMER_PERSONAS.maya.devices,
  });

  const [strategy, setStrategy] = useState<StrategyId>("direct");
  const [retScope, setRetScope] = useState<RetentionScope>("test");
  const [voucherPct, setVoucherPct] = useState(15);
  const [customCost, setCustomCost] = useState(28);
  const [customSaveRate, setCustomSaveRate] = useState(55);
  const [useCustomRetParams, setUseCustomRetParams] = useState(false);

  const applyPreset = (presetId: FinancialPresetId) => {
    if (presetId === "custom") {
      setFinancial((prev) => ({ ...prev, preset: "custom" }));
      return;
    }
    const p = FINANCIAL_PRESETS[presetId];
    setFinancial({
      preset: p.preset,
      cfn: p.cfn,
      cfp: p.cfp,
      monthlyAmt: p.monthlyAmt,
      cac: p.cac,
    });
  };

  const updateFinancialField = (
    field: "cfn" | "cfp" | "cac",
    rawValue: number
  ) => {
    const safeVal =
      field === "cac"
        ? Math.max(0, Math.min(10000, rawValue || 0))
        : Math.max(1, Math.min(100000, rawValue || 1));
    setFinancial((prev) => ({
      ...prev,
      preset: "custom",
      [field]: safeVal,
    }));
  };

  const updateMonthlyAmt = (rawAmt: number) => {
    const amt = Math.max(10, Math.min(10000, rawAmt || 85));
    setFinancial((prev) => ({
      ...prev,
      preset: "custom",
      monthlyAmt: amt,
      cfn: Math.round(amt * 12),
      cfp: Math.round(amt * 2),
    }));
  };

  const selectPersona = (key: Exclude<PersonaId, "custom">) => {
    const p = CUSTOMER_PERSONAS[key];
    setPersona(key);
    setCustomer({
      tenure: p.tenure,
      complain: p.complain,
      satisfaction: p.satisfaction,
      addresses: p.addresses,
      cashback: p.cashback,
      devices: p.devices,
    });
  };

  const updateCustomerField = <K extends keyof CustomerProfile>(
    field: K,
    value: CustomerProfile[K]
  ) => {
    setPersona("custom");
    setCustomer((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const selectStrategy = (stratId: StrategyId) => {
    setStrategy(stratId);
    setUseCustomRetParams(false);
    const m = computeStrategyMetrics({
      strategyId: stratId,
      activeStrategyId: stratId,
      retScope,
      voucherPct,
      customCost,
      customSaveRate,
      useCustomRetParams: false,
      fin: financial,
    });
    setCustomCost(m.unitCost);
    setCustomSaveRate(m.saveRate);
  };

  const updateRetentionScope = (scope: RetentionScope) => {
    setRetScope(scope);
    setUseCustomRetParams(false);
    const m = computeStrategyMetrics({
      strategyId: strategy,
      activeStrategyId: strategy,
      retScope: scope,
      voucherPct,
      customCost,
      customSaveRate,
      useCustomRetParams: false,
      fin: financial,
    });
    setCustomCost(m.unitCost);
    setCustomSaveRate(m.saveRate);
  };

  const updateVoucherPct = (pct: number) => {
    const clamped = Math.max(5, Math.min(40, pct || 15));
    setVoucherPct(clamped);
    setUseCustomRetParams(false);
    const m = computeStrategyMetrics({
      strategyId: strategy,
      activeStrategyId: strategy,
      retScope,
      voucherPct: clamped,
      customCost,
      customSaveRate,
      useCustomRetParams: false,
      fin: financial,
    });
    setCustomCost(m.unitCost);
    setCustomSaveRate(m.saveRate);
  };

  const updateCustomRetentionParams = (cost: number, saveRate: number) => {
    setCustomCost(Math.max(0.25, Math.min(500, cost || 0.25)));
    setCustomSaveRate(Math.min(95, Math.max(1, saveRate || 1)));
    setUseCustomRetParams(true);
  };

  const resetStrategyDefaults = () => {
    setUseCustomRetParams(false);
    setVoucherPct(15);
    const m = computeStrategyMetrics({
      strategyId: strategy,
      activeStrategyId: strategy,
      retScope,
      voucherPct: 15,
      customCost,
      customSaveRate,
      useCustomRetParams: false,
      fin: financial,
    });
    setCustomCost(m.unitCost);
    setCustomSaveRate(m.saveRate);
  };

  return {
    activeTab,
    setActiveTab,
    financial,
    applyPreset,
    updateFinancialField,
    updateMonthlyAmt,
    showCmNotes,
    toggleCmNotes: () => setShowCmNotes((prev) => !prev),
    xaiMode,
    setXaiMode,
    persona,
    selectPersona,
    customer,
    updateCustomerField,
    strategy,
    selectStrategy,
    retScope,
    updateRetentionScope,
    voucherPct,
    updateVoucherPct,
    customCost,
    customSaveRate,
    useCustomRetParams,
    updateCustomRetentionParams,
    resetStrategyDefaults,
  };
}
