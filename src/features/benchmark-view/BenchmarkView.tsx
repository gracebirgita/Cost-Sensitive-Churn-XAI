"use client";

import { computeBenchmarkCosts, fmtCurrency } from "@/lib/calculators";
import {
  FINANCIAL_ATTRIBUTION,
  FINANCIAL_PRESETS,
  MODEL_BENCHMARKS,
} from "@/lib/defaultData";
import type {
  FinancialCondition,
  FinancialPresetId,
  ModelCostBreakdown,
} from "@/types/contracts";

interface BenchmarkViewProps {
  financial: FinancialCondition;
  showCmNotes: boolean;
  onApplyPreset: (preset: FinancialPresetId) => void;
  onUpdateField: (field: "cfn" | "cfp" | "cac", val: number) => void;
  onUpdateMonthlyAmt: (amt: number) => void;
  onToggleCmNotes: () => void;
}

function BenchmarkCostChart({ costs }: { costs: ModelCostBreakdown[] }) {
  const maxTotal = Math.max(...costs.map((c) => c.total), 1);
  const W = 540;
  const H = 210;
  const leftPad = 175;
  const rightPad = 85;
  const barAreaW = W - leftPad - rightPad;
  const legendY = H - 14;

  return (
    <div
      className="chart-box"
      style={{ minHeight: "220px", marginTop: "var(--space-md)" }}
    >
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label="Stacked bar chart comparing missed churn loss and retention offer cost across three models"
      >
        {costs.map((c, i) => {
          const y = 26 + i * 56;
          const barH = 24;
          const fnW = (c.fnCost / maxTotal) * barAreaW;
          const fpW = (c.fpCost / maxTotal) * barAreaW;
          const fnBarW = c.fnCost > 0 ? Math.max(3, fnW) : 0;
          const fpBarW = c.fpCost > 0 ? Math.max(3, fpW) : 0;
          const totalW = fnBarW + fpBarW;

          return (
            <g key={c.model.id}>
              <text
                x={leftPad - 12}
                y={y + 16}
                textAnchor="end"
                fontFamily="var(--font-body)"
                fontSize="13"
                fontWeight={i === 0 ? "600" : "400"}
                fill="var(--on-surface)"
              >
                {c.model.name}
              </text>
              <rect
                x={leftPad}
                y={y}
                width={fnBarW}
                height={barH}
                rx="4"
                fill="var(--data-2)"
              />
              <rect
                x={leftPad + fnBarW}
                y={y}
                width={fpBarW}
                height={barH}
                rx="4"
                fill="var(--data-1)"
              />
              <text
                x={leftPad + totalW + 10}
                y={y + 16}
                fontFamily="var(--font-label)"
                fontSize="13"
                fontWeight="600"
                fill="var(--on-surface)"
              >
                {fmtCurrency(c.total)}
              </text>
            </g>
          );
        })}

        <rect
          x={leftPad}
          y={legendY - 10}
          width="10"
          height="10"
          rx="2"
          fill="var(--data-2)"
        />
        <text
          x={leftPad + 16}
          y={legendY - 1}
          fontFamily="var(--font-label)"
          fontSize="11.5"
          fill="var(--on-surface-variant)"
        >
          Missed Churn Loss (FN)
        </text>
        <rect
          x={leftPad + 170}
          y={legendY - 10}
          width="10"
          height="10"
          rx="2"
          fill="var(--data-1)"
        />
        <text
          x={leftPad + 186}
          y={legendY - 1}
          fontFamily="var(--font-label)"
          fontSize="11.5"
          fill="var(--on-surface-variant)"
        >
          Retention Offer Cost (FP)
        </text>
      </svg>
    </div>
  );
}

export function BenchmarkView({
  financial,
  showCmNotes,
  onApplyPreset,
  onUpdateField,
  onUpdateMonthlyAmt,
  onToggleCmNotes,
}: BenchmarkViewProps) {
  const { effectiveCfn, costRatio, weight, costs, savedVsSmote, savedPct } =
    computeBenchmarkCosts(financial);

  return (
    <section
      id="panel-benchmark"
      className="tab-panel active"
      role="tabpanel"
      aria-labelledby="tab-btn-benchmark"
    >
      {/* Headline Outcome KPIs */}
      <div className="kpi-grid" aria-label="Benchmark headline figures">
        <div className="kpi-tile">
          <span className="kpi-label">Churn customers caught (Recall)</span>
          <span className="kpi-value accent">99%</span>
          <span className="kpi-caption">
            189 of 190 test churners detected (vs. 82% SMOTE)
          </span>
        </div>
        <div className="kpi-tile">
          <span className="kpi-label">Missed churners (False negatives)</span>
          <span className="kpi-value positive">1</span>
          <span className="kpi-caption">
            Down from 34 missed in Standard SMOTE
          </span>
        </div>
        <div className="kpi-tile">
          <span className="kpi-label">
            Net cost savings per 1,126 customers
          </span>
          <span
            className={`kpi-value ${savedVsSmote >= 0 ? "positive" : "warn"}`}
          >
            {fmtCurrency(savedVsSmote)}
          </span>
          <span className="kpi-caption">
            {savedVsSmote >= 0
              ? `${savedPct.toFixed(1)}% lower error cost vs. Standard SMOTE`
              : `Offer cost exceeds churn loss by ${fmtCurrency(
                  Math.abs(savedVsSmote)
                )}`}
          </span>
        </div>
        <div className="kpi-tile">
          <span className="kpi-label">Active cost-weight (w)</span>
          <span className="kpi-value">{weight.toFixed(1)}</span>
          <span className="kpi-caption">
            4.94 imbalance × {costRatio.toFixed(1)}× cost ratio
          </span>
        </div>
      </div>

      <div className="split-grid">
        {/* Left: Financial Cost Chart & Model Comparison Table */}
        <div className="tile">
          <div className="section-head">
            <h2 className="section-title">
              Total misclassification cost by approach
            </h2>
            <span className="badge-chip">1,126 test customers (20% holdout)</span>
          </div>
          <p className="quiet-note">
            Losing an active customer costs far more than sending an unnecessary
            retention offer. Weighting the ensemble shifts errors away from
            missed churners.
          </p>

          <BenchmarkCostChart costs={costs} />

          <div className="table-scroll" style={{ marginTop: "var(--space-lg)" }}>
            <table>
              <thead>
                <tr>
                  <th>Model</th>
                  <th className="num">Churn Recall</th>
                  <th className="num">ROC-AUC</th>
                  <th className="num">Missed (FN)</th>
                  <th className="num">Extra Offers (FP)</th>
                  <th className="num">Total Error Cost</th>
                </tr>
              </thead>
              <tbody>
                {costs.map((c, idx) => (
                  <tr key={c.model.id}>
                    <td>
                      <strong>{c.model.name}</strong>
                      {idx === 0 && (
                        <span
                          className="badge-chip"
                          style={{ marginLeft: "0.4rem" }}
                        >
                          Proposed
                        </span>
                      )}
                    </td>
                    <td className="num">
                      {(c.model.recallChurn * 100).toFixed(0)}%
                    </td>
                    <td className="num">{c.model.auc.toFixed(4)}</td>
                    <td className="num">{c.model.fn}</td>
                    <td className="num">{c.model.fp}</td>
                    <td className="num">
                      <strong>{fmtCurrency(c.total)}</strong>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right: Editable Financial Inputs */}
        <div className="tile">
          <div className="section-head">
            <h2 className="section-title">Company financial condition</h2>
          </div>
          <div className="field-stack">
            <div className="field-group">
              <label htmlFor="fin-preset">Industry profile preset</label>
              <select
                id="fin-preset"
                value={financial.preset}
                onChange={(e) =>
                  onApplyPreset(e.target.value as FinancialPresetId)
                }
              >
                {Object.values(FINANCIAL_PRESETS).map((p) => (
                  <option key={p.preset} value={p.preset}>
                    {p.label}
                  </option>
                ))}
                <option value="custom">Custom Values</option>
              </select>
            </div>

            <div className="field-row">
              <div className="field-group">
                <label htmlFor="input-cfn">
                  Annual loss per missed churn (CFN, $)
                </label>
                <input
                  type="number"
                  id="input-cfn"
                  min={50}
                  max={10000}
                  step={10}
                  value={financial.cfn}
                  onChange={(e) => onUpdateField("cfn", Number(e.target.value))}
                />
              </div>
              <div className="field-group">
                <label htmlFor="input-cfp">Retention offer cost (CFP, $)</label>
                <input
                  type="number"
                  id="input-cfp"
                  min={5}
                  max={2000}
                  step={5}
                  value={financial.cfp}
                  onChange={(e) => onUpdateField("cfp", Number(e.target.value))}
                />
              </div>
            </div>

            <div className="formula-pill">
              <span>
                w = (4,682 / 948) × ({fmtCurrency(effectiveCfn)} /{" "}
                {fmtCurrency(financial.cfp)}) =
              </span>
              <strong>{weight.toFixed(2)}</strong>
            </div>

            <details className="disclosure">
              <summary>Secondary model &amp; CAC parameters</summary>
              <div className="disclosure-body">
                <div className="field-row">
                  <div className="field-group">
                    <label htmlFor="input-monthly-amt">
                      Avg. monthly spend (AMT, $)
                    </label>
                    <input
                      type="number"
                      id="input-monthly-amt"
                      min={10}
                      max={1000}
                      step={5}
                      value={financial.monthlyAmt}
                      onChange={(e) =>
                        onUpdateMonthlyAmt(Number(e.target.value))
                      }
                    />
                  </div>
                  <div className="field-group">
                    <label htmlFor="input-cac">
                      Reacquisition CAC buffer ($)
                    </label>
                    <input
                      type="number"
                      id="input-cac"
                      min={0}
                      max={1000}
                      step={10}
                      value={financial.cac}
                      onChange={(e) =>
                        onUpdateField("cac", Number(e.target.value))
                      }
                    />
                  </div>
                </div>
                <p className="quiet-note">
                  Pre-loaded dataset: Kaggle E-Commerce Churn (5,630 customers:
                  4,682 non-churn, 948 churn; 80:20 split). Ensemble blends
                  XGBoost, CatBoost, LightGBM, and Random Forest via soft voting.
                </p>
              </div>
            </details>

            <p className="footnote-label">{FINANCIAL_ATTRIBUTION}</p>
          </div>
        </div>
      </div>

      {/* Confusion Matrices & Ensemble Architecture */}
      <div className="tile">
        <div className="section-head">
          <h2 className="section-title">
            Prediction outcomes on 1,126 unseen customers
          </h2>
          <button
            type="button"
            className="link-action"
            onClick={onToggleCmNotes}
          >
            {showCmNotes
              ? "Hide model architecture notes"
              : "Show model architecture notes"}
          </button>
        </div>

        <div className="cm-grid">
          {MODEL_BENCHMARKS.map((m) => (
            <div key={m.id} className="cm-card">
              <h3 className="cm-title">{m.name}</h3>
              <div className="cm-matrix">
                <div className="cm-cell highlight-good">
                  <span className="cm-num">{m.tp}</span>
                  <span className="cm-sub">Caught Churn (TP)</span>
                </div>
                <div className={`cm-cell ${m.fn > 5 ? "highlight-fn" : ""}`}>
                  <span className="cm-num">{m.fn}</span>
                  <span className="cm-sub">Missed Churn (FN)</span>
                </div>
                <div className="cm-cell">
                  <span className="cm-num">{m.fp}</span>
                  <span className="cm-sub">Extra Offer (FP)</span>
                </div>
                <div className="cm-cell">
                  <span className="cm-num">{m.tn}</span>
                  <span className="cm-sub">True Non-Churn (TN)</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {showCmNotes && (
          <div style={{ marginTop: "var(--space-md)" }}>
            <div className="insight-strip">
              <strong>
                Why Cost-Sensitive Soft Voting outperforms SMOTE &amp; single
                models
              </strong>
              <p>
                Standard SMOTE creates synthetic minority rows that can
                introduce noise, yet still misses 34 churning customers (82%
                recall). A single self-trained Random Forest model lacks
                multi-architecture error correction and misses 53 churners (72%
                recall). Embedding the cost ratio directly into XGBoost,
                CatBoost, LightGBM (scale_pos_weight) and Random Forest
                (class_weight) achieves 0.9980 ROC-AUC and cuts false negatives
                to 1.
              </p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
