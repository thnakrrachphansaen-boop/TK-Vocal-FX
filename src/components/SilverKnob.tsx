import React, { useCallback, useRef } from 'react';

interface SilverKnobProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  defaultValue?: number;
  leftTag?: string;
  rightTag?: string;
  numericScale?: boolean; // Renders 0..11 scale marks like VX5 VOLUME knob
  encoderMode?: boolean;  // For PRESET/EDIT dial with curved double-arrow ticks
  subNote?: string;
  onChange: (value: number) => void;
  onClick?: () => void;
  onLongPress?: () => void;
}

const MIN_ANGLE = -135;
const MAX_ANGLE = 135;

export const SilverKnob: React.FC<SilverKnobProps> = ({
  label,
  value,
  min,
  max,
  step = 0.1,
  defaultValue,
  leftTag,
  rightTag,
  numericScale = false,
  encoderMode = false,
  subNote,
  onChange,
  onClick,
  onLongPress,
}) => {
  const dragRef = useRef<{
    startX: number;
    startY: number;
    startValue: number;
    moved: boolean;
  } | null>(null);
  const longPressTimer = useRef<number | null>(null);
  const longPressedRef = useRef(false);

  const clamped = Math.max(min, Math.min(max, value));
  const norm = max === min ? 0 : (clamped - min) / (max - min);
  const angle = MIN_ANGLE + norm * (MAX_ANGLE - MIN_ANGLE);

  const snap = useCallback(
    (raw: number) => {
      const c = Math.max(min, Math.min(max, raw));
      return Number((Math.round(c / step) * step).toFixed(4));
    },
    [min, max, step]
  );

  const clearTimer = () => {
    if (longPressTimer.current !== null) {
      window.clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      startValue: clamped,
      moved: false,
    };
    longPressedRef.current = false;
    if (onLongPress) {
      clearTimer();
      longPressTimer.current = window.setTimeout(() => {
        longPressedRef.current = true;
        onLongPress();
      }, 520);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current) return;
    const dy = dragRef.current.startY - e.clientY;
    const dx = e.clientX - dragRef.current.startX;
    if (Math.abs(dy) > 5 || Math.abs(dx) > 5) {
      dragRef.current.moved = true;
      clearTimer();
    }
    if (!dragRef.current.moved) return;

    const delta = Math.abs(dy) >= Math.abs(dx) ? dy : dx;
    const sensitivity = encoderMode ? 120 : 150;
    onChange(snap(dragRef.current.startValue + (delta / sensitivity) * (max - min)));
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    clearTimer();
    if (!dragRef.current) return;
    const wasTap = !dragRef.current.moved && !longPressedRef.current;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    dragRef.current = null;
    if (wasTap && onClick) {
      onClick();
    }
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    const dir = e.deltaY < 0 ? 1 : -1;
    const jump = encoderMode ? step : Math.max(step, (max - min) / 30);
    onChange(snap(clamped + dir * jump));
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const jump = encoderMode ? step : Math.max(step, (max - min) / 20);
    if (e.key === 'ArrowUp' || e.key === 'ArrowRight') {
      e.preventDefault();
      onChange(snap(clamped + jump));
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') {
      e.preventDefault();
      onChange(snap(clamped - jump));
    } else if ((e.key === 'Enter' || e.key === ' ') && onClick) {
      e.preventDefault();
      onClick();
    }
  };

  const handleDoubleClick = () => {
    if (typeof defaultValue === 'number') onChange(defaultValue);
  };

  const size = 92;
  const cx = size / 2;
  const cy = size / 2;
  const polar = (deg: number, r: number) => {
    const rad = ((deg - 90) * Math.PI) / 180;
    return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
  };

  return (
    <div className="flex flex-col items-center select-none">
      {/* Label */}
      <div className="mb-1 text-[10px] font-bold tracking-[0.14em] text-[#ECEEF1] whitespace-nowrap">
        {label}
      </div>

      {/* Rotary Control */}
      <div
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={clamped}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onWheel={handleWheel}
        onKeyDown={handleKeyDown}
        onDoubleClick={handleDoubleClick}
        className="relative flex h-[92px] w-[92px] items-center justify-center rounded-full cursor-grab active:cursor-grabbing touch-none focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
      >
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          className="pointer-events-none absolute inset-0"
        >
          {/* Classic 0..11 white numbers around VOLUME dial */}
          {numericScale &&
            Array.from({ length: 12 }).map((_, i) => {
              const deg = MIN_ANGLE + (i / 11) * (MAX_ANGLE - MIN_ANGLE);
              const pos = polar(deg, 39.5);
              return (
                <text
                  key={i}
                  x={pos.x}
                  y={pos.y}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill={Math.round(clamped) === i ? '#FFFFFF' : '#AEB4BE'}
                  fontSize="7.5"
                  fontFamily="JetBrains Mono, monospace"
                  fontWeight={Math.round(clamped) === i ? '700' : '500'}
                >
                  {i}
                </text>
              );
            })}

          {/* Curved double arrow ticks around PRESET/EDIT encoder */}
          {encoderMode && (
            <>
              <path
                d={`M ${polar(-110, 38).x} ${polar(-110, 38).y} A 38 38 0 0 1 ${polar(-52, 38).x} ${polar(-52, 38).y}`}
                fill="none"
                stroke="#B8BEC7"
                strokeWidth="1.2"
                strokeLinecap="round"
              />
              <path
                d={`M ${polar(52, 38).x} ${polar(52, 38).y} A 38 38 0 0 1 ${polar(110, 38).x} ${polar(110, 38).y}`}
                fill="none"
                stroke="#B8BEC7"
                strokeWidth="1.2"
                strokeLinecap="round"
              />
            </>
          )}

          {/* Clean arc tick ring with subtle radial notches for SPEED / HUMANIZE / DRIVE / CHORUS */}
          {!numericScale && !encoderMode && (
            <>
              <path
                d={`M ${polar(MIN_ANGLE, 36.5).x} ${polar(MIN_ANGLE, 36.5).y} A 36.5 36.5 0 1 1 ${polar(MAX_ANGLE, 36.5).x} ${polar(MAX_ANGLE, 36.5).y}`}
                fill="none"
                stroke="#C8CFD9"
                strokeWidth="1.2"
                strokeLinecap="round"
                opacity="0.5"
              />
              {Array.from({ length: 11 }).map((_, i) => {
                const deg = MIN_ANGLE + (i / 10) * (MAX_ANGLE - MIN_ANGLE);
                const p1 = polar(deg, 34.5);
                const p2 = polar(deg, i % 5 === 0 ? 41 : 38.5);
                const lit = norm >= i / 10 - 0.02;
                return (
                  <line
                    key={i}
                    x1={p1.x}
                    y1={p1.y}
                    x2={p2.x}
                    y2={p2.y}
                    stroke={lit ? '#F5F7FA' : '#7E8694'}
                    strokeWidth={i % 5 === 0 ? '1.6' : '1.0'}
                    strokeLinecap="round"
                    opacity={lit ? '0.92' : '0.45'}
                  />
                );
              })}
            </>
          )}
        </svg>

        {/* Subtle recessed machined well ring on anodized panel */}
        <div className="vx-knob-well flex h-[66px] w-[66px] items-center justify-center rounded-full">
          {/* Knurled dark anodized skirt */}
          <div className="vx-knob-skirt flex h-[60px] w-[60px] items-center justify-center rounded-full border border-[#3d424c]">
            {/* Spun Brushed Silver Aluminum Top Cap */}
            <div
              className="vx-silver-cap relative flex h-[48px] w-[48px] items-start justify-center rounded-full border border-white/60 transition-transform duration-75"
              style={{ transform: `rotate(${angle}deg)` }}
            >
              {/* Crisp center chamfer highlight dot */}
              <span className="pointer-events-none absolute inset-[5px] rounded-full border border-white/30" />
              {/* Sharp engraved black pointer groove */}
              <span className="relative z-10 mt-[3.5px] h-[14px] w-[3px] rounded-full bg-[#121417] shadow-[0_0_0_0.5px_rgba(255,255,255,0.55),inset_0_1px_1px_rgba(0,0,0,0.9)]" />
            </div>
          </div>
        </div>
      </div>

      {/* Bottom scale tags (SLOW / FAST, OFF / MAX) */}
      {(leftTag || rightTag) && (
        <div className="-mt-1.5 flex w-[84px] items-center justify-between font-mono text-[8px] font-medium tracking-wider text-[#B8BEC7]">
          <span>{leftTag ?? ''}</span>
          <span>{rightTag ?? ''}</span>
        </div>
      )}

      {subNote && (
        <div className="-mt-1 max-w-[100px] text-center text-[7.5px] font-medium leading-[1.15] tracking-wider text-[#9AA0AA]">
          {subNote}
        </div>
      )}
    </div>
  );
};
