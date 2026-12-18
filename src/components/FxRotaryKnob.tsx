import React, { useCallback, useRef, useState } from 'react';

export type KnobAccent = 'emerald' | 'sky' | 'amber' | 'violet' | 'rose';

interface FxRotaryKnobProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  displayValue: string;
  defaultValue?: number;
  accent?: KnobAccent;
  size?: 'md' | 'lg';
  dimmed?: boolean;
  onChange: (value: number) => void;
}

const MIN_ANGLE = -135;
const MAX_ANGLE = 135;
const SWEEP_DEG = MAX_ANGLE - MIN_ANGLE;

const ACCENT_HEX: Record<KnobAccent, { stroke: string; glow: string; text: string }> = {
  emerald: { stroke: '#34d399', glow: 'rgba(52,211,153,0.85)', text: 'text-emerald-300' },
  sky: { stroke: '#38bdf8', glow: 'rgba(56,189,248,0.85)', text: 'text-sky-300' },
  amber: { stroke: '#fbbf24', glow: 'rgba(251,191,36,0.9)', text: 'text-amber-300' },
  violet: { stroke: '#a78bfa', glow: 'rgba(167,139,250,0.85)', text: 'text-violet-300' },
  rose: { stroke: '#fb7185', glow: 'rgba(251,113,133,0.85)', text: 'text-rose-300' },
};

function describeArc(cx: number, cy: number, r: number, startDeg: number, endDeg: number): string {
  const clampedEnd = Math.max(startDeg + 0.5, endDeg);
  const startRad = ((startDeg - 90) * Math.PI) / 180;
  const endRad = ((clampedEnd - 90) * Math.PI) / 180;
  const x1 = cx + r * Math.cos(startRad);
  const y1 = cy + r * Math.sin(startRad);
  const x2 = cx + r * Math.cos(endRad);
  const y2 = cy + r * Math.sin(endRad);
  const largeArc = clampedEnd - startDeg > 180 ? 1 : 0;
  return `M ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r} ${r} 0 ${largeArc} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`;
}

export const FxRotaryKnob: React.FC<FxRotaryKnobProps> = ({
  label,
  value,
  min,
  max,
  step,
  displayValue,
  defaultValue,
  accent = 'amber',
  size = 'md',
  dimmed = false,
  onChange,
}) => {
  const [dragging, setDragging] = useState(false);
  const dragRef = useRef<{
    startX: number;
    startY: number;
    startValue: number;
  } | null>(null);

  const clamped = Math.max(min, Math.min(max, value));
  const norm = max === min ? 0 : (clamped - min) / (max - min);
  const angle = MIN_ANGLE + norm * SWEEP_DEG;
  const colors = ACCENT_HEX[accent];

  const snap = useCallback(
    (raw: number) => {
      const c = Math.max(min, Math.min(max, raw));
      return Number((Math.round(c / step) * step).toFixed(4));
    },
    [min, max, step]
  );

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      startValue: clamped,
    };
    setDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current) return;
    e.preventDefault();
    const dy = dragRef.current.startY - e.clientY;
    const dx = e.clientX - dragRef.current.startX;
    // Combine vertical + horizontal smoothly: up/right increases, down/left decreases
    const delta = dy + dx * 0.65;
    const sensitivity = 135;
    onChange(snap(dragRef.current.startValue + (delta / sensitivity) * (max - min)));
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current) return;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    dragRef.current = null;
    setDragging(false);
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    const dir = e.deltaY < 0 ? 1 : -1;
    const jump = Math.max(step, (max - min) / 36);
    onChange(snap(clamped + dir * jump));
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const jump = Math.max(step, (max - min) / 24);
    if (e.key === 'ArrowUp' || e.key === 'ArrowRight') {
      e.preventDefault();
      onChange(snap(clamped + jump));
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') {
      e.preventDefault();
      onChange(snap(clamped - jump));
    }
  };

  const handleDoubleClick = () => {
    if (typeof defaultValue === 'number') {
      onChange(snap(defaultValue));
    }
  };

  const svgSize = size === 'lg' ? 88 : 78;
  const cx = svgSize / 2;
  const cy = svgSize / 2;
  const arcR = size === 'lg' ? 36.5 : 32.5;
  const tickInner = size === 'lg' ? 31.5 : 27.5;
  const tickOuter = size === 'lg' ? 34.5 : 30.2;
  const capOuterClass = size === 'lg' ? 'h-[56px] w-[56px]' : 'h-[48px] w-[48px]';
  const faceClass = size === 'lg' ? 'h-[44px] w-[44px]' : 'h-[38px] w-[38px]';
  const ticks = 15;

  const trackPath = describeArc(cx, cy, arcR, MIN_ANGLE, MAX_ANGLE);
  const activePath = norm > 0.005 ? describeArc(cx, cy, arcR, MIN_ANGLE, angle) : '';

  return (
    <div
      className={`flex flex-col items-center select-none transition-opacity ${
        dimmed ? 'opacity-50' : 'opacity-100'
      }`}
    >
      {/* Top label */}
      <span className="mb-1 max-w-[104px] truncate text-center text-[10px] font-semibold tracking-wider text-[#cfd5de]">
        {label}
      </span>

      {/* Interactive Rotary Dial */}
      <div
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={clamped}
        aria-valuetext={displayValue}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onWheel={handleWheel}
        onKeyDown={handleKeyDown}
        onDoubleClick={handleDoubleClick}
        style={{ width: svgSize, height: svgSize }}
        className={`relative flex items-center justify-center rounded-full touch-none cursor-grab active:cursor-grabbing focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
          dragging ? 'scale-[1.03]' : ''
        } transition-transform duration-75`}
      >
        {/* Radial tick scale & LED progress arc */}
        <svg
          width={svgSize}
          height={svgSize}
          viewBox={`0 0 ${svgSize} ${svgSize}`}
          className="pointer-events-none absolute inset-0"
        >
          {/* Base inactive arc */}
          <path
            d={trackPath}
            fill="none"
            stroke="#262a33"
            strokeWidth={size === 'lg' ? 3 : 2.6}
            strokeLinecap="round"
          />

          {/* Glowing active value arc */}
          {activePath && (
            <path
              d={activePath}
              fill="none"
              stroke={colors.stroke}
              strokeWidth={size === 'lg' ? 3 : 2.6}
              strokeLinecap="round"
              style={{
                filter: dimmed ? 'none' : `drop-shadow(0 0 4px ${colors.glow})`,
              }}
            />
          )}

          {/* Crisp radial scale ticks */}
          {Array.from({ length: ticks }).map((_, i) => {
            const tNorm = i / (ticks - 1);
            const deg = MIN_ANGLE + tNorm * SWEEP_DEG;
            const rad = ((deg - 90) * Math.PI) / 180;
            const x1 = cx + tickInner * Math.cos(rad);
            const y1 = cy + tickInner * Math.sin(rad);
            const x2 = cx + tickOuter * Math.cos(rad);
            const y2 = cy + tickOuter * Math.sin(rad);
            const lit = tNorm <= norm + 0.01;
            return (
              <line
                key={i}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={lit ? colors.stroke : '#3b404c'}
                strokeWidth={i % 7 === 0 ? 1.5 : 1}
                strokeLinecap="round"
                opacity={lit ? 0.95 : 0.7}
              />
            );
          })}
        </svg>

        {/* Recessed dark well + Metallic outer skirt + Matte inner cap */}
        <div className="vx-fx-knob-well flex items-center justify-center rounded-full p-[3px]">
          <div
            className={`vx-fx-knob-cap flex ${capOuterClass} items-center justify-center rounded-full border border-[#4a505c]/60`}
          >
            <div
              className={`vx-fx-knob-face relative flex ${faceClass} items-start justify-center rounded-full border border-white/10`}
              style={{ transform: `rotate(${angle}deg)` }}
            >
              {/* Luminous engraved indicator notch */}
              <span
                className="mt-[4px] h-[12px] w-[2.8px] rounded-full"
                style={{
                  backgroundColor: colors.stroke,
                  boxShadow: dimmed ? 'none' : `0 0 6px ${colors.glow}`,
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Numeric Readout Badge */}
      <span
        className={`mt-1 min-w-[64px] rounded-[5px] border px-2 py-0.5 text-center font-mono text-[10.5px] font-bold tabular-nums transition-colors ${
          dragging
            ? `border-white/30 bg-[#1d2028] ${colors.text}`
            : 'border-[#252831] bg-[#0b0c0f] text-[#f0f2f5]'
        }`}
      >
        {displayValue}
      </span>
    </div>
  );
};
