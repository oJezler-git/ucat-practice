import { SCORE_BANDS, gapToNextBenchmark, getScoreBand } from "../../lib/ucatScoring";
import type { SectionResult } from "../../lib/ucatScoring";
import { ScaleTrack } from "./ScaleTrack";

interface SectionScoreCardProps {
  result: SectionResult;
  label: string;
}

export function SectionScoreCard({ result, label }: SectionScoreCardProps) {
  const lowBand = getScoreBand(result.scaledLow);
  const highBand = getScoreBand(result.scaledHigh);
  const lowIdx = SCORE_BANDS.indexOf(lowBand);
  const highIdx = SCORE_BANDS.indexOf(highBand);
  const bandHeadline =
    result.scoreKind === "band"
      ? result.scoreRangeDisplay
      : lowBand.label === highBand.label
        ? lowBand.label
        : highIdx - lowIdx > 1
          ? "Wide range"
          : `${lowBand.label}-${highBand.label}`;

  const gap = result.scoreKind === "scaled" ? gapToNextBenchmark(result.scaled) : null;

  return (
    <div className="sv-card">
      <div className="sv-card-label">
        {label}
        {result.isEstimate && (
          <span
            className="sv-extrapolated-badge"
            title="UCAT does not publish raw-to-scaled conversion tables, so this is a practice estimate."
          >
            estimate
          </span>
        )}
      </div>

      <div className="sv-headline-row">
        <span className="sv-band-headline">{bandHeadline}</span>
        <span className="sv-score-range">{result.scoreRangeDisplay}</span>
      </div>

      {result.scoreKind === "scaled" && (
        <ScaleTrack scaledLow={result.scaledLow} scaledHigh={result.scaledHigh} />
      )}

      <div className="sv-meta-row">
        <span className="sv-raw-line">{result.rawDisplay}</span>
        {gap && (
          <span className="sv-gap-line">
            +{gap.gap.toFixed(0)} to <em>{gap.benchmark.label}</em>
          </span>
        )}
      </div>

      {result.isLowSample && (
        <div className="sv-low-sample">
          Low sample ({result.total} q) - wide uncertainty
        </div>
      )}
    </div>
  );
}
