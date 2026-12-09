"use client";

import { StudioHeader } from "@/components/layout/StudioHeader";
import { BenchmarkView } from "@/features/benchmark-view/BenchmarkView";
import { RetentionSimulatorView } from "@/features/followup-simulator/RetentionSimulatorView";
import { XaiSimulatorView } from "@/features/xai-simulator/XaiSimulatorView";
import { useChurnWorkbench } from "@/hooks/useChurnWorkbench";
import type { StudioTab } from "@/types/contracts";

interface StudioWorkbenchProps {
  initialTab?: StudioTab;
}

export function StudioWorkbench({
  initialTab = "benchmark",
}: StudioWorkbenchProps) {
  const wb = useChurnWorkbench(initialTab);

  return (
    <div className="app-shell">
      <StudioHeader activeTab={wb.activeTab} onSelectTab={wb.setActiveTab} />

      <main>
        {wb.activeTab === "benchmark" && (
          <BenchmarkView
            financial={wb.financial}
            showCmNotes={wb.showCmNotes}
            onApplyPreset={wb.applyPreset}
            onUpdateField={wb.updateFinancialField}
            onUpdateMonthlyAmt={wb.updateMonthlyAmt}
            onToggleCmNotes={wb.toggleCmNotes}
          />
        )}

        {wb.activeTab === "xai" && (
          <XaiSimulatorView
            xaiMode={wb.xaiMode}
            persona={wb.persona}
            customer={wb.customer}
            onSetXaiMode={wb.setXaiMode}
            onSelectPersona={wb.selectPersona}
            onUpdateCustomerField={wb.updateCustomerField}
          />
        )}

        {wb.activeTab === "retention" && (
          <RetentionSimulatorView
            strategy={wb.strategy}
            retScope={wb.retScope}
            voucherPct={wb.voucherPct}
            customCost={wb.customCost}
            customSaveRate={wb.customSaveRate}
            useCustomRetParams={wb.useCustomRetParams}
            financial={wb.financial}
            onSelectStrategy={wb.selectStrategy}
            onUpdateScope={wb.updateRetentionScope}
            onUpdateVoucherPct={wb.updateVoucherPct}
            onUpdateCustomParams={wb.updateCustomRetentionParams}
            onResetDefaults={wb.resetStrategyDefaults}
          />
        )}
      </main>

      <footer className="studio-footer">
        Grounded in Hadhinata &amp; Sidharta (2026),{" "}
        <a
          href="https://www.sciencedirect.com/science/article/pii/S1877050926028577"
          target="_blank"
          rel="noopener noreferrer"
        >
          &ldquo;Cost-Sensitive Heterogeneous Ensemble Learning for E-commerce
          Customer Churn Prediction with Explainable AI&rdquo;
        </a>
        , Procedia Computer Science 289 (2026) 49–58, and the Kaggle E-Commerce
        Customer Churn dataset (n = 5,630).
      </footer>
    </div>
  );
}
