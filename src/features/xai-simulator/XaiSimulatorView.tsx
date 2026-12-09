"use client";

import { computeLocalExplanation } from "@/lib/calculators";
import { CUSTOMER_PERSONAS, SHAP_GLOBAL_DRIVERS } from "@/lib/defaultData";
import type {
  CustomerProfile,
  LocalXaiFactor,
  PersonaId,
  XaiMode,
} from "@/types/contracts";

interface XaiSimulatorViewProps {
  xaiMode: XaiMode;
  persona: PersonaId;
  customer: CustomerProfile;
  onSetXaiMode: (mode: XaiMode) => void;
  onSelectPersona: (key: Exclude<PersonaId, "custom">) => void;
  onUpdateCustomerField: <K extends keyof CustomerProfile>(
    field: K,
    val: CustomerProfile[K]
  ) => void;
}

function ShapGlobalSvg() {
  const W = 540;
  const H = 290;
  const leftPad = 185;
  const rightPad = 70;
  const barAreaW = W - leftPad - rightPad;
  const maxVal = 0.45;

  return (
    <div className="chart-box" style={{ minHeight: "290px" }}>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label="Horizontal bar chart of global SHAP feature drivers"
      >
        {SHAP_GLOBAL_DRIVERS.map((d, i) => {
          const y = 20 + i * 44;
          const bw = (d.importance / maxVal) * barAreaW;
          const fillColor = d.direction > 0 ? "var(--data-2)" : "var(--data-1)";
          const dirText =
            d.direction > 0 ? "+ Increases churn" : "− Lowers churn";

          return (
            <g key={d.feature}>
              <text
                x={leftPad - 12}
                y={y + 15}
                textAnchor="end"
                fontFamily="var(--font-body)"
                fontSize="12.5"
                fontWeight="500"
                fill="var(--on-surface)"
              >
                {d.feature}
              </text>
              <rect
                x={leftPad}
                y={y}
                width={bw}
                height="22"
                rx="4"
                fill={fillColor}
              />
              <text
                x={leftPad + bw + 8}
                y={y + 15}
                fontFamily="var(--font-label)"
                fontSize="11.5"
                fill="var(--on-surface-variant)"
              >
                {dirText}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function LocalXaiSvg({
  factors,
  mode,
}: {
  factors: LocalXaiFactor[];
  mode: "shap-local" | "lime-local";
}) {
  const W = 580;
  const H = 260;
  const centerX = 365;
  const maxAbs = Math.max(...factors.map((f) => Math.abs(f.value)), 1.2);
  const halfBarW = 115;

  return (
    <div className="chart-box" style={{ minHeight: "280px" }}>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label="Diverging bar chart showing feature contributions toward Churn or Not Churn"
      >
        <line
          x1={centerX}
          y1="14"
          x2={centerX}
          y2={H - 28}
          stroke="var(--outline)"
          strokeWidth="1"
        />
        {factors.map((f, i) => {
          const y = 24 + i * 42;
          const label = mode === "lime-local" ? f.limeRule : f.label;
          const w = (Math.abs(f.value) / maxAbs) * halfBarW;
          const isPos = f.value > 0;
          const x = isPos ? centerX : centerX - w;
          const fill = isPos ? "var(--data-2)" : "var(--data-1)";
          const valText = `${isPos ? "+" : "−"}${Math.abs(f.value).toFixed(2)}`;
          const valX = isPos ? centerX + w + 8 : centerX - w - 8;
          const valAnchor = isPos ? "start" : "end";

          return (
            <g key={f.label}>
              <text
                x="10"
                y={y + 15}
                fontFamily="var(--font-body)"
                fontSize="12"
                fill="var(--on-surface)"
              >
                {label}
              </text>
              <rect
                x={x}
                y={y}
                width={Math.max(4, w)}
                height="20"
                rx="4"
                fill={fill}
              />
              <text
                x={valX}
                y={y + 15}
                textAnchor={valAnchor}
                fontFamily="var(--font-label)"
                fontSize="11.5"
                fontWeight="500"
                fill="var(--on-surface-variant)"
              >
                {valText}
              </text>
            </g>
          );
        })}
        <text
          x={centerX - 10}
          y={H - 6}
          textAnchor="end"
          fontFamily="var(--font-label)"
          fontSize="11"
          fill="var(--data-1)"
        >
          ← Pushes toward Not Churn
        </text>
        <text
          x={centerX + 10}
          y={H - 6}
          textAnchor="start"
          fontFamily="var(--font-label)"
          fontSize="11"
          fill="var(--data-2)"
        >
          Pushes toward Churn →
        </text>
      </svg>
    </div>
  );
}

export function XaiSimulatorView({
  xaiMode,
  persona,
  customer,
  onSetXaiMode,
  onSelectPersona,
  onUpdateCustomerField,
}: XaiSimulatorViewProps) {
  const localRes = computeLocalExplanation(customer);
  const pct = Math.round(localRes.prob * 100);
  const isChurn = localRes.prob >= 0.5;
  const sorted = [...localRes.shapFactors].sort(
    (a, b) => Math.abs(b.value) - Math.abs(a.value)
  );
  const top1 = sorted[0];
  const top2 = sorted[1];

  const driverDesc = (f: LocalXaiFactor) =>
    f.value > 0
      ? `${f.label} pushes risk upward`
      : `${f.label} anchors loyalty downward`;

  const actionText = isChurn
    ? "Prioritize a direct follow-up or targeted incentive before the next billing cycle."
    : "No costly retention voucher needed; maintain standard product notifications.";

  const activePersonaObj =
    persona !== "custom" ? CUSTOMER_PERSONAS[persona] : null;

  return (
    <section
      id="panel-xai"
      className="tab-panel active"
      role="tabpanel"
      aria-labelledby="tab-btn-xai"
    >
      <div className="tile">
        <div className="section-head">
          <h2 className="section-title">Explainable AI (XAI) perspective</h2>
          <div className="sub-track" role="group" aria-label="Explanation mode">
            <button
              type="button"
              className="sub-btn"
              aria-pressed={xaiMode === "global"}
              onClick={() => onSetXaiMode("global")}
            >
              SHAP Global
            </button>
            <button
              type="button"
              className="sub-btn"
              aria-pressed={xaiMode === "shap-local"}
              onClick={() => onSetXaiMode("shap-local")}
            >
              SHAP Local
            </button>
            <button
              type="button"
              className="sub-btn"
              aria-pressed={xaiMode === "lime-local"}
              onClick={() => onSetXaiMode("lime-local")}
            >
              LIME Local
            </button>
          </div>
        </div>
        <p className="quiet-note">
          {xaiMode === "global"
            ? "SHAP Global ranks which customer behaviors drive churn across all 5,630 e-commerce accounts."
            : xaiMode === "shap-local"
            ? "SHAP Local breaks down how each attribute shifts an individual customer away from or toward the dataset baseline."
            : "LIME Local fits an interpretable linear threshold explanation around the selected customer's exact profile."}
        </p>
      </div>

      {xaiMode === "global" ? (
        <div className="split-grid">
          <div className="tile">
            <div className="section-head">
              <h3 className="section-title">
                Global feature drivers (Mean |SHAP|)
              </h3>
              <span className="badge-chip">All 5,630 customers</span>
            </div>
            <ShapGlobalSvg />
            <p className="footnote-label">
              Blue bars indicate longer or higher values lower churn risk;
              orange bars indicate higher values push customers toward churn.
            </p>
          </div>

          <div className="tile">
            <div className="section-head">
              <h3 className="section-title">Plain-language driver guide</h3>
            </div>
            <div className="field-stack">
              {SHAP_GLOBAL_DRIVERS.slice(0, 4).map((d) => (
                <div key={d.feature} className="insight-strip">
                  <strong>
                    {d.feature} — {d.businessLabel}
                  </strong>
                  <p>{d.summary}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "minmax(0, 1fr)",
            gap: "var(--space-lg)",
          }}
        >
          <div className="tile">
            <div className="section-head">
              <h3 className="section-title">Select or customize a customer</h3>
              <span className={`badge-chip ${isChurn ? "risk" : "safe"}`}>
                {isChurn
                  ? `Predicted Churn · ${pct}% risk`
                  : `Not Churn · ${100 - pct}% safe`}
              </span>
            </div>

            <div
              className="persona-pills"
              role="group"
              aria-label="Customer presets"
            >
              {(["maya", "daniel", "priya"] as const).map((k) => {
                const p = CUSTOMER_PERSONAS[k];
                const isRisk = k !== "maya";
                return (
                  <button
                    key={k}
                    type="button"
                    className="persona-pill"
                    aria-pressed={persona === k}
                    onClick={() => onSelectPersona(k)}
                  >
                    <span
                      className={`dot-indicator ${
                        isRisk ? "dot-risk" : "dot-safe"
                      }`}
                    />
                    {p.name}
                  </button>
                );
              })}
            </div>

            <details className="disclosure">
              <summary>Adjust customer attributes manually</summary>
              <div className="disclosure-body">
                <div className="field-row">
                  <div className="field-group">
                    <label htmlFor="cust-tenure">
                      Tenure (months){" "}
                      <span className="label-hint">{customer.tenure} mo</span>
                    </label>
                    <input
                      type="range"
                      id="cust-tenure"
                      min={0}
                      max={36}
                      step={1}
                      value={customer.tenure}
                      onChange={(e) =>
                        onUpdateCustomerField("tenure", Number(e.target.value))
                      }
                    />
                  </div>
                  <div className="field-group">
                    <label htmlFor="cust-complain">
                      Recent complaint filed
                    </label>
                    <select
                      id="cust-complain"
                      value={String(customer.complain)}
                      onChange={(e) =>
                        onUpdateCustomerField(
                          "complain",
                          Number(e.target.value) === 1 ? 1 : 0
                        )
                      }
                    >
                      <option value="0">No (0)</option>
                      <option value="1">Yes (1)</option>
                    </select>
                  </div>
                  <div className="field-group">
                    <label htmlFor="cust-sat">
                      Satisfaction score (1–5){" "}
                      <span className="label-hint">
                        {customer.satisfaction}
                      </span>
                    </label>
                    <input
                      type="range"
                      id="cust-sat"
                      min={1}
                      max={5}
                      step={1}
                      value={customer.satisfaction}
                      onChange={(e) =>
                        onUpdateCustomerField(
                          "satisfaction",
                          Number(e.target.value)
                        )
                      }
                    />
                  </div>
                </div>

                <div className="field-row">
                  <div className="field-group">
                    <label htmlFor="cust-addr">
                      Registered addresses{" "}
                      <span className="label-hint">{customer.addresses}</span>
                    </label>
                    <input
                      type="range"
                      id="cust-addr"
                      min={1}
                      max={10}
                      step={1}
                      value={customer.addresses}
                      onChange={(e) =>
                        onUpdateCustomerField(
                          "addresses",
                          Number(e.target.value)
                        )
                      }
                    />
                  </div>
                  <div className="field-group">
                    <label htmlFor="cust-cashback">
                      Monthly cashback ($){" "}
                      <span className="label-hint">${customer.cashback}</span>
                    </label>
                    <input
                      type="range"
                      id="cust-cashback"
                      min={50}
                      max={300}
                      step={5}
                      value={customer.cashback}
                      onChange={(e) =>
                        onUpdateCustomerField(
                          "cashback",
                          Number(e.target.value)
                        )
                      }
                    />
                  </div>
                  <div className="field-group">
                    <label htmlFor="cust-devices">
                      Devices registered{" "}
                      <span className="label-hint">{customer.devices}</span>
                    </label>
                    <input
                      type="range"
                      id="cust-devices"
                      min={1}
                      max={6}
                      step={1}
                      value={customer.devices}
                      onChange={(e) =>
                        onUpdateCustomerField("devices", Number(e.target.value))
                      }
                    />
                  </div>
                </div>
              </div>
            </details>
          </div>

          <div className="split-grid">
            <div className="tile">
              <div className="section-head">
                <h3 className="section-title">
                  {xaiMode === "shap-local"
                    ? "SHAP Local waterfall contributions"
                    : "LIME Local rule weights"}
                </h3>
                <span className="kpi-label">Churn probability: {pct}%</span>
              </div>
              <LocalXaiSvg
                factors={localRes.shapFactors}
                mode={xaiMode === "lime-local" ? "lime-local" : "shap-local"}
              />
            </div>

            <div className="tile">
              <div className="section-head">
                <h3 className="section-title">Why the AI made this call</h3>
              </div>
              <div className="field-stack">
                <div className="insight-strip">
                  <strong>
                    {isChurn
                      ? `High retention priority — flagged as Churn (${pct}% probability)`
                      : `Healthy account — predicted Not Churn (${
                          100 - pct
                        }% confidence)`}
                  </strong>
                  <p>
                    The two strongest forces on this account are{" "}
                    {driverDesc(top1)} and {driverDesc(top2)}. {actionText}
                  </p>
                </div>
                <div className="insight-strip">
                  <strong>SHAP vs. LIME alignment</strong>
                  <p>
                    {activePersonaObj
                      ? activePersonaObj.paperNote
                      : "SHAP distributes credit consistently across all feature combinations (lower variance), while LIME highlights exact local threshold rules around this profile."}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
