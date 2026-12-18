import React from 'react';

interface PeakMeterProps {
  label: string;
  db: number; // -60 .. +6
  clipped?: boolean;
  onClearClip?: () => void;
}

const SEGMENTS = 24;

export const PeakMeter: React.FC<PeakMeterProps> = ({ label, db, clipped = false, onClearClip }) => {
  const clamped = Math.max(-60, Math.min(6, db));
  const normalized = (clamped + 60) / 60;
  const activeCount = Math.round(normalized * SEGMENTS);

  return (
    <div className="flex items-center gap-2.5">
      <span className="w-10 shrink-0 font-mono text-[10px] font-semibold tracking-wider text-[#9AA3B2]">
        {label}
      </span>

      <div
        className="flex flex-1 items-center gap-[3px] rounded border border-[#1E2025] bg-[#060708] px-1.5 py-1 shadow-inner"
        role="meter"
        aria-label={label}
        aria-valuemin={-60}
        aria-valuemax={6}
        aria-valuenow={Math.round(clamped)}
      >
        {Array.from({ length: SEGMENTS }).map((_, i) => {
          const isLit = i < activeCount;
          const litStyle =
            i >= 21
              ? 'bg-red-500 shadow-[0_0_6px_rgba(239,68,68,0.85)]'
              : i >= 17
              ? 'bg-amber-400 shadow-[0_0_6px_rgba(251,191,36,0.75)]'
              : 'bg-emerald-400 shadow-[0_0_5px_rgba(52,211,153,0.65)]';
          const dimStyle =
            i >= 21
              ? 'bg-[#261215]'
              : i >= 17
              ? 'bg-[#251E10]'
              : 'bg-[#0E2018]';
          return (
            <span
              key={i}
              className={`h-2 flex-1 rounded-[1px] transition-colors duration-75 ${
                isLit ? litStyle : dimStyle
              }`}
            />
          );
        })}
      </div>

      {onClearClip ? (
        <button
          type="button"
          onClick={onClearClip}
          title={clipped ? 'แตะเพื่อล้างสัญญาณ CLIP' : 'ระดับสัญญาณปกติ'}
          className={`w-14 shrink-0 rounded border px-1.5 py-0.5 text-center font-mono text-[10px] font-semibold tabular-nums transition-colors whitespace-nowrap ${
            clipped
              ? 'border-red-400 bg-red-600 text-white shadow-[0_0_10px_rgba(239,68,68,0.75)]'
              : 'border-[#25282E] bg-[#08090B] text-[#B8BEC7] hover:border-[#3A3E47]'
          }`}
        >
          {clipped ? 'CLIP' : `${clamped <= -59 ? '-∞' : clamped.toFixed(0)} dB`}
        </button>
      ) : (
        <span className="w-14 shrink-0 rounded border border-[#25282E] bg-[#08090B] px-1.5 py-0.5 text-center font-mono text-[10px] font-semibold tabular-nums text-[#B8BEC7]">
          {clamped <= -59 ? '-∞' : clamped.toFixed(0)} dB
        </span>
      )}
    </div>
  );
};
