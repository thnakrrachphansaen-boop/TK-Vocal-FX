import React, { useEffect, useRef } from 'react';
import { Mic, MicOff, Usb, Volume2, SlidersHorizontal, Guitar, AudioWaveform, Settings, Power } from 'lucide-react';
import type {
  AppMode,
  GuitarChannel,
  MeterSnapshot,
  PresetDefinition,
  VocalFxParams,
} from '../types/vocalFx';
import type { ChassisThemeId } from '../types/theme';
import { RGB_PRESETS, type RgbConfig } from '../types/rgb';
import { SilverKnob } from './SilverKnob';

export type ActiveSheet = 'none' | 'preset' | 'key' | 'edit' | 'usb' | 'settings' | 'guide';

const GUITAR_STRINGS = [
  { label: 'E', freq: 82.41 },
  { label: 'A', freq: 110.0 },
  { label: 'D', freq: 146.83 },
  { label: 'G', freq: 196.0 },
  { label: 'B', freq: 246.94 },
  { label: 'e', freq: 329.63 },
];

interface Vx5PedalViewProps {
  mode: AppMode;
  appEnabled: boolean;
  chassisTheme: ChassisThemeId;
  rgbConfig: RgbConfig;
  guitarChannel: GuitarChannel;
  guitarSlotLabel?: string;
  tunerActive: boolean;
  preset: PresetDefinition;
  presetCount: number;
  presetIndex: number;
  params: VocalFxParams;
  meters: MeterSnapshot;
  micActive: boolean;
  isModified: boolean;
  abActive: 'A' | 'B';
  hasAbCompare: boolean;
  oledToast: string | null;
  onChangeMode: (mode: AppMode) => void;
  onToggleTuner: () => void;
  onPlayRefNote: (freqHz: number) => void;
  onUpdateParam: <K extends keyof VocalFxParams>(key: K, value: VocalFxParams[K]) => void;
  onSelectPresetIndex: (index: number) => void;
  onStepPreset: (delta: number) => void;
  onToggleTalk: () => void;
  onToggleAb: () => void;
  onSavePreset: () => void;
  onOpenSheet: (sheet: ActiveSheet) => void;
  onToggleMic: () => void;
  onTriggerTest: () => void;
  onClearClip: () => void;
  onToggleRgb: () => void;
  onCycleRgbPreset: () => void;
  onOpenRgbSettings: () => void;
  onTogglePower: () => void;
}

export const Vx5PedalView: React.FC<Vx5PedalViewProps> = ({
  mode,
  appEnabled,
  chassisTheme,
  rgbConfig,
  guitarChannel,
  guitarSlotLabel,
  tunerActive,
  preset,
  presetCount,
  presetIndex,
  params,
  meters,
  micActive,
  isModified,
  abActive,
  hasAbCompare,
  oledToast,
  onChangeMode,
  onToggleTuner,
  onPlayRefNote,
  onUpdateParam,
  onSelectPresetIndex,
  onStepPreset,
  onToggleTalk,
  onToggleAb,
  onSavePreset,
  onOpenSheet,
  onToggleMic,
  onTriggerTest,
  onClearClip,
  onToggleRgb,
  onCycleRgbPreset,
  onOpenRgbSettings,
  onTogglePower,
}) => {
  const swipeStartX = useRef<number | null>(null);
  const leftFsTimer = useRef<number | null>(null);
  const rightFsTimer = useRef<number | null>(null);
  const leftFsLong = useRef(false);
  const rightFsLong = useRef(false);
  const rgbBtnTimer = useRef<number | null>(null);
  const rgbBtnLong = useRef(false);
  const rgbFrameRef = useRef<HTMLDivElement | null>(null);

  const isGuitar = mode === 'guitar';

  const outPeakDb = Math.max(meters.outputLeftDb, meters.outputRightDb);
  const audioLevelDb = Math.max(meters.inputPeakDb, outPeakDb);
  const audioNorm = Math.max(0, Math.min(1, (audioLevelDb + 48) / 44));
  const rgbActive = appEnabled && rgbConfig.enabled && rgbConfig.preset !== 'off';
  const rgbPeakFlash = rgbActive && rgbConfig.audioReactive && (meters.clipped || outPeakDb >= -0.8);
  const activeRgbMeta = RGB_PRESETS.find((p) => p.id === rgbConfig.preset) ?? RGB_PRESETS[0];

  // Update GPU CSS variables directly on DOM node for zero-jank smooth edge glow
  useEffect(() => {
    const el = rgbFrameRef.current;
    if (!el) return;
    el.style.setProperty('--vx-rgb-color', rgbConfig.color);
    el.style.setProperty('--vx-rgb-thick', `${rgbConfig.thickness}px`);
    el.style.setProperty('--vx-rgb-blur', `${rgbConfig.glow}px`);
    el.style.setProperty('--vx-rgb-opacity', String(rgbConfig.brightness / 100));
    const speedFactor = Math.max(1, Math.min(10, rgbConfig.speed));
    const breathDur = (6.8 - speedFactor * 0.54).toFixed(2);
    const spinDur = (11.5 - speedFactor * 0.88).toFixed(2);
    el.style.setProperty(
      '--vx-rgb-dur',
      `${rgbConfig.preset === 'breathing' ? breathDur : spinDur}s`
    );
    const reactive =
      rgbConfig.preset === 'pulse'
        ? 0.24 + audioNorm * 0.96
        : rgbConfig.audioReactive
        ? 0.72 + audioNorm * 0.45
        : 1;
    el.style.setProperty('--vx-rgb-reactive', reactive.toFixed(3));
  }, [rgbConfig, audioNorm]);

  const startRgbBtn = () => {
    rgbBtnLong.current = false;
    if (rgbBtnTimer.current) window.clearTimeout(rgbBtnTimer.current);
    rgbBtnTimer.current = window.setTimeout(() => {
      rgbBtnLong.current = true;
      onOpenRgbSettings();
    }, 520);
  };

  const endRgbBtn = () => {
    if (rgbBtnTimer.current) {
      window.clearTimeout(rgbBtnTimer.current);
      rgbBtnTimer.current = null;
    }
    if (!rgbBtnLong.current) {
      onToggleRgb();
    }
  };

  const cancelRgbBtn = () => {
    if (rgbBtnTimer.current) {
      window.clearTimeout(rgbBtnTimer.current);
      rgbBtnTimer.current = null;
    }
  };

  const rgbModeClass = !rgbActive
    ? ''
    : rgbPeakFlash
    ? 'vx-rgb-mode-peak'
    : rgbConfig.preset === 'mode'
    ? isGuitar
      ? 'vx-rgb-mode-mode-guitar'
      : 'vx-rgb-mode-mode-vocal'
    : `vx-rgb-mode-${rgbConfig.preset}`;
  const peakState: 'idle' | 'signal' | 'warn' | 'clip' = meters.clipped || outPeakDb >= -0.8
    ? 'clip'
    : outPeakDb >= -10
    ? 'warn'
    : outPeakDb >= -42
    ? 'signal'
    : 'idle';

  const peakLedClass =
    peakState === 'clip'
      ? 'bg-red-500 border-red-300 shadow-[0_0_12px_rgba(239,68,68,0.95)]'
      : peakState === 'warn'
      ? 'bg-amber-400 border-amber-200 shadow-[0_0_10px_rgba(251,191,36,0.8)]'
      : peakState === 'signal'
      ? 'bg-emerald-400 border-emerald-200 shadow-[0_0_9px_rgba(52,211,153,0.75)]'
      : 'bg-[#2a2d33] border-[#3d414a]';

  // OLED swipe left/right to change presets (disabled while tuning)
  const handleOledPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (tunerActive) return;
    swipeStartX.current = e.clientX;
  };

  const handleOledPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (tunerActive) {
      onToggleTuner();
      return;
    }
    if (swipeStartX.current === null) return;
    const dx = e.clientX - swipeStartX.current;
    swipeStartX.current = null;
    if (Math.abs(dx) >= 34) {
      onStepPreset(dx < 0 ? 1 : -1);
    }
  };

  // Left footswitch: In GUITAR mode = instant 1-tap A/B switch! In VOCAL mode = step down / hold A/B
  const startLeftFs = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (isGuitar) {
      e.preventDefault();
      onToggleAb();
      return;
    }
    e.currentTarget.setPointerCapture(e.pointerId);
    leftFsLong.current = false;
    if (leftFsTimer.current) window.clearTimeout(leftFsTimer.current);
    leftFsTimer.current = window.setTimeout(() => {
      leftFsLong.current = true;
      onToggleAb();
    }, 480);
  };

  const endLeftFs = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (isGuitar) return;
    if (leftFsTimer.current) {
      window.clearTimeout(leftFsTimer.current);
      leftFsTimer.current = null;
    }
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    if (!leftFsLong.current) {
      onStepPreset(-1);
    }
  };

  const cancelLeftFs = () => {
    if (leftFsTimer.current) {
      window.clearTimeout(leftFsTimer.current);
      leftFsTimer.current = null;
    }
  };

  const startRightFs = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    rightFsLong.current = false;
    if (rightFsTimer.current) window.clearTimeout(rightFsTimer.current);
    rightFsTimer.current = window.setTimeout(() => {
      rightFsLong.current = true;
      if (isGuitar) {
        onToggleTuner();
      } else {
        onToggleTalk();
      }
    }, 480);
  };

  const endRightFs = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (rightFsTimer.current) {
      window.clearTimeout(rightFsTimer.current);
      rightFsTimer.current = null;
    }
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    if (!rightFsLong.current) {
      if (tunerActive) {
        onToggleTuner();
      } else {
        onStepPreset(1);
      }
    }
  };

  const cancelRightFs = () => {
    if (rightFsTimer.current) {
      window.clearTimeout(rightFsTimer.current);
      rightFsTimer.current = null;
    }
  };

  const isTalk = params.talkMode && !isGuitar;
  const tuneLit = appEnabled && params.autoTuneEnabled && !isTalk && !tunerActive;
  const harmLit = appEnabled && params.harmonyEnabled && !isTalk && !tunerActive;
  const driveLit = appEnabled && params.driveEnabled && params.fxEnabled && !tunerActive;
  const chorusLit = appEnabled && params.chorusEnabled && params.fxEnabled && !tunerActive;
  const fxLit = appEnabled && params.fxEnabled && !isTalk && !tunerActive;

  const isChannelB = isGuitar && guitarChannel === 'B';
  const volPct = Math.round((params.volume / 10) * 100);
  const oledTopText =
    oledToast ?? (isTalk ? 'TALK MODE' : preset.name);

  // Chromatic Tuner LED index calculation (0..10, center is 5)
  const tuner = meters.tuner;
  const hasPitch = tuner.frequencyHz > 0 && tuner.note !== '--';
  const activeLedIdx = hasPitch
    ? Math.max(0, Math.min(10, Math.round(((tuner.cents + 50) / 100) * 10)))
    : -1;

  return (
    <main
      className={`vx-stage-backdrop vx-theme-${chassisTheme} flex min-h-[100dvh] w-full flex-col items-center justify-center px-2.5 py-3 select-none`}
    >
      {/* Die-cast rounded brushed anodized aluminum pedal enclosure + RGB Edge Glow */}
      <div
        ref={rgbFrameRef}
        className={`vx-rgb-frame relative w-full max-w-[420px] ${rgbModeClass}`}
      >
        {rgbActive && <div aria-hidden="true" className="vx-rgb-halo" />}
        {rgbActive && <div aria-hidden="true" className="vx-rgb-ring" />}

        <section
          aria-label={isGuitar ? 'TK Guitar FX Pedal' : 'TK Vocal FX Pedal'}
          className="vx-pedal-body relative z-[1] flex w-full flex-col justify-between rounded-[28px] border px-3.5 pt-3 pb-4 sm:px-5 sm:pt-3.5 sm:pb-4"
        >
        {/* Subtle inner machined chamfer bevel line */}
        <span
          aria-hidden="true"
          className="vx-pedal-bevel pointer-events-none absolute inset-[6px] rounded-[22px] border"
        />

        {/* 4 Recessed Machined Corner Hex Screws */}
        <span aria-hidden="true" className="vx-hex-screw pointer-events-none absolute top-[11px] left-[11px] flex h-[11px] w-[11px] items-center justify-center rounded-full" />
        <span aria-hidden="true" className="vx-hex-screw pointer-events-none absolute top-[11px] right-[11px] flex h-[11px] w-[11px] items-center justify-center rounded-full" />
        <span aria-hidden="true" className="vx-hex-screw pointer-events-none absolute bottom-[11px] left-[11px] flex h-[11px] w-[11px] items-center justify-center rounded-full" />
        <span aria-hidden="true" className="vx-hex-screw pointer-events-none absolute bottom-[11px] right-[11px] flex h-[11px] w-[11px] items-center justify-center rounded-full" />

        {/* Row 1: Settings Gear (left, clear of screw) & Rectangular PEAK LED (right, clear of screw) */}
        <div className="relative z-10 mb-2 flex items-center justify-between px-4 sm:px-5">
          <button
            type="button"
            onClick={() => onOpenSheet('settings')}
            aria-label="ตั้งค่าและเปลี่ยนธีมสีตัวเครื่อง"
            title="ตั้งค่า / ธีมสีตัวเครื่อง / ไฟ RGB"
            className="flex h-6 items-center gap-1 rounded-md border border-white/12 bg-black/45 px-2 font-mono text-[8.5px] font-semibold tracking-wider text-[#cfd5e0] transition-colors hover:border-white/35 hover:text-white focus:outline-none focus-visible:ring-1 focus-visible:ring-emerald-400"
          >
            <Settings className="h-3 w-3" />
            <span>SETUP</span>
          </button>

          <button
            type="button"
            onClick={onClearClip}
            title="แตะเพื่อล้างสัญญาณ PEAK"
            aria-label="PEAK LED indicator"
            className="flex items-center gap-1.5 rounded px-1 py-0.5 focus:outline-none focus-visible:ring-1 focus-visible:ring-emerald-400"
          >
            <span
              className={`vx-led-dot h-[7px] w-[16px] rounded-[2px] border transition-colors duration-75 ${peakLedClass}`}
            />
            <span className="font-mono text-[8.5px] font-bold tracking-[0.14em] text-[#e2e6ee]">
              PEAK
            </span>
          </button>
        </div>

        {/* Row 2: Unified Hardware Utility Dock (IN · USB · TEST · EDIT FX · RGB) */}
        <div className="relative z-10 mb-2.5 px-0.5 sm:px-1">
          <div className="flex w-full items-center justify-between gap-1 rounded-xl border border-white/10 bg-[#0b0c10]/85 p-1 shadow-[inset_0_1px_3px_rgba(0,0,0,0.7)]">
            <div className="flex min-w-0 items-center gap-[3px] sm:gap-1">
              <button
                type="button"
                onClick={onToggleMic}
                aria-label={micActive ? 'ปิดไมค์/อินพุต' : 'เปิดไมค์/อินพุต'}
                className={`flex h-7 shrink-0 items-center gap-0.5 rounded-lg border px-1.5 font-mono text-[8.5px] font-semibold tracking-tight whitespace-nowrap transition-colors sm:gap-1 sm:px-2 sm:text-[9.5px] sm:tracking-wide ${
                  micActive && appEnabled
                    ? 'border-emerald-400/70 bg-emerald-500/20 text-emerald-200 shadow-[0_0_10px_rgba(52,211,153,0.2)]'
                    : 'border-white/10 bg-[#14161c] text-[#b4bac6] hover:border-white/25 hover:text-white'
                }`}
              >
                {micActive ? <Mic className="h-2.5 w-2.5 sm:h-3 sm:w-3" /> : <MicOff className="h-2.5 w-2.5 sm:h-3 sm:w-3" />}
                <span>{micActive ? 'ON' : 'IN'}</span>
              </button>

              <button
                type="button"
                onClick={() => onOpenSheet('usb')}
                aria-label="ตั้งค่า USB Audio"
                className="flex h-7 shrink-0 items-center gap-0.5 rounded-lg border border-white/10 bg-[#14161c] px-1.5 font-mono text-[8.5px] font-semibold tracking-tight text-[#c2c8d4] whitespace-nowrap transition-colors hover:border-white/30 hover:text-white sm:gap-1 sm:px-2 sm:text-[9.5px] sm:tracking-wide"
              >
                <Usb className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
                <span>USB</span>
              </button>

              <button
                type="button"
                onClick={onTriggerTest}
                aria-label={isGuitar ? 'ทดสอบเสียงกีตาร์' : 'ทดสอบเสียงร้อง'}
                className="flex h-7 shrink-0 items-center gap-0.5 rounded-lg border border-white/10 bg-[#14161c] px-1.5 font-mono text-[8.5px] font-semibold tracking-tight text-[#c2c8d4] whitespace-nowrap transition-colors hover:border-white/30 hover:text-white sm:gap-1 sm:px-2 sm:text-[9.5px] sm:tracking-wide"
              >
                <Volume2 className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
                <span>TEST</span>
              </button>

              <button
                type="button"
                onClick={() => onOpenSheet('edit')}
                aria-label="เปิดหน้าปรับจูนเอฟเฟ็กต์ EDIT FX"
                title="เปิดหน้าปรับจูนเอฟเฟ็กต์ด้วยปุ่มหมุน"
                className="flex h-7 shrink-0 items-center gap-1 rounded-lg border border-amber-300/35 bg-[#1b1914] px-1.5 font-mono text-[8.5px] font-bold tracking-tight text-amber-200 whitespace-nowrap transition-colors hover:border-amber-300/70 hover:text-white sm:px-2.5 sm:text-[9.5px] sm:tracking-wide"
              >
                <SlidersHorizontal className="hidden h-3 w-3 sm:block" />
                <span>EDIT FX</span>
              </button>
            </div>

            <div className="flex shrink-0 items-center gap-[3px] border-l border-white/10 pl-1 sm:gap-1 sm:pl-1.5">
              {/* 1-Tap RGB Toggle (Hold for RGB Settings) */}
              <button
                type="button"
                onPointerDown={startRgbBtn}
                onPointerUp={endRgbBtn}
                onPointerCancel={cancelRgbBtn}
                aria-pressed={rgbActive}
                title="แตะเปิด/ปิดไฟ RGB · กดค้างตั้งค่าไฟ"
                className={`flex h-7 shrink-0 items-center gap-1 rounded-lg border px-1.5 font-mono text-[8.5px] font-bold tracking-tight whitespace-nowrap transition-colors touch-none sm:px-2 sm:text-[9.5px] sm:tracking-wide ${
                  rgbActive
                    ? 'border-white/25 bg-[#1c2029] text-white'
                    : 'border-white/10 bg-[#14161c] text-[#7c8290] hover:border-white/25 hover:text-[#cfd4dc]'
                }`}
              >
                <span
                  className={`vx-led-dot h-[6px] w-[6px] rounded-full transition-all sm:h-[7px] sm:w-[7px] ${
                    rgbActive
                      ? rgbConfig.preset === 'cycle'
                        ? 'bg-gradient-to-tr from-pink-400 via-emerald-300 to-sky-400 shadow-[0_0_7px_rgba(56,189,248,0.85)]'
                        : rgbConfig.preset === 'mode'
                        ? isGuitar
                          ? 'bg-[#fb923c] shadow-[0_0_7px_rgba(251,146,60,0.9)]'
                          : 'bg-[#a855f7] shadow-[0_0_7px_rgba(168,85,247,0.9)]'
                        : 'bg-emerald-400 shadow-[0_0_7px_rgba(52,211,153,0.9)]'
                      : 'bg-[#353944]'
                  }`}
                />
                <span>RGB</span>
              </button>

              {/* Quick RGB Preset Cycle */}
              <button
                type="button"
                onClick={onCycleRgbPreset}
                aria-label={`สลับพรีเซ็ตไฟ RGB (ปัจจุบัน: ${activeRgbMeta.label})`}
                title={`สลับพรีเซ็ตไฟ RGB (${activeRgbMeta.short})`}
                className="flex h-7 shrink-0 items-center rounded-lg border border-white/10 bg-[#14161c] px-1.5 font-mono text-[7.5px] font-bold tracking-tight text-[#c5cbd6] whitespace-nowrap transition-colors hover:border-white/30 hover:text-white sm:px-2 sm:text-[8.5px] sm:tracking-wide"
              >
                <span>{activeRgbMeta.short}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Row 3: Dedicated Mode Switch [VOCAL | GUITAR] */}
        <div className="relative z-10 mb-3 flex items-center justify-center">
          <div
            role="group"
            aria-label="เลือกโหมด VOCAL หรือ GUITAR"
            className="grid w-full max-w-[260px] grid-cols-2 gap-1 rounded-lg border border-[#2a2e37] bg-[#0d0e11] p-1"
          >
            <button
              type="button"
              onClick={() => onChangeMode('vocal')}
              aria-pressed={!isGuitar}
              className={`flex h-7 items-center justify-center gap-1.5 rounded-md font-mono text-[10px] font-extrabold tracking-[0.08em] transition-colors whitespace-nowrap ${
                !isGuitar
                  ? 'bg-[#2a2426] text-white border border-red-500/50 shadow-[0_0_8px_rgba(239,68,68,0.22)]'
                  : 'text-[#7e8594] hover:text-[#cfd4dc] border border-transparent'
              }`}
            >
              <AudioWaveform className="h-3 w-3" />
              VOCAL
            </button>
            <button
              type="button"
              onClick={() => onChangeMode('guitar')}
              aria-pressed={isGuitar}
              className={`flex h-7 items-center justify-center gap-1.5 rounded-md font-mono text-[10px] font-extrabold tracking-[0.08em] transition-colors whitespace-nowrap ${
                isGuitar
                  ? 'bg-[#2b261d] text-amber-200 border border-amber-400/60 shadow-[0_0_8px_rgba(251,191,36,0.25)]'
                  : 'text-[#7e8594] hover:text-[#cfd4dc] border border-transparent'
              }`}
            >
              <Guitar className="h-3 w-3" />
              GUITAR
            </button>
          </div>
        </div>

        {/* Upper Section: VOLUME Knob | Center OLED | PRESET/EDIT Knob */}
        <div className="grid grid-cols-[92px_1fr_92px] items-start gap-1.5 sm:grid-cols-[98px_1fr_98px] sm:gap-2.5">
          {/* Top-Left: VOLUME (0..11) */}
          <div className="pt-2">
            <SilverKnob
              label="VOLUME"
              value={params.volume}
              min={0}
              max={11}
              step={0.1}
              defaultValue={7.5}
              numericScale
              onChange={(v) => onUpdateParam('volume', v)}
            />
          </div>

          {/* Center: Glossy Recessed OLED Display (Preset View OR Chromatic Tuner) */}
          <div className="flex flex-col items-center pt-1">
            <div
              onPointerDown={handleOledPointerDown}
              onPointerUp={handleOledPointerUp}
              onPointerCancel={() => {
                swipeStartX.current = null;
              }}
              aria-label={
                tunerActive
                  ? 'Chromatic Tuner'
                  : isGuitar
                  ? `Preset ${preset.code}-${guitarChannel} ${guitarSlotLabel ?? preset.name}`
                  : `Preset ${preset.code} ${preset.name}`
              }
              className={`vx-oled relative flex h-[116px] w-full flex-col justify-between overflow-hidden rounded-[6px] border px-2 pt-2 pb-1.5 touch-pan-y ${
                tunerActive
                  ? 'cursor-pointer border-emerald-500/45'
                  : isGuitar
                  ? isChannelB
                    ? 'cursor-ew-resize border-orange-400/55 shadow-[inset_0_0_16px_rgba(249,115,22,0.12)]'
                    : 'cursor-ew-resize border-sky-400/50 shadow-[inset_0_0_16px_rgba(56,189,248,0.1)]'
                  : 'cursor-ew-resize border-[#2c3038]'
              }`}
            >
              {!appEnabled ? (
                /* ===== POWER OFF STANDBY OLED VIEW ===== */
                <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 text-center">
                  <Power className="h-5 w-5 text-rose-400/70" />
                  <div className="font-mono text-sm font-extrabold tracking-[0.22em] text-[#6d7483]">
                    POWER OFF
                  </div>
                  <div className="font-mono text-[8.5px] tracking-wider text-[#505663]">
                    STANDBY · MUTED
                  </div>
                </div>
              ) : tunerActive ? (
                /* ===== CHROMATIC TUNER OLED VIEW ===== */
                <>
                  <div className="flex items-center justify-between px-0.5">
                    <span className="font-mono text-[8.5px] font-bold tracking-[0.14em] text-amber-300">
                      TUNER · MUTE
                    </span>
                    <span className="font-mono text-[9px] font-semibold tabular-nums text-[#b4bcc8]">
                      {hasPitch ? `${tuner.frequencyHz.toFixed(1)} Hz` : '---.- Hz'}
                    </span>
                  </div>

                  {/* Large Note Name + Cents */}
                  <div className="flex items-baseline justify-center gap-1 leading-none">
                    <span
                      className={`font-mono text-[42px] font-extrabold tracking-tight leading-none ${
                        !hasPitch
                          ? 'text-[#4f5664]'
                          : tuner.inTune
                          ? 'text-emerald-400 [text-shadow:0_0_12px_rgba(52,211,153,0.7)]'
                          : 'text-white'
                      }`}
                    >
                      {tuner.note}
                    </span>
                    {tuner.octave !== null && (
                      <span className="font-mono text-sm font-bold text-[#9ca4b3]">
                        {tuner.octave}
                      </span>
                    )}
                  </div>

                  {/* 11-LED Tuning Meter Bar: Flat (L) | In-Tune Center (Green) | Sharp (R) */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-[3px]">
                      {Array.from({ length: 11 }).map((_, idx) => {
                        const isCenter = idx === 5;
                        const isLit = idx === activeLedIdx;
                        const color = isCenter
                          ? isLit
                            ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.95)] h-3'
                            : 'bg-[#123326] h-2.5'
                          : isLit
                          ? idx < 5
                            ? 'bg-amber-400 shadow-[0_0_7px_rgba(251,191,36,0.9)] h-2.5'
                            : 'bg-red-500 shadow-[0_0_7px_rgba(239,68,68,0.9)] h-2.5'
                          : 'bg-[#21242c] h-1.5';
                        return (
                          <span
                            key={idx}
                            className={`flex-1 rounded-[1.5px] transition-all duration-75 ${color}`}
                          />
                        );
                      })}
                    </div>
                    <div className="flex items-center justify-between font-mono text-[8px] font-semibold tracking-wider text-[#8e96a5]">
                      <span>♭ LOW</span>
                      <span
                        className={
                          hasPitch && tuner.inTune ? 'text-emerald-400' : 'text-[#9ea6b5]'
                        }
                      >
                        {!hasPitch
                          ? 'ดีดสาย'
                          : tuner.inTune
                          ? 'IN TUNE'
                          : `${tuner.cents > 0 ? '+' : ''}${tuner.cents} ct`}
                      </span>
                      <span>HIGH ♯</span>
                    </div>
                  </div>
                </>
              ) : (
                /* ===== NORMAL PRESET OLED VIEW ===== */
                <>
                  {/* Top line: Preset Name / Toast / Talk badge */}
                  <div className="flex items-center justify-center gap-1.5 pt-0.5">
                    <span
                      className={`truncate text-[11px] font-semibold tracking-wide ${
                        oledToast
                          ? 'text-emerald-300'
                          : isTalk
                          ? 'text-amber-300'
                          : isGuitar
                          ? 'text-amber-100'
                          : 'text-[#e9ecef]'
                      }`}
                    >
                      {oledTopText}
                    </span>
                    {!oledToast && isModified && (
                      <span
                        className="h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400"
                        title="ปรับแต่งแล้ว (กดค้าง PRESET/EDIT เพื่อบันทึก)"
                      />
                    )}
                  </div>

                  {/* Huge Bold Preset Code (01–10 or G1-A / G1-B) */}
                  <div className="flex items-baseline justify-center leading-none">
                    {isGuitar ? (
                      <>
                        <span className="font-mono text-[38px] font-extrabold tracking-tight tabular-nums leading-none text-white">
                          {preset.code}
                        </span>
                        <span
                          className={`font-mono text-[26px] font-black leading-none ml-0.5 ${
                            isChannelB
                              ? 'text-[#fb923c] [text-shadow:0_0_12px_rgba(251,146,60,0.75)]'
                              : 'text-[#38bdf8] [text-shadow:0_0_12px_rgba(56,189,248,0.7)]'
                          }`}
                        >
                          -{guitarChannel}
                        </span>
                      </>
                    ) : (
                      <span
                        className={`font-mono text-[44px] font-extrabold tracking-tight tabular-nums leading-none ${
                          isTalk ? 'text-amber-300' : 'text-white'
                        }`}
                      >
                        {preset.code}
                      </span>
                    )}
                  </div>

                  {/* Bottom split bar with mode accent horizontal rule */}
                  {isGuitar ? (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenSheet('edit');
                      }}
                      onPointerDown={(e) => e.stopPropagation()}
                      className="group flex w-full flex-col focus:outline-none"
                      title="แตะเพื่อปรับแต่ง Mode A / Mode B"
                    >
                      <span
                        className={`mb-1 h-[1.5px] w-full opacity-95 ${
                          isChannelB ? 'bg-[#fb923c]' : 'bg-[#38bdf8]'
                        }`}
                      />
                      <div className="grid grid-cols-2 items-center text-[9.5px] font-bold tracking-wide">
                        <span
                          className={`border-r pr-1 text-center font-mono ${
                            isChannelB
                              ? 'border-orange-400/50 text-orange-300'
                              : 'border-sky-400/50 text-sky-300'
                          }`}
                        >
                          MODE {guitarChannel}
                        </span>
                        <span className="pl-1 text-center font-mono tabular-nums text-[#f0f2f5]">
                          VOL {volPct}%
                        </span>
                      </div>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenSheet('key');
                      }}
                      onPointerDown={(e) => e.stopPropagation()}
                      className="group flex w-full flex-col focus:outline-none"
                      title="แตะเพื่อเปลี่ยนคีย์และสเกล"
                    >
                      <span className="mb-1 h-[1.5px] w-full bg-[#e53935] opacity-90" />
                      <div className="grid grid-cols-[30%_70%] items-center text-[10px] font-semibold tracking-wide text-[#f0f2f5] group-hover:text-white">
                        <span className="border-r border-[#e53935]/70 pr-1 text-center font-mono">
                          {params.key}
                        </span>
                        <span className="truncate pl-1.5 text-center">{params.scale}</span>
                      </div>
                    </button>
                  )}
                </>
              )}
            </div>

            {/* Reference string buttons when Tuner active OR preset dots when normal */}
            {tunerActive ? (
              <div className="mt-1.5 flex items-center gap-1" aria-label="เสียงเทียบสายกีตาร์">
                {GUITAR_STRINGS.map((st) => (
                  <button
                    key={st.label}
                    type="button"
                    onClick={() => onPlayRefNote(st.freq)}
                    className="flex h-5 w-5 items-center justify-center rounded border border-emerald-500/40 bg-[#0e1411] font-mono text-[9px] font-bold text-emerald-300 hover:bg-emerald-500/20"
                    title={`เสียงเทียบสาย ${st.label} (${st.freq} Hz)`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>
            ) : (
              <div className="mt-1.5 flex items-center gap-1" aria-hidden="true">
                {Array.from({ length: presetCount }).map((_, i) => (
                  <span
                    key={i}
                    className={`h-1 rounded-full transition-all ${
                      i === presetIndex
                        ? isGuitar
                          ? 'w-3 bg-amber-300'
                          : 'w-2.5 bg-[#e5e7eb]'
                        : 'w-1 bg-[#3c4049]'
                    }`}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Top-Right: PRESET/EDIT encoder (drag to step, tap to edit, hold to save) */}
          <div className="pt-2">
            <SilverKnob
              label="PRESET/EDIT"
              value={presetIndex}
              min={0}
              max={presetCount - 1}
              step={1}
              encoderMode
              subNote="PUSH TO EDIT · HOLD TO SAVE"
              onChange={(v) => onSelectPresetIndex(Math.round(v))}
              onClick={() => onOpenSheet('edit')}
              onLongPress={onSavePreset}
            />
          </div>
        </div>

        {/* Two Rows of Low-Profile Matte-Black Buttons Directly Under OLED */}
        <div className="mt-3 flex flex-col items-center gap-2.5 px-1">
          {/* Row 1: Mode-aware Quick Buttons */}
          {isGuitar ? (
            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => onOpenSheet('preset')}
                className="vx-key-btn flex h-[32px] min-w-[82px] items-center justify-center rounded-[5px] border border-[#32363f] px-3 text-[10px] font-bold tracking-[0.1em] text-[#e8eaee] whitespace-nowrap"
              >
                PRESET
              </button>
              <button
                type="button"
                onClick={onToggleTuner}
                aria-pressed={tunerActive}
                className={`vx-key-btn flex h-[32px] min-w-[82px] items-center justify-center rounded-[5px] border px-3 text-[10px] font-bold tracking-[0.1em] whitespace-nowrap transition-colors ${
                  tunerActive
                    ? 'border-emerald-400/70 text-[#22e58b] [text-shadow:0_0_8px_rgba(34,229,139,0.75)]'
                    : 'border-[#32363f] text-[#e8eaee]'
                }`}
              >
                TUNER
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => onOpenSheet('preset')}
                className="vx-key-btn flex h-[32px] min-w-[74px] items-center justify-center rounded-[5px] border border-[#32363f] px-2.5 text-[10px] font-bold tracking-[0.1em] text-[#e8eaee] whitespace-nowrap"
              >
                PRESET
              </button>
              <button
                type="button"
                onClick={() => onOpenSheet('key')}
                className="vx-key-btn flex h-[32px] min-w-[66px] items-center justify-center rounded-[5px] border border-[#32363f] px-2.5 text-[10px] font-bold tracking-[0.1em] text-[#e8eaee] whitespace-nowrap"
              >
                KEY
              </button>
              <button
                type="button"
                onClick={onToggleTuner}
                aria-pressed={tunerActive}
                className={`vx-key-btn flex h-[32px] min-w-[70px] items-center justify-center rounded-[5px] border px-2.5 text-[10px] font-bold tracking-[0.1em] whitespace-nowrap transition-colors ${
                  tunerActive
                    ? 'border-emerald-400/70 text-[#22e58b] [text-shadow:0_0_8px_rgba(34,229,139,0.75)]'
                    : 'border-[#32363f] text-[#e8eaee]'
                }`}
              >
                TUNER
              </button>
            </div>
          )}

          {/* Row 2: Mode-aware Illuminated FX Toggle Buttons with Domed LEDs */}
          {isGuitar ? (
            <div className="grid w-full max-w-[296px] grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => onUpdateParam('driveEnabled', !params.driveEnabled)}
                aria-pressed={driveLit}
                className={`vx-key-btn flex h-[34px] items-center justify-center gap-1 rounded-[5px] border px-1 text-[8.5px] font-extrabold tracking-[0.04em] whitespace-nowrap transition-colors ${
                  driveLit
                    ? 'border-orange-400/70 text-[#fb923c] [text-shadow:0_0_8px_rgba(251,146,60,0.75)]'
                    : 'text-[#6c727f]'
                }`}
              >
                <span
                  className={`vx-led-dot h-1.5 w-1.5 shrink-0 rounded-full ${
                    driveLit ? 'bg-[#fb923c] shadow-[0_0_6px_rgba(251,146,60,0.95)]' : 'bg-[#2a2e36]'
                  }`}
                />
                OVERDRIVE
              </button>

              <button
                type="button"
                onClick={() => onUpdateParam('chorusEnabled', !params.chorusEnabled)}
                aria-pressed={chorusLit}
                className={`vx-key-btn flex h-[34px] items-center justify-center gap-1 rounded-[5px] border px-1 text-[8.5px] font-extrabold tracking-[0.04em] whitespace-nowrap transition-colors ${
                  chorusLit
                    ? 'border-sky-400/65 text-[#38bdf8] [text-shadow:0_0_8px_rgba(56,189,248,0.75)]'
                    : 'text-[#6c727f]'
                }`}
              >
                <span
                  className={`vx-led-dot h-1.5 w-1.5 shrink-0 rounded-full ${
                    chorusLit ? 'bg-[#38bdf8] shadow-[0_0_6px_rgba(56,189,248,0.95)]' : 'bg-[#2a2e36]'
                  }`}
                />
                CHORUS
              </button>

              <button
                type="button"
                onClick={() => onUpdateParam('fxEnabled', !params.fxEnabled)}
                aria-pressed={fxLit}
                className={`vx-key-btn flex h-[34px] items-center justify-center gap-1.5 rounded-[5px] border px-1.5 text-[9px] font-extrabold tracking-[0.08em] whitespace-nowrap transition-colors ${
                  fxLit
                    ? 'border-emerald-400/65 text-[#34d399] [text-shadow:0_0_8px_rgba(52,211,153,0.75)]'
                    : 'text-[#6c727f]'
                }`}
              >
                <span
                  className={`vx-led-dot h-1.5 w-1.5 shrink-0 rounded-full ${
                    fxLit ? 'bg-[#34d399] shadow-[0_0_6px_rgba(52,211,153,0.95)]' : 'bg-[#2a2e36]'
                  }`}
                />
                FX
              </button>
            </div>
          ) : (
            <div className="grid w-full max-w-[296px] grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => onUpdateParam('autoTuneEnabled', !params.autoTuneEnabled)}
                aria-pressed={tuneLit}
                className={`vx-key-btn flex h-[34px] items-center justify-center gap-1 rounded-[5px] border px-1 text-[8.5px] font-extrabold tracking-[0.03em] whitespace-nowrap transition-colors ${
                  tuneLit
                    ? 'border-emerald-400/65 text-[#22e58b] [text-shadow:0_0_8px_rgba(34,229,139,0.75)]'
                    : 'text-[#6c727f]'
                }`}
              >
                <span
                  className={`vx-led-dot h-1.5 w-1.5 shrink-0 rounded-full ${
                    tuneLit ? 'bg-[#22e58b] shadow-[0_0_6px_rgba(34,229,139,0.95)]' : 'bg-[#2a2e36]'
                  }`}
                />
                AUTO-TUNE
              </button>

              <button
                type="button"
                onClick={() => onUpdateParam('harmonyEnabled', !params.harmonyEnabled)}
                aria-pressed={harmLit}
                className={`vx-key-btn flex h-[34px] items-center justify-center gap-1 rounded-[5px] border px-1 text-[8.5px] font-extrabold tracking-[0.04em] whitespace-nowrap transition-colors ${
                  harmLit
                    ? 'border-sky-400/65 text-[#38bdf8] [text-shadow:0_0_8px_rgba(56,189,248,0.75)]'
                    : 'text-[#6c727f]'
                }`}
              >
                <span
                  className={`vx-led-dot h-1.5 w-1.5 shrink-0 rounded-full ${
                    harmLit ? 'bg-[#38bdf8] shadow-[0_0_6px_rgba(56,189,248,0.95)]' : 'bg-[#2a2e36]'
                  }`}
                />
                HARMONY
              </button>

              <button
                type="button"
                onClick={() => onUpdateParam('fxEnabled', !params.fxEnabled)}
                aria-pressed={fxLit}
                className={`vx-key-btn flex h-[34px] items-center justify-center gap-1.5 rounded-[5px] border px-1.5 text-[9px] font-extrabold tracking-[0.08em] whitespace-nowrap transition-colors ${
                  fxLit
                    ? 'border-amber-300/65 text-[#fcd34d] [text-shadow:0_0_8px_rgba(252,211,77,0.75)]'
                    : 'text-[#6c727f]'
                }`}
              >
                <span
                  className={`vx-led-dot h-1.5 w-1.5 shrink-0 rounded-full ${
                    fxLit ? 'bg-[#fcd34d] shadow-[0_0_6px_rgba(252,211,77,0.95)]' : 'bg-[#2a2e36]'
                  }`}
                />
                FX
              </button>
            </div>
          )}
        </div>

        {/* Lower Corner Knobs: Mode-aware flanking TK logo */}
        <div className="mt-4 grid grid-cols-[96px_1fr_96px] items-center gap-1 sm:grid-cols-[102px_1fr_102px]">
          {isGuitar ? (
            <SilverKnob
              label="DRIVE"
              value={Math.round(params.driveAmount * 100)}
              min={0}
              max={100}
              step={1}
              defaultValue={42}
              leftTag="CLEAN"
              rightTag="MAX"
              onChange={(v) => onUpdateParam('driveAmount', v / 100)}
            />
          ) : (
            <SilverKnob
              label="SPEED"
              value={params.tuneSpeed}
              min={0}
              max={100}
              step={1}
              defaultValue={70}
              leftTag="SLOW"
              rightTag="FAST"
              onChange={(v) => onUpdateParam('tuneSpeed', v)}
            />
          )}

          {/* Balanced White-Silver TK Vocal FX Emblem (with RGB Chasing Ring) + Silver-White Power Switch */}
          <div className="flex flex-col items-center justify-center gap-2 text-center">
            <div className="vx-logo-orbit relative flex h-[100px] w-[100px] items-center justify-center rounded-full sm:h-[112px] sm:w-[112px]">
              {rgbActive && <div aria-hidden="true" className="vx-logo-orbit-halo" />}
              {rgbActive && <div aria-hidden="true" className="vx-logo-orbit-ring" />}
              {rgbActive && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-[2.5px] z-[1] rounded-full bg-[radial-gradient(circle_at_50%_38%,#181b22_0%,#08090c_100%)] shadow-[inset_0_2px_6px_rgba(0,0,0,0.9)]"
                />
              )}
              <img
                src="/assets/images/tk_vocal_fx_logo_silver.jpg"
                alt={isGuitar ? 'TK Guitar FX' : 'TK Vocal FX'}
                referrerPolicy="no-referrer"
                draggable={false}
                className={`relative z-[2] h-[84px] w-[84px] sm:h-[94px] sm:w-[94px] object-contain mix-blend-screen pointer-events-none select-none transition-opacity duration-200 ${
                  !appEnabled ? 'opacity-35' : 'opacity-100'
                }`}
              />
            </div>

            <button
              type="button"
              onClick={onTogglePower}
              aria-pressed={appEnabled}
              aria-label={appEnabled ? 'ปิดการทำงานแอพ' : 'เปิดการทำงานแอพ'}
              title={appEnabled ? 'แตะเพื่อปิดเสียง/พักการทำงาน (STANDBY)' : 'แตะเพื่อเปิดการทำงานแอพ'}
              className={`flex h-7 items-center gap-1.5 rounded-full border px-3 font-mono text-[9.5px] font-extrabold tracking-[0.14em] whitespace-nowrap transition-all active:scale-95 focus:outline-none focus-visible:ring-2 ${
                appEnabled
                  ? 'vx-silver-power-btn border-white/90 text-[#12161f] focus-visible:ring-emerald-400'
                  : 'vx-silver-power-btn-off border-[#cfd6e2]/60 text-[#2b313d] hover:brightness-105 focus-visible:ring-rose-400'
              }`}
            >
              {/* Bright hardware indicator LED */}
              <span
                className={`vx-led-dot h-2.5 w-2.5 rounded-full border transition-all ${
                  appEnabled
                    ? 'border-emerald-200 bg-emerald-400 shadow-[0_0_8px_rgba(16,185,129,1),0_0_14px_rgba(52,211,153,0.75)]'
                    : 'border-rose-300/70 bg-rose-500 shadow-[0_0_6px_rgba(244,63,94,0.85)]'
                }`}
              />
              <Power className="h-3 w-3 stroke-[2.5]" />
              <span>{appEnabled ? 'ON' : 'OFF'}</span>
            </button>
          </div>

          {isGuitar ? (
            <SilverKnob
              label="CHORUS"
              value={Math.round(params.chorusMix * 100)}
              min={0}
              max={100}
              step={1}
              defaultValue={35}
              leftTag="OFF"
              rightTag="MAX"
              onChange={(v) => onUpdateParam('chorusMix', v / 100)}
            />
          ) : (
            <SilverKnob
              label="HUMANIZE"
              value={params.humanize}
              min={0}
              max={100}
              step={1}
              defaultValue={30}
              leftTag="OFF"
              rightTag="MAX"
              onChange={(v) => onUpdateParam('humanize', v)}
            />
          )}
        </div>

        {/* Bottom Chrome Footswitches: Left (▽ / — A/B) | Right (△ / — TALK or — TUNER) */}
        <div className="mt-5 grid grid-cols-2 items-center justify-items-center gap-4 px-2">
          {/* Left Footswitch */}
          <div className="flex flex-col items-center">
            {isGuitar ? (
              <div className="mb-2 flex items-center gap-2.5" aria-hidden="true">
                <span className="flex items-center gap-1 font-mono text-[9px] font-bold">
                  <span
                    className={`h-2 w-2 rounded-full transition-all ${
                      !isChannelB
                        ? 'bg-[#38bdf8] shadow-[0_0_8px_rgba(56,189,248,0.95)]'
                        : 'bg-[#25303a]'
                    }`}
                  />
                  <span className={!isChannelB ? 'text-[#38bdf8]' : 'text-[#5a6270]'}>A</span>
                </span>
                <span className="flex items-center gap-1 font-mono text-[9px] font-bold">
                  <span
                    className={`h-2 w-2 rounded-full transition-all ${
                      isChannelB
                        ? 'bg-[#fb923c] shadow-[0_0_8px_rgba(251,146,60,0.95)]'
                        : 'bg-[#3a2a22]'
                    }`}
                  />
                  <span className={isChannelB ? 'text-[#fb923c]' : 'text-[#5a6270]'}>B</span>
                </span>
              </div>
            ) : (
              <span
                aria-hidden="true"
                className="mb-2.5 h-0 w-0 border-x-[8px] border-t-[13px] border-x-transparent border-t-[#dfe3e8]"
              />
            )}
            <button
              type="button"
              onPointerDown={startLeftFs}
              onPointerUp={endLeftFs}
              onPointerCancel={cancelLeftFs}
              aria-label={isGuitar ? 'สลับ Mode A / Mode B ทันที' : 'ลด Preset (กดค้างสลับ A/B)'}
              className="vx-footswitch-btn group flex h-[78px] w-[78px] items-center justify-center rounded-full touch-none focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
            >
              <span className="vx-footswitch-washer flex h-[74px] w-[74px] items-center justify-center rounded-full border border-white/45">
                <span className="vx-footswitch-nut flex h-[56px] w-[56px] items-center justify-center">
                  <span className="vx-footswitch-plunger flex h-[38px] w-[38px] items-center justify-center rounded-full border border-white/75" />
                </span>
              </span>
            </button>
            <button
              type="button"
              onClick={onToggleAb}
              className={`mt-2.5 flex items-center gap-1 rounded px-2 py-0.5 font-mono text-[11px] font-bold tracking-[0.14em] transition-colors whitespace-nowrap ${
                isGuitar
                  ? isChannelB
                    ? 'text-[#fb923c] [text-shadow:0_0_8px_rgba(251,146,60,0.75)]'
                    : 'text-[#38bdf8] [text-shadow:0_0_8px_rgba(56,189,248,0.75)]'
                  : hasAbCompare && abActive === 'B'
                  ? 'text-sky-300 [text-shadow:0_0_8px_rgba(56,189,248,0.65)]'
                  : 'text-[#dfe3e8] hover:text-white'
              }`}
            >
              {isGuitar ? (
                <span>— MODE {guitarChannel}</span>
              ) : (
                <>
                  <span>— A/B</span>
                  {hasAbCompare && (
                    <span className="text-[9px] opacity-80">({abActive})</span>
                  )}
                </>
              )}
            </button>
          </div>

          {/* Right Footswitch */}
          <div className="flex flex-col items-center">
            <span
              aria-hidden="true"
              className="mb-2.5 h-0 w-0 border-x-[8px] border-b-[13px] border-x-transparent border-b-[#dfe3e8]"
            />
            <button
              type="button"
              onPointerDown={startRightFs}
              onPointerUp={endRightFs}
              onPointerCancel={cancelRightFs}
              aria-label={isGuitar ? 'เพิ่ม Preset (กดค้างเข้า Tuner)' : 'เพิ่ม Preset (กดค้างเปิด TALK)'}
              className="vx-footswitch-btn group flex h-[78px] w-[78px] items-center justify-center rounded-full touch-none focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
            >
              <span className="vx-footswitch-washer flex h-[74px] w-[74px] items-center justify-center rounded-full border border-white/45">
                <span className="vx-footswitch-nut flex h-[56px] w-[56px] items-center justify-center">
                  <span className="vx-footswitch-plunger flex h-[38px] w-[38px] items-center justify-center rounded-full border border-white/75" />
                </span>
              </span>
            </button>
            {isGuitar ? (
              <button
                type="button"
                onClick={onToggleTuner}
                aria-pressed={tunerActive}
                className={`mt-2.5 flex items-center gap-1 rounded px-2 py-0.5 font-mono text-[11px] font-bold tracking-[0.14em] transition-colors whitespace-nowrap ${
                  tunerActive
                    ? 'text-emerald-300 [text-shadow:0_0_8px_rgba(52,211,153,0.75)]'
                    : 'text-[#dfe3e8] hover:text-white'
                }`}
              >
                <span>— TUNER</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onToggleTalk}
                aria-pressed={isTalk}
                className={`mt-2.5 flex items-center gap-1 rounded px-2 py-0.5 font-mono text-[11px] font-bold tracking-[0.14em] transition-colors whitespace-nowrap ${
                  isTalk
                    ? 'text-amber-300 [text-shadow:0_0_8px_rgba(251,191,36,0.75)]'
                    : 'text-[#dfe3e8] hover:text-white'
                }`}
              >
                <span>— TALK</span>
              </button>
            )}
          </div>
        </div>

        {/* Bottom Chassis Silkscreen Imprint */}
        <div
          aria-hidden="true"
          className="relative z-10 mt-3.5 flex items-center justify-center gap-2.5 px-7 pt-1 pointer-events-none select-none"
        >
          <span className="h-px flex-1 bg-gradient-to-r from-transparent via-[#cbd5e1]/25 to-[#e2e8f0]/45" />
          <span className="bg-gradient-to-b from-white via-[#dfe4ec] to-[#9ea7b5] bg-clip-text font-sans text-[11px] font-bold tracking-[0.22em] text-transparent uppercase drop-shadow-[0_1px_1px_rgba(0,0,0,0.9)] sm:text-[12px] whitespace-nowrap">
            TK Vocal FX
          </span>
          <span className="h-px flex-1 bg-gradient-to-l from-transparent via-[#cbd5e1]/25 to-[#e2e8f0]/45" />
        </div>
        </section>
      </div>
    </main>
  );
};
