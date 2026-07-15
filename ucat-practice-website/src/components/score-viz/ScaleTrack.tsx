import { useState } from "react";
import { BENCHMARKS, SCORE_BANDS } from "../../lib/ucatScoring";

interface ScaleTrackProps {
  scaledLow: number;
  scaledHigh: number;
}

function toX(scaled: number): number {
  return ((Math.max(300, Math.min(900, scaled)) - 300) / 600) * 100;
}

const LABELED: Set<string> = new Set([
  "VR 2025 mean",
  "QR 2025 mean",
  "800 marker",
]);

const LABEL_ROW: Record<string, "above" | "below"> = {
  "VR 2025 mean": "below",
  "QR 2025 mean": "above",
  "800 marker": "below",
};

const SHORT_LABEL: Record<string, string> = {
  "VR 2025 mean": "VR mean",
  "DM 2025 mean": "DM mean",
  "QR 2025 mean": "QR mean",
  "700 marker": "700",
  "800 marker": "800",
};

interface TooltipInfo {
  title: string;
  body: string;
  badge?: { label: string; type: "official" | "inferred" };
}

const BENCHMARK_TOOLTIPS: Record<string, TooltipInfo> = {
  "VR 2025 mean": {
    title: "VR 2025 mean - 602",
    body: "Official final mean scaled score for Verbal Reasoning in the 2025 UCAT cycle.",
    badge: { label: "UCAT official", type: "official" },
  },
  "DM 2025 mean": {
    title: "DM 2025 mean - 628",
    body: "Official final mean scaled score for Decision Making in the 2025 UCAT cycle.",
    badge: { label: "UCAT official", type: "official" },
  },
  "QR 2025 mean": {
    title: "QR 2025 mean - 661",
    body: "Official final mean scaled score for Quantitative Reasoning in the 2025 UCAT cycle.",
    badge: { label: "UCAT official", type: "official" },
  },
  "700 marker": {
    title: "700 marker",
    body: "A useful practice marker, not an official threshold. Universities use UCAT scores differently.",
    badge: { label: "Practice marker", type: "inferred" },
  },
  "800 marker": {
    title: "800 marker",
    body: "A very high practice marker, not an official threshold or guaranteed interview score.",
    badge: { label: "Practice marker", type: "inferred" },
  },
};

const VB_W = 100;
const VB_H = 28;
const TRACK_Y = 7;
const TRACK_H = 10;
const BAR_Y = TRACK_Y + 1;
const BAR_H = TRACK_H - 2;
const TICK_TOP = 4;
const TICK_BOTTOM = 20;
const LABEL_ABOVE_Y = 3.0;
const LABEL_BELOW_Y = 23.5;
const SCALE_Y = 27.2;

interface TooltipState {
  xPct: number;
  info: TooltipInfo;
}

export function ScaleTrack({ scaledLow, scaledHigh }: ScaleTrackProps) {
  const [tooltip, setTooltip] = useState<TooltipState | null>(null);
  const [activeLabel, setActiveLabel] = useState<string | null>(null);

  const xLow = toX(scaledLow);
  const xHigh = toX(scaledHigh);
  const xMid = (xLow + xHigh) / 2;

  const midBandColor =
    SCORE_BANDS.find((band) => {
      const mid = (scaledLow + scaledHigh) / 2;
      return mid >= band.min && (band.max === 900 ? mid <= band.max : mid < band.max);
    })?.color ?? "green";

  function show(xPct: number, info: TooltipInfo, label: string) {
    setTooltip({ xPct, info });
    setActiveLabel(label);
  }

  function hide() {
    setTooltip(null);
    setActiveLabel(null);
  }

  const tooltipLeft = tooltip
    ? `clamp(5%, ${tooltip.xPct}%, calc(100% - 5%))`
    : "50%";

  return (
    <div className="sv-track-wrapper" onMouseLeave={hide}>
      <svg
        viewBox={`0 0 ${VB_W} ${VB_H}`}
        className="sv-chart sv-scale-track"
        aria-hidden="true"
      >
        {SCORE_BANDS.map((band) => (
          <rect
            key={band.label}
            x={toX(band.min)}
            y={TRACK_Y}
            width={toX(band.max) - toX(band.min)}
            height={TRACK_H}
            fill={`var(--sv-band-${band.color})`}
            opacity={0.3}
          />
        ))}

        <rect
          x={0}
          y={TRACK_Y}
          width={100}
          height={TRACK_H}
          rx={2}
          fill="none"
          stroke="var(--border-subtle)"
          strokeWidth={0.35}
          opacity={0.9}
        />

        <rect
          x={Math.min(xLow, xHigh)}
          y={BAR_Y}
          width={Math.max(1.5, Math.abs(xHigh - xLow))}
          height={BAR_H}
          rx={1.5}
          fill={`var(--sv-band-${midBandColor})`}
          stroke={`var(--sv-band-${midBandColor})`}
          strokeWidth={0.25}
          opacity={activeLabel === "__ci" ? 1.0 : 0.9}
          style={{ cursor: "help" }}
          onMouseEnter={() =>
            show(
              xMid,
              {
                title: `Your range - ${scaledLow.toFixed(0)}-${scaledHigh.toFixed(0)}`,
                body: "80% Wilson confidence interval on your practice accuracy. UCAT raw-to-scaled mappings are not published, so this stays approximate.",
              },
              "__ci",
            )
          }
        />

        {BENCHMARKS.map((benchmark) => {
          const x = toX(benchmark.value);
          const tip = BENCHMARK_TOOLTIPS[benchmark.label];
          const active = activeLabel === benchmark.label;
          const labeled = LABELED.has(benchmark.label);
          const row = LABEL_ROW[benchmark.label] ?? "above";

          return (
            <g key={benchmark.label}>
              <line
                x1={x}
                y1={TICK_TOP}
                x2={x}
                y2={TICK_BOTTOM}
                stroke={active ? "var(--text-secondary)" : "var(--text-muted)"}
                strokeWidth={active ? 0.9 : benchmark.isHighConfidence ? 0.6 : 0.4}
                strokeDasharray={benchmark.isHighConfidence ? undefined : "1.2 0.9"}
                opacity={active ? 1.0 : benchmark.isHighConfidence ? 0.75 : 0.4}
              />
              {tip && (
                <line
                  x1={x}
                  y1={TICK_TOP}
                  x2={x}
                  y2={TICK_BOTTOM}
                  strokeWidth={5}
                  stroke="transparent"
                  style={{ cursor: "help" }}
                  onMouseEnter={() => show(x, tip, benchmark.label)}
                />
              )}
              {labeled && (
                <text
                  x={x}
                  y={row === "above" ? LABEL_ABOVE_Y : LABEL_BELOW_Y}
                  textAnchor="middle"
                  fontSize={3.0}
                  fill="var(--text-muted)"
                  opacity={active ? 1.0 : 0.85}
                  style={{ pointerEvents: "none" }}
                >
                  {SHORT_LABEL[benchmark.label]}
                </text>
              )}
            </g>
          );
        })}

        {[300, 500, 700, 900].map((value) => (
          <text
            key={value}
            x={toX(value)}
            y={SCALE_Y}
            textAnchor="middle"
            fontSize={2.5}
            fill="var(--text-muted)"
            opacity={0.65}
            style={{ pointerEvents: "none" }}
          >
            {value}
          </text>
        ))}
      </svg>

      {tooltip && (
        <div className="sv-tooltip" style={{ left: tooltipLeft }}>
          <div className="sv-tooltip-title">{tooltip.info.title}</div>
          <div className="sv-tooltip-body">{tooltip.info.body}</div>
          {tooltip.info.badge && (
            <div className={`sv-tooltip-badge sv-tooltip-badge--${tooltip.info.badge.type}`}>
              {tooltip.info.badge.type === "official" ? "yes" : "~"} {tooltip.info.badge.label}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
