"use client";

import { computeStrategyMetrics, fmtCurrency } from "@/lib/calculators";
import { SIMULATION_ATTRIBUTION } from "@/lib/defaultData";
import type {
  FinancialCondition,
  RetentionScope,
  StrategyId,
  StrategyMetrics,
} from "@/types/contracts";

interface RetentionSimulatorViewProps {
  strategy: StrategyId;
  retScope: RetentionScope;
  voucherPct: number;
  customCost: number;
  customSaveRate: number;
  useCustomRetParams: boolean;
  financial: FinancialCondition;
  onSelectStrategy: (id: StrategyId) => void;
  onUpdateScope: (scope: RetentionScope) => void;
  onUpdateVoucherPct: (pct: number) => void;
  onUpdateCustomParams: (cost: number, saveRate: number) => void;
  onResetDefaults: () => void;
}

const STRATEGY_CARDS: { id: StrategyId; title: string; meta: string }[] = [
  {
    id: "direct",
    title: "Direct Follow-Up",
    meta: "Personal support call & complaint resolution. Highest save rate (55%).",
  },
  {
    id: "voucher",
    title: "Voucher Discount %",
    meta: "Targeted checkout discount calibrated to churn risk.",
  },
  {
    id: "email",
    title: "Email Follow-Up",
    meta: "Automated personalized win-back sequence. Moderate save rate (28%).",
  },
  {
    id: "notify",
    title: "Regular E-Commerce Product Notifications",
    meta: "Curated in-app restock & cashback nudges. Lowest cost ($0.75/user).",
  },
];

function RetentionComparisonSvg({
  allMetrics,
  activeStrategy,
}: {
  allMetrics: StrategyMetrics[];
  activeStrategy: StrategyId;
}) {
  const maxProfit = Math.max(
    ...allMetrics.map((m) => Math.max(0, m.netProfit)),
    1
  );
  const W = 540;
  const H = 235;
  const leftPad = 195;
  const rightPad = 95;
  const barAreaW = W - leftPad - rightPad;

  return (
    <div className="chart-box" style={{ minHeight: "240px" }}>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label="Net profit comparison bar chart across four retention follow-up strategies"
      >
        {allMetrics.map((m, i) => {
          const y = 22 + i * 50;
          const isSelected = m.strategy.id === activeStrategy;
          const w = Math.max(
            4,
            (Math.max(0, m.netProfit) / maxProfit) * barAreaW
          );
          const shortName =
            m.strategy.id === "notify"
              ? "Product Notifications"
              : m.strategy.name;

          return (
            <g key={m.strategy.id}>
              <text
                x={leftPad - 12}
                y={y + 17}
                textAnchor="end"
                fontFamily="var(--font-body)"
                fontSize="12.5"
                fontWeight={isSelected ? "600" : "400"}
                fill="var(--on-surface)"
              >
                {shortName}
              </text>
              <rect
                x={leftPad}
                y={y}
                width={w}
                height="24"
                rx="5"
                fill={isSelected ? "var(--data-1)" : "var(--data-context)"}
              />
              <text
                x={leftPad + w + 10}
                y={y + 17}
                fontFamily="var(--font-label)"
                fontSize="12.5"
                fontWeight={isSelected ? "600" : "500"}
                fill={isSelected ? "var(--primary)" : "var(--on-surface-variant)"}
              >
                {fmtCurrency(m.netProfit)}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export function RetentionSimulatorView({
  strategy,
  retScope,
  voucherPct,
  customCost,
  customSaveRate,
  useCustomRetParams,
  financial,
  onSelectStrategy,
  onUpdateScope,
  onUpdateVoucherPct,
  onUpdateCustomParams,
  onResetDefaults,
}: RetentionSimulatorViewProps) {
  const allMetrics = (["direct", "voucher", "email", "notify"] as const).map(
    (id) =>
      computeStrategyMetrics({
        strategyId: id,
        activeStrategyId: strategy,
        retScope,
        voucherPct,
        customCost,
        customSaveRate,
        useCustomRetParams,
        fin: financial,
      })
  );

  const active =
    allMetrics.find((m) => m.strategy.id === strategy) ?? allMetrics[0];

  return (
    <section
      id="panel-retention"
      className="tab-panel active"
      role="tabpanel"
      aria-labelledby="tab-btn-retention"
    >
      {/* Headline Campaign Financials */}
      <div className="kpi-grid">
        <div className="kpi-tile">
          <span className="kpi-label">Projected campaign cost</span>
          <span className="kpi-value">{fmtCurrency(active.campaignCost)}</span>
          <span className="kpi-caption">
            Targeted at {active.totalFlagged.toLocaleString("en-US")} flagged
            customers
          </span>
        </div>
        <div className="kpi-tile">
          <span className="kpi-label">Revenue saved</span>
          <span className="kpi-value accent">
            {fmtCurrency(active.revenueSaved)}
          </span>
          <span className="kpi-caption">
            {active.retainedCustomers.toLocaleString("en-US")} of{" "}
            {active.trueChurnersInCohort.toLocaleString("en-US")} true churners
            retained
          </span>
        </div>
        <div className="kpi-tile">
          <span className="kpi-label">Projected net profit</span>
          <span
            className={`kpi-value ${
              active.netProfit >= 0 ? "positive" : "warn"
            }`}
          >
            {fmtCurrency(active.netProfit)}
          </span>
          <span className="kpi-caption">
            {active.roi.toFixed(1)}× return on retention spend
          </span>
        </div>
      </div>

      {/* Strategy Cards */}
      <div>
        <div className="section-head">
          <h2 className="section-title">Select retention follow-up strategy</h2>
          <p className="footnote-label" style={{ margin: 0 }}>
            {SIMULATION_ATTRIBUTION}
          </p>
        </div>
        <div
          className="strategy-grid"
          role="group"
          aria-label="Retention strategies"
        >
          {STRATEGY_CARDS.map((card) => (
            <button
              key={card.id}
              type="button"
              className="strategy-card"
              aria-pressed={strategy === card.id}
              onClick={() => onSelectStrategy(card.id)}
            >
              <span className="strategy-card-title">{card.title}</span>
              <span className="strategy-card-meta">{card.meta}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="split-grid">
        {/* Left: All-Strategy Net Profit Chart */}
        <div className="tile">
          <div className="section-head">
            <h3 className="section-title">
              Net profit across all four strategies
            </h3>
            <span className="badge-chip">{active.basisLabel}</span>
          </div>
          <RetentionComparisonSvg
            allMetrics={allMetrics}
            activeStrategy={strategy}
          />
          <p className="footnote-label">
            {SIMULATION_ATTRIBUTION} — Revenue saved uses your Annual Loss per
            Missed Churn ($CFN) from Tab 1.
          </p>
        </div>

        {/* Right: Strategy Controls */}
        <div className="tile">
          <div className="section-head">
            <h3 className="section-title">Campaign parameters</h3>
          </div>
          <div className="field-stack">
            <div className="field-group">
              <label htmlFor="ret-scope">Target audience scope</label>
              <select
                id="ret-scope"
                value={retScope}
                onChange={(e) =>
                  onUpdateScope(e.target.value as RetentionScope)
                }
              >
                <option value="test">
                  Test Holdout Flagged Cohort (241 flagged / 1,126)
                </option>
                <option value="full">
                  Full Dataset Scaled (1,205 flagged / 5,630)
                </option>
                <option value="smote">
                  Compare vs. SMOTE Cohort (168 flagged / 1,126)
                </option>
              </select>
            </div>

            {strategy === "voucher" && (
              <div className="field-group">
                <label htmlFor="voucher-pct">
                  Voucher discount %{" "}
                  <span className="label-hint">{voucherPct}%</span>
                </label>
                <input
                  type="range"
                  id="voucher-pct"
                  min={5}
                  max={40}
                  step={1}
                  value={voucherPct}
                  onChange={(e) => onUpdateVoucherPct(Number(e.target.value))}
                />
                <p className="quiet-note">
                  Higher discounts lift save rate with diminishing returns while
                  raising redemption cost.
                </p>
              </div>
            )}

            <div className="insight-strip">
              <strong>
                {active.strategy.name} · {active.saveRate}% save rate ·{" "}
                {fmtCurrency(active.unitCost)}/customer
              </strong>
              <p>{active.strategy.desc}</p>
            </div>

            <details className="disclosure">
              <summary>Tune outreach cost &amp; save rate assumptions</summary>
              <div className="disclosure-body">
                <div className="field-row">
                  <div className="field-group">
                    <label htmlFor="ret-custom-cost">
                      Cost per reached customer ($)
                    </label>
                    <input
                      type="number"
                      id="ret-custom-cost"
                      min={0.25}
                      max={500}
                      step={0.5}
                      value={useCustomRetParams ? customCost : active.unitCost}
                      onChange={(e) =>
                        onUpdateCustomParams(
                          Number(e.target.value),
                          useCustomRetParams ? customSaveRate : active.saveRate
                        )
                      }
                    />
                  </div>
                  <div className="field-group">
                    <label htmlFor="ret-custom-save">
                      Expected save rate (%)
                    </label>
                    <input
                      type="number"
                      id="ret-custom-save"
                      min={1}
                      max={95}
                      step={1}
                      value={
                        useCustomRetParams ? customSaveRate : active.saveRate
                      }
                      onChange={(e) =>
                        onUpdateCustomParams(
                          useCustomRetParams ? customCost : active.unitCost,
                          Number(e.target.value)
                        )
                      }
                    />
                  </div>
                </div>
                <button
                  type="button"
                  className="btn-quiet"
                  onClick={onResetDefaults}
                >
                  Restore strategy defaults
                </button>
              </div>
            </details>
          </div>
        </div>
      </div>
    </section>
  );
}
