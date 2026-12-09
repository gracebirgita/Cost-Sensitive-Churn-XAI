"use client";

import type { StudioTab } from "@/types/contracts";

interface StudioHeaderProps {
  activeTab: StudioTab;
  onSelectTab: (tab: StudioTab) => void;
}

const TABS: { id: StudioTab; label: string }[] = [
  { id: "benchmark", label: "Model & Financial Benchmark" },
  { id: "xai", label: "XAI Customer Simulator" },
  { id: "retention", label: "Retention & Profit Simulator" },
];

export function StudioHeader({ activeTab, onSelectTab }: StudioHeaderProps) {
  return (
    <header className="studio-header">
      <h1 className="studio-title">E-Commerce Churn Decision Analysis</h1>
      <p className="studio-context">
        Compare cost-aware retention models, inspect why the AI flags individual
        customers, and test follow-up ROI before launching a campaign.
      </p>
      <nav className="nav-wrap" aria-label="Workspace views">
        <div className="tab-track" role="tablist">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              className="tab-btn"
              role="tab"
              id={`tab-btn-${t.id}`}
              aria-selected={activeTab === t.id}
              aria-controls={`panel-${t.id}`}
              onClick={() => onSelectTab(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>
      </nav>
    </header>
  );
}
