import React, { useState } from 'react';
import {
  Check,
  Mic,
  MicOff,
  Palette,
  RotateCcw,
  Save,
  SlidersHorizontal,
  Sparkles,
  Usb,
  Volume2,
  X,
} from 'lucide-react';
import {
  HARMONY_INTERVALS,
  MUSICAL_KEYS,
  MUSICAL_SCALES,
  RADIO_MODES,
  REVERB_TYPES,
  VOICE_CHARACTERS,
  type AppMode,
  type AudioDeviceInfo,
  type GuitarChannel,
  type GuitarPresetDual,
  type MeterSnapshot,
  type PresetDefinition,
  type VocalFxParams,
} from '../types/vocalFx';
import { CHASSIS_THEMES, type ChassisThemeId } from '../types/theme';
import {
  DEFAULT_RGB_CONFIG,
  RGB_PRESETS,
  RGB_QUICK_COLORS,
  type RgbConfig,
  type RgbPresetId,
} from '../types/rgb';
import type { ActiveSheet } from './Vx5PedalView';
import { FxRotaryKnob, type KnobAccent } from './FxRotaryKnob';
import { PeakMeter } from './PeakMeter';
import { GuideQuickBadge, UserGuideView } from './UserGuideView';

interface PedalSheetsProps {
  mode: AppMode;
  chassisTheme: ChassisThemeId;
  rgbConfig: RgbConfig;
  guitarChannel: GuitarChannel;
  guitarDualPresets: GuitarPresetDual[];
  activeSheet: ActiveSheet;
  presets: PresetDefinition[];
  currentPresetIndex: number;
  params: VocalFxParams;
  devices: AudioDeviceInfo[];
  selectedDeviceId: string;
  micActive: boolean;
  micPermission: 'idle' | 'granted' | 'denied';
  micError: string | null;
  meters: MeterSnapshot;
  onClose: () => void;
  onSelectPreset: (index: number) => void;
  onChangeChassisTheme: (theme: ChassisThemeId) => void;
  onChangeRgbConfig: (patch: Partial<RgbConfig>) => void;
  onSelectGuitarChannel: (ch: GuitarChannel) => void;
  onSelectGuitarPresetSlot: (index: number, ch: GuitarChannel) => void;
  onOpenSheet: (sheet: ActiveSheet) => void;
  onUpdateParam: <K extends keyof VocalFxParams>(key: K, value: VocalFxParams[K]) => void;
  onSavePreset: () => void;
  onResetPreset: () => void;
  onSelectDevice: (id: string) => void;
  onRefreshDevices: () => void;
  onToggleMic: () => void;
  onTriggerTest: () => void;
  onClearClip: () => void;
}

type FxTab =
  | 'inputeq'
  | 'comp'
  | 'autotune'
  | 'harmony'
  | 'mod'
  | 'revdelay'
  | 'tone'
  | 'vocoder'
  | 'overdrive'
  | 'chorus';

const VOCAL_FX_TABS: { id: FxTab; label: string }[] = [
  { id: 'inputeq', label: 'EQ/Gate' },
  { id: 'comp', label: 'Comp' },
  { id: 'autotune', label: 'Tune' },
  { id: 'harmony', label: 'Harm/Oct' },
  { id: 'mod', label: 'Mod' },
  { id: 'revdelay', label: 'Rev/Delay' },
  { id: 'tone', label: 'Drive/LoFi' },
  { id: 'vocoder', label: 'Vocoder' },
];

const GUITAR_FX_TABS: { id: FxTab; label: string }[] = [
  { id: 'overdrive', label: 'Overdrive' },
  { id: 'chorus', label: 'Chorus' },
  { id: 'revdelay', label: 'Rev/Delay' },
  { id: 'comp', label: 'Comp' },
  { id: 'inputeq', label: 'EQ/Gate' },
];

interface ModuleToggleProps {
  label: string;
  enabled: boolean;
  accent: KnobAccent;
  statusTag?: string;
  onToggle: () => void;
}

const TOGGLE_STYLES: Record<KnobAccent, { btn: string; dot: string }> = {
  emerald: {
    btn: 'border-emerald-400/60 bg-emerald-500/20 text-emerald-300',
    dot: 'bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.9)]',
  },
  sky: {
    btn: 'border-sky-400/60 bg-sky-500/20 text-sky-300',
    dot: 'bg-sky-400 shadow-[0_0_6px_rgba(56,189,248,0.9)]',
  },
  amber: {
    btn: 'border-amber-400/60 bg-amber-500/20 text-amber-300',
    dot: 'bg-amber-400 shadow-[0_0_6px_rgba(251,191,36,0.9)]',
  },
  violet: {
    btn: 'border-violet-400/60 bg-violet-500/20 text-violet-300',
    dot: 'bg-violet-400 shadow-[0_0_6px_rgba(167,139,250,0.9)]',
  },
  rose: {
    btn: 'border-rose-400/60 bg-rose-500/20 text-rose-300',
    dot: 'bg-rose-400 shadow-[0_0_6px_rgba(251,113,133,0.9)]',
  },
};

const ModuleToggle: React.FC<ModuleToggleProps> = ({
  label,
  enabled,
  accent,
  statusTag,
  onToggle,
}) => (
  <div className="flex items-center justify-between gap-2 rounded-lg border border-[#282b33] bg-[#0e0f12] px-3 py-2">
    <div className="flex min-w-0 items-center gap-2">
      <span className="truncate text-xs font-semibold tracking-wide text-[#e5e7eb]">{label}</span>
      {statusTag && (
        <span className="shrink-0 rounded bg-[#1d2027] px-1.5 py-0.5 font-mono text-[9px] font-semibold text-[#a5acb8]">
          {statusTag}
        </span>
      )}
    </div>
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={enabled}
      className={`flex shrink-0 items-center gap-1.5 rounded-md border px-2.5 py-1 font-mono text-[10px] font-bold tracking-widest transition-colors whitespace-nowrap ${
        enabled
          ? TOGGLE_STYLES[accent].btn
          : 'border-[#323640] bg-[#181a1f] text-[#7c828f] hover:text-[#cfd4dc]'
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          enabled ? TOGGLE_STYLES[accent].dot : 'bg-[#484d58]'
        }`}
      />
      {enabled ? 'ON' : 'OFF'}
    </button>
  </div>
);

export const PedalSheets: React.FC<PedalSheetsProps> = ({
  mode,
  chassisTheme,
  rgbConfig,
  guitarChannel,
  guitarDualPresets,
  activeSheet,
  presets,
  currentPresetIndex,
  params,
  devices,
  selectedDeviceId,
  micActive,
  micPermission,
  micError,
  meters,
  onClose,
  onSelectPreset,
  onChangeChassisTheme,
  onChangeRgbConfig,
  onSelectGuitarChannel,
  onSelectGuitarPresetSlot,
  onOpenSheet,
  onUpdateParam,
  onSavePreset,
  onResetPreset,
  onSelectDevice,
  onRefreshDevices,
  onToggleMic,
  onTriggerTest,
  onClearClip,
}) => {
  const [fxTab, setFxTab] = useState<FxTab>('revdelay');

  if (activeSheet === 'none') return null;

  const isGuitar = mode === 'guitar';
  const tabs = isGuitar ? GUITAR_FX_TABS : VOCAL_FX_TABS;
  const activeTab: FxTab = tabs.some((t) => t.id === fxTab)
    ? fxTab
    : isGuitar
    ? 'overdrive'
    : 'revdelay';

  const activePreset = presets[currentPresetIndex];
  const activeDual = isGuitar ? guitarDualPresets[currentPresetIndex] : null;
  const activeSlotLabel = activeDual
    ? guitarChannel === 'B'
      ? activeDual.slotB.label
      : activeDual.slotA.label
    : '';
  const channelCode = isGuitar ? `${activePreset.code}-${guitarChannel}` : activePreset.code;
  const firstCode = presets[0]?.code ?? (isGuitar ? 'G1' : '01');
  const lastCode = presets[presets.length - 1]?.code ?? (isGuitar ? 'G4' : '10');

  const activeThemeDef =
    CHASSIS_THEMES.find((t) => t.id === chassisTheme) ?? CHASSIS_THEMES[0];

  const title =
    activeSheet === 'preset'
      ? `${isGuitar ? 'GUITAR' : 'VOCAL'} PRESET ${firstCode} – ${lastCode}`
      : activeSheet === 'key'
      ? 'KEY & SCALE'
      : activeSheet === 'edit'
      ? isGuitar
        ? `EDIT FX · ${channelCode} ${activeSlotLabel}`
        : `EDIT FX · ${activePreset.code} ${activePreset.name}`
      : activeSheet === 'guide'
      ? 'USER GUIDE · คู่มือการใช้งาน'
      : activeSheet === 'settings'
      ? 'SETTINGS · ตั้งค่าและธีมเครื่อง'
      : 'USB AUDIO & MIC';

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 backdrop-blur-[2px] sm:items-center sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className="flex max-h-[90dvh] w-full max-w-[460px] flex-col overflow-hidden rounded-t-2xl border bg-[#141519] shadow-2xl sm:rounded-2xl"
        style={{
          borderColor:
            activeSheet === 'settings' || activeSheet === 'guide'
              ? `${activeThemeDef.swatchRim}88`
              : '#2f333c',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sheet Header */}
        <div
          className="flex items-center justify-between gap-2 border-b px-4 py-3"
          style={{
            borderColor:
              activeSheet === 'settings' || activeSheet === 'guide'
                ? `${activeThemeDef.swatchRim}40`
                : '#24272f',
            background:
              activeSheet === 'settings' || activeSheet === 'guide'
                ? `linear-gradient(180deg, ${activeThemeDef.swatchTop}44 0%, transparent 100%)`
                : undefined,
          }}
        >
          <h2 className="truncate font-mono text-xs font-bold tracking-[0.14em] text-white">
            {title}
          </h2>
          <div className="flex shrink-0 items-center gap-1.5">
            {activeSheet === 'settings' && (
              <button
                type="button"
                onClick={() => onOpenSheet('guide')}
                aria-label="เปิดคู่มือการใช้งาน User Guide"
                className="flex h-8 items-center gap-1 rounded-lg border px-2.5 font-mono text-[10px] font-bold tracking-wider text-white transition-colors hover:brightness-110"
                style={{
                  borderColor: `${activeThemeDef.swatchAccent}80`,
                  backgroundColor: `${activeThemeDef.swatchAccent}22`,
                }}
              >
                <span>[?]</span>
                <span>GUIDE</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="ปิดหน้าต่าง"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#2c3039] bg-[#1c1e24] text-[#b8bec8] hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Sheet Body */}
        <div className="code-scroll flex-1 overflow-y-auto px-4 py-3.5">
          {/* 1. PRESET LIST SHEET */}
          {activeSheet === 'preset' && (
            <div className="space-y-2">
              {isGuitar
                ? guitarDualPresets.map((dp) => {
                    const rowActive = dp.index === currentPresetIndex;
                    const aActive = rowActive && guitarChannel === 'A';
                    const bActive = rowActive && guitarChannel === 'B';
                    const volA = Math.round((dp.slotA.params.volume / 10) * 100);
                    const volB = Math.round((dp.slotB.params.volume / 10) * 100);
                    return (
                      <div
                        key={dp.code}
                        className={`rounded-xl border p-2.5 transition-colors ${
                          rowActive
                            ? 'border-[#3e4452] bg-[#14171d]'
                            : 'border-[#242730] bg-[#0d0e11]'
                        }`}
                      >
                        <div className="mb-2 flex items-center gap-2.5">
                          <span
                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg font-mono text-sm font-extrabold tabular-nums ${
                              aActive
                                ? 'bg-sky-400 text-[#081018]'
                                : bActive
                                ? 'bg-orange-400 text-[#180d05]'
                                : 'bg-[#1c1f26] text-[#e5e7eb]'
                            }`}
                          >
                            {dp.code}
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="truncate text-sm font-bold text-white">{dp.name}</div>
                            <p className="truncate text-[10px] text-[#8f96a4]">{dp.description}</p>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              onSelectGuitarPresetSlot(dp.index, 'A');
                              onClose();
                            }}
                            className={`flex items-center justify-between gap-1.5 rounded-lg border px-2.5 py-2 text-left transition-colors ${
                              aActive
                                ? 'border-sky-400/80 bg-sky-500/18 text-sky-100'
                                : 'border-[#262a33] bg-[#0a0b0e] text-[#c5cbd5] hover:border-sky-400/40'
                            }`}
                          >
                            <div className="flex min-w-0 items-center gap-1.5">
                              <span
                                className={`h-2 w-2 shrink-0 rounded-full ${
                                  aActive
                                    ? 'bg-sky-400 shadow-[0_0_8px_rgba(56,189,248,0.95)]'
                                    : 'bg-sky-400/35'
                                }`}
                              />
                              <span className="truncate text-[11px] font-bold">
                                A · {dp.slotA.label}
                              </span>
                            </div>
                            <span className="shrink-0 font-mono text-[9px] font-semibold tabular-nums text-sky-300/90">
                              {volA}%
                            </span>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              onSelectGuitarPresetSlot(dp.index, 'B');
                              onClose();
                            }}
                            className={`flex items-center justify-between gap-1.5 rounded-lg border px-2.5 py-2 text-left transition-colors ${
                              bActive
                                ? 'border-orange-400/80 bg-orange-500/18 text-orange-100'
                                : 'border-[#262a33] bg-[#0a0b0e] text-[#c5cbd5] hover:border-orange-400/40'
                            }`}
                          >
                            <div className="flex min-w-0 items-center gap-1.5">
                              <span
                                className={`h-2 w-2 shrink-0 rounded-full ${
                                  bActive
                                    ? 'bg-orange-400 shadow-[0_0_8px_rgba(251,146,60,0.95)]'
                                    : 'bg-orange-400/35'
                                }`}
                              />
                              <span className="truncate text-[11px] font-bold">
                                B · {dp.slotB.label}
                              </span>
                            </div>
                            <span className="shrink-0 font-mono text-[9px] font-semibold tabular-nums text-orange-300/90">
                              {volB}%
                            </span>
                          </button>
                        </div>
                      </div>
                    );
                  })
                : presets.map((p) => {
                    const selected = p.index === currentPresetIndex;
                    return (
                      <button
                        key={p.code}
                        type="button"
                        onClick={() => {
                          onSelectPreset(p.index);
                          onClose();
                        }}
                        className={`flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition-colors ${
                          selected
                            ? 'border-emerald-400/60 bg-emerald-500/12'
                            : 'border-[#262932] bg-[#0e0f12] hover:border-[#3c414d]'
                        }`}
                      >
                        <span
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg font-mono text-base font-extrabold tabular-nums ${
                            selected
                              ? 'bg-emerald-400 text-[#090a0c]'
                              : 'bg-[#1a1c22] text-[#e5e7eb]'
                          }`}
                        >
                          {p.code}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="truncate text-sm font-bold text-white">{p.name}</span>
                            <span className="shrink-0 font-mono text-[10px] text-[#9ea5b1]">
                              {p.params.key} {p.params.scale}
                            </span>
                          </div>
                          <p className="mt-0.5 truncate text-[11px] text-[#9198a5]">
                            {p.description}
                          </p>
                        </div>
                      </button>
                    );
                  })}

              <button
                type="button"
                onClick={() => onOpenSheet('edit')}
                className="vx-key-btn mt-3 flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-[#353944] text-xs font-bold tracking-wider text-white"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                ปรับจูนเอฟเฟ็กต์ด้วยปุ่มหมุน (EDIT FX)
              </button>
            </div>
          )}

          {/* 2. KEY & SCALE SHEET */}
          {activeSheet === 'key' && (
            <div className="space-y-5">
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <span className="font-mono text-[10px] font-bold tracking-[0.14em] text-[#9ca3af]">
                    KEY
                  </span>
                  <span className="font-mono text-xs font-bold text-white">
                    {params.key} | {params.scale}
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-2">
                  {MUSICAL_KEYS.map((k) => {
                    const active = params.key === k;
                    return (
                      <button
                        key={k}
                        type="button"
                        onClick={() => onUpdateParam('key', k)}
                        className={`flex h-11 items-center justify-center rounded-lg border font-mono text-sm font-bold transition-colors ${
                          active
                            ? 'border-red-400 bg-red-500/20 text-white'
                            : 'border-[#282b33] bg-[#0d0e11] text-[#c2c7d0] hover:border-[#424754]'
                        }`}
                      >
                        {k}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <span className="mb-2 block font-mono text-[10px] font-bold tracking-[0.14em] text-[#9ca3af]">
                  SCALE
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {MUSICAL_SCALES.map((sc) => {
                    const active = params.scale === sc;
                    return (
                      <button
                        key={sc}
                        type="button"
                        onClick={() => onUpdateParam('scale', sc)}
                        className={`flex h-11 items-center justify-center rounded-lg border text-xs font-bold transition-colors whitespace-nowrap ${
                          active
                            ? 'border-red-400 bg-red-500/20 text-white'
                            : 'border-[#282b33] bg-[#0d0e11] text-[#c2c7d0] hover:border-[#424754]'
                        }`}
                      >
                        {sc}
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="button"
                onClick={onTriggerTest}
                className="vx-key-btn flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-[#353944] text-xs font-bold text-white"
              >
                <Volume2 className="h-4 w-4" />
                ทดลองฟังคีย์ {params.key} {params.scale}
              </button>
            </div>
          )}

          {/* 3. EDIT FX — REALISTIC HARDWARE ROTARY KNOBS */}
          {activeSheet === 'edit' && (
            <div className="space-y-3.5">
              {/* Guitar Dual-Channel [Edit A] / [Edit B] + Independent Channel Volume */}
              {isGuitar && activeDual && (
                <div className="space-y-2.5 rounded-xl border border-[#2a2e38] bg-[#0c0d11] p-2.5">
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => onSelectGuitarChannel('A')}
                      className={`flex h-10 items-center justify-center gap-1.5 rounded-lg border font-mono text-[11px] font-bold tracking-wide transition-colors whitespace-nowrap ${
                        guitarChannel === 'A'
                          ? 'border-sky-400/80 bg-sky-500/20 text-sky-200 shadow-[0_0_12px_rgba(56,189,248,0.18)]'
                          : 'border-[#272b34] bg-[#14161b] text-[#8b92a1] hover:text-sky-200'
                      }`}
                    >
                      <span
                        className={`h-2 w-2 rounded-full ${
                          guitarChannel === 'A'
                            ? 'bg-sky-400 shadow-[0_0_7px_rgba(56,189,248,0.95)]'
                            : 'bg-[#424854]'
                        }`}
                      />
                      Edit A · {activeDual.slotA.label}
                    </button>

                    <button
                      type="button"
                      onClick={() => onSelectGuitarChannel('B')}
                      className={`flex h-10 items-center justify-center gap-1.5 rounded-lg border font-mono text-[11px] font-bold tracking-wide transition-colors whitespace-nowrap ${
                        guitarChannel === 'B'
                          ? 'border-orange-400/80 bg-orange-500/20 text-orange-200 shadow-[0_0_12px_rgba(251,146,60,0.18)]'
                          : 'border-[#272b34] bg-[#14161b] text-[#8b92a1] hover:text-orange-200'
                      }`}
                    >
                      <span
                        className={`h-2 w-2 rounded-full ${
                          guitarChannel === 'B'
                            ? 'bg-orange-400 shadow-[0_0_7px_rgba(251,146,60,0.95)]'
                            : 'bg-[#424854]'
                        }`}
                      />
                      Edit B · {activeDual.slotB.label}
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-3 rounded-lg border border-[#1f232b] bg-[#090a0d] px-3 py-2">
                    <div className="min-w-0">
                      <div
                        className={`font-mono text-[10px] font-bold tracking-[0.14em] ${
                          guitarChannel === 'B' ? 'text-orange-300' : 'text-sky-300'
                        }`}
                      >
                        MODE {guitarChannel} VOLUME
                      </div>
                      <div className="mt-0.5 text-[11px] text-[#9ea5b1]">
                        แยกความดัง {activePreset.code}-{guitarChannel} อิสระ
                      </div>
                      <button
                        type="button"
                        onClick={onTriggerTest}
                        className="mt-1.5 inline-flex items-center gap-1.5 rounded-md border border-[#303541] bg-[#161920] px-2.5 py-1 font-mono text-[10px] font-bold text-[#e5e7eb] hover:border-[#4b5263]"
                      >
                        <Volume2 className="h-3 w-3" />
                        ลองเสียง {guitarChannel}
                      </button>
                    </div>
                    <div className="shrink-0">
                      <FxRotaryKnob
                        label={`VOL ${guitarChannel}`}
                        value={params.volume}
                        min={0}
                        max={11}
                        step={0.1}
                        defaultValue={guitarChannel === 'B' ? 10 : 8}
                        displayValue={`${Math.round((params.volume / 10) * 100)}%`}
                        accent={guitarChannel === 'B' ? 'amber' : 'sky'}
                        size="md"
                        onChange={(v) => onUpdateParam('volume', v)}
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Module Tab Selector (5 Guitar Tabs OR 8 Vocal Tabs) */}
              <div
                className={`grid gap-1 rounded-xl border border-[#252830] bg-[#0b0c0e] p-1 ${
                  isGuitar ? 'grid-cols-5' : 'grid-cols-4'
                }`}
              >
                {tabs.map((t) => {
                  const active = activeTab === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setFxTab(t.id)}
                      className={`rounded-lg px-1 py-2 text-[10px] font-bold tracking-tight transition-colors whitespace-nowrap ${
                        active
                          ? isGuitar
                            ? guitarChannel === 'B'
                              ? 'bg-orange-500/20 text-orange-200 shadow-sm'
                              : 'bg-sky-500/20 text-sky-200 shadow-sm'
                            : 'bg-[#282c36] text-white shadow-sm'
                          : 'text-[#848b99] hover:text-[#cfd4dc]'
                      }`}
                    >
                      {t.label}
                    </button>
                  );
                })}
              </div>

              {/* GUITAR TAB: OVERDRIVE (DRIVE / TONE / LEVEL) */}
              {activeTab === 'overdrive' && (
                <div className="space-y-3">
                  <ModuleToggle
                    label="Overdrive (เสียงแตก / ขับเสียง)"
                    enabled={params.driveEnabled}
                    accent="amber"
                    onToggle={() => onUpdateParam('driveEnabled', !params.driveEnabled)}
                  />
                  <div className="grid grid-cols-3 justify-items-center gap-1 rounded-xl border border-[#22252e] bg-[#0c0d10] px-2 py-5">
                    <FxRotaryKnob
                      label="DRIVE"
                      value={params.driveAmount}
                      min={0}
                      max={1}
                      step={0.01}
                      defaultValue={0.42}
                      displayValue={`${Math.round(params.driveAmount * 100)}%`}
                      accent="amber"
                      size="md"
                      dimmed={!params.driveEnabled}
                      onChange={(v) => onUpdateParam('driveAmount', v)}
                    />
                    <FxRotaryKnob
                      label="TONE"
                      value={params.driveToneHz}
                      min={800}
                      max={7500}
                      step={50}
                      defaultValue={3200}
                      displayValue={`${(params.driveToneHz / 1000).toFixed(1)} kHz`}
                      accent="amber"
                      size="md"
                      dimmed={!params.driveEnabled}
                      onChange={(v) => onUpdateParam('driveToneHz', v)}
                    />
                    <FxRotaryKnob
                      label="LEVEL"
                      value={params.driveLevel}
                      min={0}
                      max={1.5}
                      step={0.02}
                      defaultValue={1.0}
                      displayValue={`${Math.round(params.driveLevel * 100)}%`}
                      accent="amber"
                      size="md"
                      dimmed={!params.driveEnabled}
                      onChange={(v) => onUpdateParam('driveLevel', v)}
                    />
                  </div>
                </div>
              )}

              {/* GUITAR TAB: CHORUS (RATE / DEPTH / MIX) */}
              {activeTab === 'chorus' && (
                <div className="space-y-3">
                  <ModuleToggle
                    label="Stereo Chorus (เสียงพริ้ว / กว้าง)"
                    enabled={params.chorusEnabled}
                    accent="sky"
                    onToggle={() => onUpdateParam('chorusEnabled', !params.chorusEnabled)}
                  />
                  <div className="grid grid-cols-3 justify-items-center gap-1 rounded-xl border border-[#22252e] bg-[#0c0d10] px-2 py-5">
                    <FxRotaryKnob
                      label="RATE"
                      value={params.chorusRateHz}
                      min={0.2}
                      max={4.0}
                      step={0.05}
                      defaultValue={1.15}
                      displayValue={`${params.chorusRateHz.toFixed(2)} Hz`}
                      accent="sky"
                      size="md"
                      dimmed={!params.chorusEnabled}
                      onChange={(v) => onUpdateParam('chorusRateHz', v)}
                    />
                    <FxRotaryKnob
                      label="DEPTH"
                      value={params.chorusDepth}
                      min={0}
                      max={1}
                      step={0.01}
                      defaultValue={0.65}
                      displayValue={`${Math.round(params.chorusDepth * 100)}%`}
                      accent="sky"
                      size="md"
                      dimmed={!params.chorusEnabled}
                      onChange={(v) => onUpdateParam('chorusDepth', v)}
                    />
                    <FxRotaryKnob
                      label="MIX"
                      value={params.chorusMix}
                      min={0}
                      max={1}
                      step={0.01}
                      defaultValue={0.48}
                      displayValue={`${Math.round(params.chorusMix * 100)}%`}
                      accent="sky"
                      size="md"
                      dimmed={!params.chorusEnabled}
                      onChange={(v) => onUpdateParam('chorusMix', v)}
                    />
                  </div>
                </div>
              )}

              {/* TAB 1: EQ / GATE (DE-ESSER shown in Vocal mode only) */}
              {activeTab === 'inputeq' && (
                <div className="space-y-3">
                  {isGuitar ? (
                    <>
                      <ModuleToggle
                        label="Noise Gate (ตัดเสียงฮัมสายกีตาร์)"
                        enabled={params.gateEnabled}
                        accent="emerald"
                        statusTag={params.gateEnabled ? (meters.gateOpen ? 'OPEN' : 'CUT') : undefined}
                        onToggle={() => onUpdateParam('gateEnabled', !params.gateEnabled)}
                      />
                      <div className="grid grid-cols-2 justify-items-center gap-2 rounded-xl border border-[#22252e] bg-[#0c0d10] px-2 py-3.5">
                        <FxRotaryKnob
                          label="HPF LOW-CUT"
                          value={params.hpfHz}
                          min={40}
                          max={220}
                          step={5}
                          defaultValue={80}
                          displayValue={`${Math.round(params.hpfHz)} Hz`}
                          accent="emerald"
                          size="md"
                          onChange={(v) => onUpdateParam('hpfHz', v)}
                        />
                        <FxRotaryKnob
                          label="GATE THRESH"
                          value={params.gateThresholdDb}
                          min={-65}
                          max={-20}
                          step={1}
                          defaultValue={-54}
                          displayValue={`${Math.round(params.gateThresholdDb)} dB`}
                          accent="emerald"
                          size="md"
                          dimmed={!params.gateEnabled}
                          onChange={(v) => onUpdateParam('gateThresholdDb', v)}
                        />
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="grid grid-cols-2 gap-2">
                        <ModuleToggle
                          label="Noise Gate"
                          enabled={params.gateEnabled}
                          accent="emerald"
                          statusTag={params.gateEnabled ? (meters.gateOpen ? 'OPEN' : 'CUT') : undefined}
                          onToggle={() => onUpdateParam('gateEnabled', !params.gateEnabled)}
                        />
                        <ModuleToggle
                          label="De-Esser"
                          enabled={params.deEsserEnabled}
                          accent="emerald"
                          onToggle={() => onUpdateParam('deEsserEnabled', !params.deEsserEnabled)}
                        />
                      </div>

                      {/* Input Conditioning Knobs (2×2) */}
                      <div className="grid grid-cols-2 justify-items-center gap-y-3 rounded-xl border border-[#22252e] bg-[#0c0d10] px-2 py-3">
                        <FxRotaryKnob
                          label="HPF LOW-CUT"
                          value={params.hpfHz}
                          min={40}
                          max={220}
                          step={5}
                          defaultValue={95}
                          displayValue={`${Math.round(params.hpfHz)} Hz`}
                          accent="emerald"
                          size="md"
                          onChange={(v) => onUpdateParam('hpfHz', v)}
                        />
                        <FxRotaryKnob
                          label="GATE THRESH"
                          value={params.gateThresholdDb}
                          min={-65}
                          max={-20}
                          step={1}
                          defaultValue={-52}
                          displayValue={`${Math.round(params.gateThresholdDb)} dB`}
                          accent="emerald"
                          size="md"
                          dimmed={!params.gateEnabled}
                          onChange={(v) => onUpdateParam('gateThresholdDb', v)}
                        />
                        <FxRotaryKnob
                          label="DE-ESS FREQ"
                          value={params.deEsserFreqHz}
                          min={4500}
                          max={9500}
                          step={100}
                          defaultValue={6800}
                          displayValue={`${(params.deEsserFreqHz / 1000).toFixed(1)} kHz`}
                          accent="emerald"
                          size="md"
                          dimmed={!params.deEsserEnabled}
                          onChange={(v) => onUpdateParam('deEsserFreqHz', v)}
                        />
                        <FxRotaryKnob
                          label="DE-ESS AMT"
                          value={params.deEsserAmount}
                          min={0}
                          max={1}
                          step={0.02}
                          defaultValue={0.35}
                          displayValue={`${Math.round(params.deEsserAmount * 100)}%`}
                          accent="emerald"
                          size="md"
                          dimmed={!params.deEsserEnabled}
                          onChange={(v) => onUpdateParam('deEsserAmount', v)}
                        />
                      </div>
                    </>
                  )}

                  {/* 3-Band EQ + Air */}
                  <ModuleToggle
                    label={isGuitar ? '3-Band Guitar EQ + Air' : '3-Band Vocal EQ + Air'}
                    enabled={params.eqEnabled}
                    accent="sky"
                    onToggle={() => onUpdateParam('eqEnabled', !params.eqEnabled)}
                  />
                  <div className="space-y-3 rounded-xl border border-[#22252e] bg-[#0c0d10] px-2 py-3">
                    <div className="grid grid-cols-3 justify-items-center gap-1">
                      <FxRotaryKnob
                        label="LOW 180Hz"
                        value={params.eqLowGainDb}
                        min={-12}
                        max={12}
                        step={0.5}
                        defaultValue={0}
                        displayValue={`${params.eqLowGainDb > 0 ? '+' : ''}${params.eqLowGainDb.toFixed(1)} dB`}
                        accent="sky"
                        size="md"
                        dimmed={!params.eqEnabled}
                        onChange={(v) => onUpdateParam('eqLowGainDb', v)}
                      />
                      <FxRotaryKnob
                        label="MID FREQ"
                        value={params.eqMidFreqHz}
                        min={500}
                        max={4000}
                        step={50}
                        defaultValue={1800}
                        displayValue={`${(params.eqMidFreqHz / 1000).toFixed(2)} kHz`}
                        accent="sky"
                        size="md"
                        dimmed={!params.eqEnabled}
                        onChange={(v) => onUpdateParam('eqMidFreqHz', v)}
                      />
                      <FxRotaryKnob
                        label="MID GAIN"
                        value={params.eqMidGainDb}
                        min={-12}
                        max={12}
                        step={0.5}
                        defaultValue={1.5}
                        displayValue={`${params.eqMidGainDb > 0 ? '+' : ''}${params.eqMidGainDb.toFixed(1)} dB`}
                        accent="sky"
                        size="md"
                        dimmed={!params.eqEnabled}
                        onChange={(v) => onUpdateParam('eqMidGainDb', v)}
                      />
                    </div>
                    <div className="grid grid-cols-2 justify-items-center gap-2 pt-1">
                      <FxRotaryKnob
                        label="HIGH 4.8kHz"
                        value={params.eqHighGainDb}
                        min={-12}
                        max={12}
                        step={0.5}
                        defaultValue={1.5}
                        displayValue={`${params.eqHighGainDb > 0 ? '+' : ''}${params.eqHighGainDb.toFixed(1)} dB`}
                        accent="sky"
                        size="md"
                        dimmed={!params.eqEnabled}
                        onChange={(v) => onUpdateParam('eqHighGainDb', v)}
                      />
                      <FxRotaryKnob
                        label="AIR 10kHz"
                        value={params.airGainDb}
                        min={0}
                        max={8}
                        step={0.5}
                        defaultValue={2.0}
                        displayValue={`+${params.airGainDb.toFixed(1)} dB`}
                        accent="sky"
                        size="md"
                        dimmed={!params.eqEnabled}
                        onChange={(v) => onUpdateParam('airGainDb', v)}
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: COMPRESSOR + LIMITER */}
              {activeTab === 'comp' && (
                <div className="space-y-3">
                  <div className="rounded-lg border border-[#282b33] bg-[#0e0f12] px-3 py-2 text-[11px] text-[#9ea5b1]">
                    ทำงานตลอดเวลา (รวมโหมด TALK) คุมไดนามิกเสียงร้องให้นิ่งและกันลำโพงพีค
                  </div>

                  <div className="space-y-4 rounded-xl border border-[#22252e] bg-[#0c0d10] px-2 py-4">
                    <div className="grid grid-cols-3 justify-items-center gap-1">
                      <FxRotaryKnob
                        label="THRESHOLD"
                        value={params.compThresholdDb}
                        min={-36}
                        max={0}
                        step={0.5}
                        defaultValue={-20}
                        displayValue={`${params.compThresholdDb.toFixed(1)} dB`}
                        accent="emerald"
                        size="md"
                        onChange={(v) => onUpdateParam('compThresholdDb', v)}
                      />
                      <FxRotaryKnob
                        label="RATIO"
                        value={params.compRatio}
                        min={1}
                        max={12}
                        step={0.5}
                        defaultValue={4}
                        displayValue={`${params.compRatio.toFixed(1)} : 1`}
                        accent="emerald"
                        size="md"
                        onChange={(v) => onUpdateParam('compRatio', v)}
                      />
                      <FxRotaryKnob
                        label="MAKEUP"
                        value={params.compMakeupDb}
                        min={0}
                        max={12}
                        step={0.5}
                        defaultValue={3}
                        displayValue={`+${params.compMakeupDb.toFixed(1)} dB`}
                        accent="emerald"
                        size="md"
                        onChange={(v) => onUpdateParam('compMakeupDb', v)}
                      />
                    </div>

                    <div className="border-t border-[#1e2128] pt-3 grid grid-cols-3 justify-items-center gap-1">
                      <FxRotaryKnob
                        label="ATTACK"
                        value={params.compAttackMs}
                        min={1}
                        max={60}
                        step={1}
                        defaultValue={6}
                        displayValue={`${Math.round(params.compAttackMs)} ms`}
                        accent="emerald"
                        size="md"
                        onChange={(v) => onUpdateParam('compAttackMs', v)}
                      />
                      <FxRotaryKnob
                        label="RELEASE"
                        value={params.compReleaseMs}
                        min={40}
                        max={400}
                        step={5}
                        defaultValue={140}
                        displayValue={`${Math.round(params.compReleaseMs)} ms`}
                        accent="emerald"
                        size="md"
                        onChange={(v) => onUpdateParam('compReleaseMs', v)}
                      />
                      <FxRotaryKnob
                        label="LIMITER"
                        value={params.limiterCeilingDb}
                        min={-6}
                        max={0}
                        step={0.2}
                        defaultValue={-1.0}
                        displayValue={`${params.limiterCeilingDb.toFixed(1)} dB`}
                        accent="amber"
                        size="md"
                        onChange={(v) => onUpdateParam('limiterCeilingDb', v)}
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 3: AUTO-TUNE & VOICE CHARACTER (NORMAL / FEMALE / CHILD) */}
              {activeTab === 'autotune' && (
                <div className="space-y-3">
                  {/* Auto-Tune / Pitch Correction */}
                  <ModuleToggle
                    label="Auto-Tune / Pitch Correction"
                    enabled={params.autoTuneEnabled}
                    accent="emerald"
                    statusTag={`${params.key} ${params.scale}`}
                    onToggle={() => onUpdateParam('autoTuneEnabled', !params.autoTuneEnabled)}
                  />

                  <div className="grid grid-cols-3 justify-items-center gap-1 rounded-xl border border-[#22252e] bg-[#0c0d10] px-2 py-4">
                    <FxRotaryKnob
                      label="RETUNE SPEED"
                      value={params.tuneSpeed}
                      min={0}
                      max={100}
                      step={1}
                      defaultValue={70}
                      displayValue={`${Math.round(params.tuneSpeed)}%`}
                      accent="emerald"
                      size="md"
                      dimmed={!params.autoTuneEnabled}
                      onChange={(v) => onUpdateParam('tuneSpeed', v)}
                    />
                    <FxRotaryKnob
                      label="MIX / AMOUNT"
                      value={params.tuneMix}
                      min={0}
                      max={1}
                      step={0.01}
                      defaultValue={0.72}
                      displayValue={`${Math.round(params.tuneMix * 100)}%`}
                      accent="emerald"
                      size="md"
                      dimmed={!params.autoTuneEnabled}
                      onChange={(v) => onUpdateParam('tuneMix', v)}
                    />
                    <FxRotaryKnob
                      label="HUMANIZE"
                      value={params.humanize}
                      min={0}
                      max={100}
                      step={1}
                      defaultValue={30}
                      displayValue={`${Math.round(params.humanize)}%`}
                      accent="emerald"
                      size="md"
                      dimmed={!params.autoTuneEnabled}
                      onChange={(v) => onUpdateParam('humanize', v)}
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenSheet('key')}
                    className="flex w-full items-center justify-between rounded-lg border border-[#2a2d36] bg-[#0d0e11] px-3 py-2 text-xs hover:border-[#424754]"
                  >
                    <span className="text-[#b8bec8]">เลือกคีย์ / สเกลเพลง</span>
                    <span className="font-mono font-bold text-white">
                      {params.key} | {params.scale}
                    </span>
                  </button>

                  {/* Voice Character: Normal / Female / Child */}
                  <div className="space-y-2.5 rounded-xl border border-[#282b35] bg-[#0c0d10] p-3">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <div className="text-xs font-bold tracking-wide text-white">
                          Voice Character (โทนเสียง)
                        </div>
                        <div className="text-[10px] text-[#8f96a4]">
                          เปลี่ยนโทนเสียงผู้หญิง / เด็ก แบบ Smooth Crossfade
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={onTriggerTest}
                        className="inline-flex shrink-0 items-center gap-1 rounded-md border border-[#323744] bg-[#161920] px-2.5 py-1.5 font-mono text-[10px] font-bold text-[#e5e7eb] hover:border-[#4d5566]"
                      >
                        <Volume2 className="h-3 w-3" />
                        ลองเสียง
                      </button>
                    </div>

                    <div className="grid grid-cols-3 gap-1.5">
                      {VOICE_CHARACTERS.map((vc) => {
                        const active = params.voiceCharacter === vc.id;
                        const activeCls =
                          vc.id === 'female'
                            ? 'border-rose-400/80 bg-rose-500/20 text-rose-100 shadow-[0_0_12px_rgba(251,113,133,0.18)]'
                            : vc.id === 'child'
                            ? 'border-sky-400/80 bg-sky-500/20 text-sky-100 shadow-[0_0_12px_rgba(56,189,248,0.18)]'
                            : 'border-emerald-400/70 bg-emerald-500/18 text-emerald-100';
                        return (
                          <button
                            key={vc.id}
                            type="button"
                            onClick={() => {
                              onUpdateParam('voiceCharacter', vc.id);
                              onUpdateParam('voicePitchSemitones', vc.pitchSemitones);
                              onUpdateParam('formantShift', vc.formantShift);
                              onUpdateParam('voiceMix', vc.mix);
                            }}
                            aria-pressed={active}
                            className={`flex flex-col items-center justify-center rounded-lg border px-1.5 py-2 text-center transition-colors ${
                              active
                                ? activeCls
                                : 'border-[#262a33] bg-[#12141a] text-[#b4bac4] hover:border-[#3e4350]'
                            }`}
                          >
                            <span className="text-xs font-bold leading-tight">{vc.label}</span>
                            <span className="mt-0.5 font-mono text-[9px] opacity-80">
                              {vc.short}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    <div className="grid grid-cols-3 justify-items-center gap-1 border-t border-[#1e212a] pt-3">
                      <FxRotaryKnob
                        label="PITCH"
                        value={params.voicePitchSemitones}
                        min={-12}
                        max={12}
                        step={0.5}
                        defaultValue={
                          params.voiceCharacter === 'child'
                            ? 7
                            : params.voiceCharacter === 'female'
                            ? 4
                            : 0
                        }
                        displayValue={`${params.voicePitchSemitones > 0 ? '+' : ''}${params.voicePitchSemitones.toFixed(1)} st`}
                        accent={
                          params.voiceCharacter === 'female'
                            ? 'rose'
                            : params.voiceCharacter === 'child'
                            ? 'sky'
                            : 'emerald'
                        }
                        size="md"
                        dimmed={params.voiceCharacter === 'normal' && params.voiceMix <= 0.01}
                        onChange={(v) => onUpdateParam('voicePitchSemitones', v)}
                      />
                      <FxRotaryKnob
                        label="FORMANT"
                        value={params.formantShift}
                        min={0.5}
                        max={1.8}
                        step={0.02}
                        defaultValue={
                          params.voiceCharacter === 'child'
                            ? 1.44
                            : params.voiceCharacter === 'female'
                            ? 1.24
                            : 1.0
                        }
                        displayValue={`${params.formantShift.toFixed(2)}x`}
                        accent={
                          params.voiceCharacter === 'female'
                            ? 'rose'
                            : params.voiceCharacter === 'child'
                            ? 'sky'
                            : 'emerald'
                        }
                        size="md"
                        dimmed={params.voiceCharacter === 'normal' && params.voiceMix <= 0.01}
                        onChange={(v) => onUpdateParam('formantShift', v)}
                      />
                      <FxRotaryKnob
                        label="VOICE MIX"
                        value={params.voiceMix}
                        min={0}
                        max={1}
                        step={0.01}
                        defaultValue={params.voiceCharacter === 'normal' ? 0 : 0.9}
                        displayValue={`${Math.round(params.voiceMix * 100)}%`}
                        accent={
                          params.voiceCharacter === 'female'
                            ? 'rose'
                            : params.voiceCharacter === 'child'
                            ? 'sky'
                            : 'emerald'
                        }
                        size="md"
                        dimmed={params.voiceCharacter === 'normal' && params.voiceMix <= 0.01}
                        onChange={(v) => onUpdateParam('voiceMix', v)}
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 4: HARMONIZER + OCTAVER */}
              {activeTab === 'harmony' && (
                <div className="space-y-3">
                  <ModuleToggle
                    label="Harmonizer (เสียงประสานตามคีย์)"
                    enabled={params.harmonyEnabled}
                    accent="sky"
                    onToggle={() => onUpdateParam('harmonyEnabled', !params.harmonyEnabled)}
                  />

                  <div className="flex flex-col items-center gap-3 rounded-xl border border-[#22252e] bg-[#0c0d10] px-3 py-3.5">
                    <FxRotaryKnob
                      label="HARMONY LEVEL"
                      value={params.harmonyLevel}
                      min={0}
                      max={1}
                      step={0.01}
                      defaultValue={0.35}
                      displayValue={`${Math.round(params.harmonyLevel * 100)}%`}
                      accent="sky"
                      size="lg"
                      dimmed={!params.harmonyEnabled}
                      onChange={(v) => onUpdateParam('harmonyLevel', v)}
                    />
                    <div className="grid w-full grid-cols-2 gap-1.5 sm:grid-cols-3">
                      {HARMONY_INTERVALS.map((intv) => {
                        const active = params.harmonyInterval === intv.id;
                        return (
                          <button
                            key={intv.id}
                            type="button"
                            onClick={() => onUpdateParam('harmonyInterval', intv.id)}
                            className={`rounded-lg border px-2 py-2 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                              active
                                ? 'border-sky-400 bg-sky-500/20 text-sky-200'
                                : 'border-[#282b33] bg-[#111318] text-[#b4bac4] hover:border-[#3e4350]'
                            }`}
                          >
                            {intv.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <ModuleToggle
                    label="Octaver (เสียงต่ำ -12 / แหลม +12)"
                    enabled={params.octaverEnabled}
                    accent="violet"
                    onToggle={() => onUpdateParam('octaverEnabled', !params.octaverEnabled)}
                  />
                  <div className="grid grid-cols-2 justify-items-center gap-2 rounded-xl border border-[#22252e] bg-[#0c0d10] px-2 py-3.5">
                    <FxRotaryKnob
                      label="SUB OCT (-12)"
                      value={params.octaverSubLevel}
                      min={0}
                      max={1}
                      step={0.01}
                      defaultValue={0.25}
                      displayValue={`${Math.round(params.octaverSubLevel * 100)}%`}
                      accent="violet"
                      size="lg"
                      dimmed={!params.octaverEnabled}
                      onChange={(v) => onUpdateParam('octaverSubLevel', v)}
                    />
                    <FxRotaryKnob
                      label="HIGH OCT (+12)"
                      value={params.octaverHighLevel}
                      min={0}
                      max={1}
                      step={0.01}
                      defaultValue={0.18}
                      displayValue={`${Math.round(params.octaverHighLevel * 100)}%`}
                      accent="violet"
                      size="lg"
                      dimmed={!params.octaverEnabled}
                      onChange={(v) => onUpdateParam('octaverHighLevel', v)}
                    />
                  </div>
                </div>
              )}

              {/* TAB 5: MODULATION (DOUBLER, CHORUS, TREMOLO) */}
              {activeTab === 'mod' && (
                <div className="space-y-3">
                  <ModuleToggle
                    label="Stereo Doubler (เสียงร้องคู่ L/R)"
                    enabled={params.doublerEnabled}
                    accent="sky"
                    onToggle={() => onUpdateParam('doublerEnabled', !params.doublerEnabled)}
                  />
                  <div className="grid grid-cols-2 justify-items-center gap-2 rounded-xl border border-[#22252e] bg-[#0c0d10] px-2 py-3">
                    <FxRotaryKnob
                      label="SPREAD"
                      value={params.doublerSpreadMs}
                      min={12}
                      max={38}
                      step={1}
                      defaultValue={22}
                      displayValue={`${Math.round(params.doublerSpreadMs)} ms`}
                      accent="sky"
                      size="md"
                      dimmed={!params.doublerEnabled}
                      onChange={(v) => onUpdateParam('doublerSpreadMs', v)}
                    />
                    <FxRotaryKnob
                      label="DOUBLER MIX"
                      value={params.doublerMix}
                      min={0}
                      max={1}
                      step={0.01}
                      defaultValue={0.35}
                      displayValue={`${Math.round(params.doublerMix * 100)}%`}
                      accent="sky"
                      size="md"
                      dimmed={!params.doublerEnabled}
                      onChange={(v) => onUpdateParam('doublerMix', v)}
                    />
                  </div>

                  <ModuleToggle
                    label="Stereo Chorus (เสียงกว้างนุ่ม)"
                    enabled={params.chorusEnabled}
                    accent="emerald"
                    onToggle={() => onUpdateParam('chorusEnabled', !params.chorusEnabled)}
                  />
                  <div className="grid grid-cols-3 justify-items-center gap-1 rounded-xl border border-[#22252e] bg-[#0c0d10] px-2 py-3">
                    <FxRotaryKnob
                      label="RATE"
                      value={params.chorusRateHz}
                      min={0.2}
                      max={4.0}
                      step={0.05}
                      defaultValue={1.2}
                      displayValue={`${params.chorusRateHz.toFixed(2)} Hz`}
                      accent="emerald"
                      size="md"
                      dimmed={!params.chorusEnabled}
                      onChange={(v) => onUpdateParam('chorusRateHz', v)}
                    />
                    <FxRotaryKnob
                      label="DEPTH"
                      value={params.chorusDepth}
                      min={0}
                      max={1}
                      step={0.01}
                      defaultValue={0.45}
                      displayValue={`${Math.round(params.chorusDepth * 100)}%`}
                      accent="emerald"
                      size="md"
                      dimmed={!params.chorusEnabled}
                      onChange={(v) => onUpdateParam('chorusDepth', v)}
                    />
                    <FxRotaryKnob
                      label="MIX"
                      value={params.chorusMix}
                      min={0}
                      max={1}
                      step={0.01}
                      defaultValue={0.3}
                      displayValue={`${Math.round(params.chorusMix * 100)}%`}
                      accent="emerald"
                      size="md"
                      dimmed={!params.chorusEnabled}
                      onChange={(v) => onUpdateParam('chorusMix', v)}
                    />
                  </div>

                  <ModuleToggle
                    label="Tremolo (เสียงสั่นเป็นจังหวะ)"
                    enabled={params.tremoloEnabled}
                    accent="amber"
                    onToggle={() => onUpdateParam('tremoloEnabled', !params.tremoloEnabled)}
                  />
                  <div className="grid grid-cols-2 justify-items-center gap-2 rounded-xl border border-[#22252e] bg-[#0c0d10] px-2 py-3">
                    <FxRotaryKnob
                      label="RATE"
                      value={params.tremoloRateHz}
                      min={1}
                      max={12}
                      step={0.2}
                      defaultValue={4.5}
                      displayValue={`${params.tremoloRateHz.toFixed(1)} Hz`}
                      accent="amber"
                      size="md"
                      dimmed={!params.tremoloEnabled}
                      onChange={(v) => onUpdateParam('tremoloRateHz', v)}
                    />
                    <FxRotaryKnob
                      label="DEPTH"
                      value={params.tremoloDepth}
                      min={0}
                      max={1}
                      step={0.01}
                      defaultValue={0.4}
                      displayValue={`${Math.round(params.tremoloDepth * 100)}%`}
                      accent="amber"
                      size="md"
                      dimmed={!params.tremoloEnabled}
                      onChange={(v) => onUpdateParam('tremoloDepth', v)}
                    />
                  </div>
                </div>
              )}

              {/* TAB 6: REVERB / DELAY (SYMMETRICAL HARDWARE KNOB CONSOLE) */}
              {activeTab === 'revdelay' && (
                <div className="space-y-3">
                  <ModuleToggle
                    label="Reverb / Delay (FX Bus)"
                    enabled={params.fxEnabled}
                    accent="amber"
                    onToggle={() => onUpdateParam('fxEnabled', !params.fxEnabled)}
                  />

                  {/* Reverb Type selector */}
                  <div className="grid grid-cols-4 gap-1.5">
                    {REVERB_TYPES.map((rt) => {
                      const active = params.reverbType === rt.id;
                      return (
                        <button
                          key={rt.id}
                          type="button"
                          onClick={() => onUpdateParam('reverbType', rt.id)}
                          className={`rounded-lg border py-1.5 text-[10px] font-bold transition-colors ${
                            active
                              ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                              : 'border-[#282b33] bg-[#0d0e11] text-[#9fa6b2] hover:text-white'
                          }`}
                        >
                          {rt.label}
                        </button>
                      );
                    })}
                  </div>

                  {/* Reverb 3-Knob Row */}
                  <div className="grid grid-cols-3 justify-items-center gap-1 rounded-xl border border-[#22252e] bg-[#0c0d10] px-2 py-3.5">
                    <FxRotaryKnob
                      label="REVERB DECAY"
                      value={params.reverbDecaySec}
                      min={0.4}
                      max={6.0}
                      step={0.05}
                      defaultValue={2.2}
                      displayValue={`${params.reverbDecaySec.toFixed(2)} s`}
                      accent="amber"
                      size="md"
                      dimmed={!params.fxEnabled}
                      onChange={(v) => onUpdateParam('reverbDecaySec', v)}
                    />
                    <FxRotaryKnob
                      label="PRE-DELAY"
                      value={params.reverbPreDelayMs}
                      min={0}
                      max={120}
                      step={2}
                      defaultValue={24}
                      displayValue={`${Math.round(params.reverbPreDelayMs)} ms`}
                      accent="amber"
                      size="md"
                      dimmed={!params.fxEnabled}
                      onChange={(v) => onUpdateParam('reverbPreDelayMs', v)}
                    />
                    <FxRotaryKnob
                      label="REVERB MIX"
                      value={params.reverbMix}
                      min={0}
                      max={1}
                      step={0.01}
                      defaultValue={0.35}
                      displayValue={`${Math.round(params.reverbMix * 100)}%`}
                      accent="amber"
                      size="md"
                      dimmed={!params.fxEnabled}
                      onChange={(v) => onUpdateParam('reverbMix', v)}
                    />
                  </div>

                  <ModuleToggle
                    label="Ping-Pong Stereo Delay"
                    enabled={params.delayPingPong}
                    accent="amber"
                    onToggle={() => onUpdateParam('delayPingPong', !params.delayPingPong)}
                  />

                  {/* Delay 2×2 Knob Grid */}
                  <div className="grid grid-cols-2 justify-items-center gap-y-3 rounded-xl border border-[#22252e] bg-[#0c0d10] px-2 py-3.5">
                    <FxRotaryKnob
                      label="DELAY TIME"
                      value={params.delayTimeMs}
                      min={40}
                      max={900}
                      step={5}
                      defaultValue={260}
                      displayValue={`${Math.round(params.delayTimeMs)} ms`}
                      accent="amber"
                      size="md"
                      dimmed={!params.fxEnabled}
                      onChange={(v) => onUpdateParam('delayTimeMs', v)}
                    />
                    <FxRotaryKnob
                      label="FEEDBACK"
                      value={params.delayFeedback}
                      min={0}
                      max={0.85}
                      step={0.01}
                      defaultValue={0.32}
                      displayValue={`${Math.round(params.delayFeedback * 100)}%`}
                      accent="amber"
                      size="md"
                      dimmed={!params.fxEnabled}
                      onChange={(v) => onUpdateParam('delayFeedback', v)}
                    />
                    <FxRotaryKnob
                      label="DELAY MIX"
                      value={params.delayMix}
                      min={0}
                      max={1}
                      step={0.01}
                      defaultValue={0.22}
                      displayValue={`${Math.round(params.delayMix * 100)}%`}
                      accent="amber"
                      size="md"
                      dimmed={!params.fxEnabled}
                      onChange={(v) => onUpdateParam('delayMix', v)}
                    />
                    <FxRotaryKnob
                      label="DELAY TONE"
                      value={params.delayToneHz}
                      min={1200}
                      max={8000}
                      step={100}
                      defaultValue={3800}
                      displayValue={`${(params.delayToneHz / 1000).toFixed(1)} kHz`}
                      accent="amber"
                      size="md"
                      dimmed={!params.fxEnabled}
                      onChange={(v) => onUpdateParam('delayToneHz', v)}
                    />
                  </div>
                </div>
              )}

              {/* TAB 7: TUBE DRIVE & RADIO / MEGAPHONE / LO-FI */}
              {activeTab === 'tone' && (
                <div className="space-y-3">
                  <ModuleToggle
                    label="Tube Drive / Saturation"
                    enabled={params.driveEnabled}
                    accent="rose"
                    onToggle={() => onUpdateParam('driveEnabled', !params.driveEnabled)}
                  />
                  <div className="grid grid-cols-3 justify-items-center gap-1 rounded-xl border border-[#22252e] bg-[#0c0d10] px-2 py-4">
                    <FxRotaryKnob
                      label="DRIVE"
                      value={params.driveAmount}
                      min={0}
                      max={1}
                      step={0.01}
                      defaultValue={0.28}
                      displayValue={`${Math.round(params.driveAmount * 100)}%`}
                      accent="rose"
                      size="md"
                      dimmed={!params.driveEnabled}
                      onChange={(v) => onUpdateParam('driveAmount', v)}
                    />
                    <FxRotaryKnob
                      label="TONE"
                      value={params.driveToneHz}
                      min={800}
                      max={7500}
                      step={50}
                      defaultValue={3400}
                      displayValue={`${(params.driveToneHz / 1000).toFixed(1)} kHz`}
                      accent="rose"
                      size="md"
                      dimmed={!params.driveEnabled}
                      onChange={(v) => onUpdateParam('driveToneHz', v)}
                    />
                    <FxRotaryKnob
                      label="LEVEL"
                      value={params.driveLevel}
                      min={0}
                      max={1.5}
                      step={0.02}
                      defaultValue={1.0}
                      displayValue={`${Math.round(params.driveLevel * 100)}%`}
                      accent="rose"
                      size="md"
                      dimmed={!params.driveEnabled}
                      onChange={(v) => onUpdateParam('driveLevel', v)}
                    />
                  </div>

                  <ModuleToggle
                    label="Radio / Megaphone / Lo-Fi Filter"
                    enabled={params.radioEnabled}
                    accent="amber"
                    onToggle={() => onUpdateParam('radioEnabled', !params.radioEnabled)}
                  />
                  <div className="grid grid-cols-2 gap-2">
                    {RADIO_MODES.map((m) => {
                      const active = params.radioMode === m.id;
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => onUpdateParam('radioMode', m.id)}
                          className={`rounded-lg border px-2.5 py-2.5 text-left transition-colors ${
                            active
                              ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                              : 'border-[#282b33] bg-[#0d0e11] text-[#b4bac4] hover:border-[#3e4350]'
                          }`}
                        >
                          <div className="text-xs font-bold">{m.label}</div>
                          <div className="mt-0.5 text-[10px] opacity-80">{m.desc}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* TAB 8: VOCODER */}
              {activeTab === 'vocoder' && (
                <div className="space-y-3">
                  <ModuleToggle
                    label="Vocoder (เสียงหุ่นยนต์ / Synth)"
                    enabled={params.vocoderEnabled}
                    accent="violet"
                    onToggle={() => onUpdateParam('vocoderEnabled', !params.vocoderEnabled)}
                  />
                  <div className="grid grid-cols-3 justify-items-center gap-1 rounded-xl border border-[#22252e] bg-[#0c0d10] px-2 py-5">
                    <FxRotaryKnob
                      label="ROBOT TONE"
                      value={params.robotToneHz}
                      min={75}
                      max={260}
                      step={1}
                      defaultValue={130}
                      displayValue={`${Math.round(params.robotToneHz)} Hz`}
                      accent="violet"
                      size="md"
                      dimmed={!params.vocoderEnabled}
                      onChange={(v) => onUpdateParam('robotToneHz', v)}
                    />
                    <FxRotaryKnob
                      label="SYNTH MIX"
                      value={params.synthMix}
                      min={0}
                      max={1}
                      step={0.01}
                      defaultValue={0.5}
                      displayValue={`${Math.round(params.synthMix * 100)}%`}
                      accent="violet"
                      size="md"
                      dimmed={!params.vocoderEnabled}
                      onChange={(v) => onUpdateParam('synthMix', v)}
                    />
                    <FxRotaryKnob
                      label="FORMANT"
                      value={params.formantShift}
                      min={0.5}
                      max={1.8}
                      step={0.02}
                      defaultValue={1.0}
                      displayValue={`${params.formantShift.toFixed(2)}x`}
                      accent="violet"
                      size="md"
                      dimmed={!params.vocoderEnabled}
                      onChange={(v) => onUpdateParam('formantShift', v)}
                    />
                  </div>
                </div>
              )}

              {/* Save / Reset Actions */}
              <div className="grid grid-cols-2 gap-2.5 border-t border-[#23262e] pt-3">
                <button
                  type="button"
                  onClick={onResetPreset}
                  className="flex h-10 items-center justify-center gap-1.5 rounded-xl border border-[#30343f] bg-[#1a1c22] text-xs font-semibold text-[#c5cbd5] hover:text-white"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  {isGuitar ? `รีเซ็ต ${channelCode}` : 'รีเซ็ตค่าโรงงาน'}
                </button>
                <button
                  type="button"
                  onClick={onSavePreset}
                  className={`flex h-10 items-center justify-center gap-1.5 rounded-xl border text-xs font-bold transition-colors ${
                    isGuitar
                      ? guitarChannel === 'B'
                        ? 'border-orange-400/70 bg-orange-500/20 text-orange-200 hover:bg-orange-500/30'
                        : 'border-sky-400/70 bg-sky-500/20 text-sky-200 hover:bg-sky-500/30'
                      : 'border-emerald-400/60 bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30'
                  }`}
                >
                  <Save className="h-3.5 w-3.5" />
                  {isGuitar ? `บันทึก ${channelCode}` : `บันทึก Preset ${activePreset.code}`}
                </button>
              </div>
            </div>
          )}

          {/* 4. USB AUDIO & MIC SHEET */}
          {activeSheet === 'usb' && (
            <div className="space-y-4">
              {/* Mic Device Select */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="usb-device-select"
                    className="flex items-center gap-1.5 font-mono text-[10px] font-bold tracking-[0.12em] text-[#9ea5b1]"
                  >
                    <Usb className="h-3.5 w-3.5" />
                    INPUT / USB INTERFACE
                  </label>
                  <button
                    type="button"
                    onClick={onRefreshDevices}
                    className="text-[11px] font-semibold text-emerald-400 hover:text-emerald-300"
                  >
                    รีเฟรช
                  </button>
                </div>
                <select
                  id="usb-device-select"
                  value={selectedDeviceId}
                  onChange={(e) => onSelectDevice(e.target.value)}
                  className="h-10 w-full rounded-lg border border-[#2f333c] bg-[#0b0c0e] px-3 text-xs text-white focus:border-emerald-400 focus:outline-none"
                >
                  <option value="">ไมโครโฟนเริ่มต้นของเครื่อง</option>
                  {devices.map((d) => (
                    <option key={d.deviceId} value={d.deviceId}>
                      {d.isUsb ? '[USB] ' : ''}
                      {d.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={onToggleMic}
                  className={`flex h-11 items-center justify-center gap-2 rounded-xl border text-xs font-bold transition-colors ${
                    micActive
                      ? 'border-emerald-400 bg-emerald-500/20 text-emerald-300'
                      : 'border-[#353944] bg-[#1b1d24] text-white hover:border-[#4b5160]'
                  }`}
                >
                  {micActive ? <Mic className="h-4 w-4" /> : <MicOff className="h-4 w-4" />}
                  {micActive ? 'MIC ON AIR' : 'เปิดไมโครโฟน'}
                </button>
                <button
                  type="button"
                  onClick={onTriggerTest}
                  className="flex h-11 items-center justify-center gap-2 rounded-xl border border-[#353944] bg-[#1b1d24] text-xs font-bold text-white hover:border-[#4b5160]"
                >
                  <Volume2 className="h-4 w-4" />
                  ทดสอบเสียงร้อง
                </button>
              </div>

              {micError && (
                <div className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-red-300">
                  {micError}
                </div>
              )}

              {/* Readout Row */}
              <div className="grid grid-cols-4 gap-2 rounded-xl border border-[#24272f] bg-[#0b0c0e] p-2.5 text-center">
                <div>
                  <div className="font-mono text-[9px] tracking-widest text-[#7f8694]">RATE</div>
                  <div className="mt-0.5 font-mono text-xs font-bold tabular-nums text-white">
                    {(meters.sampleRate / 1000).toFixed(0)} kHz
                  </div>
                </div>
                <div>
                  <div className="font-mono text-[9px] tracking-widest text-[#7f8694]">LATENCY</div>
                  <div className="mt-0.5 font-mono text-xs font-bold tabular-nums text-white">
                    {meters.latencyMs > 0 ? `${meters.latencyMs.toFixed(1)} ms` : '--'}
                  </div>
                </div>
                <div>
                  <div className="font-mono text-[9px] tracking-widest text-[#7f8694]">GATE</div>
                  <div
                    className={`mt-0.5 font-mono text-xs font-bold ${
                      !params.gateEnabled
                        ? 'text-[#7f8694]'
                        : meters.gateOpen
                        ? 'text-emerald-400'
                        : 'text-amber-400'
                    }`}
                  >
                    {!params.gateEnabled ? 'OFF' : meters.gateOpen ? 'OPEN' : 'CUT'}
                  </div>
                </div>
                <div>
                  <div className="font-mono text-[9px] tracking-widest text-[#7f8694]">MIC</div>
                  <div className="mt-0.5 flex items-center justify-center gap-1 font-mono text-xs font-bold text-white">
                    {micPermission === 'granted' && (
                      <Check className="h-3 w-3 text-emerald-400" />
                    )}
                    <span>
                      {micPermission === 'granted'
                        ? 'OK'
                        : micPermission === 'denied'
                        ? 'DENY'
                        : 'READY'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Compact Peak Meters */}
              <div className="space-y-2 rounded-xl border border-[#24272f] bg-[#0b0c0e] p-3">
                <PeakMeter label="IN" db={meters.inputPeakDb} />
                <PeakMeter
                  label="OUT L"
                  db={meters.outputLeftDb}
                  clipped={meters.clipped}
                  onClearClip={onClearClip}
                />
                <PeakMeter
                  label="OUT R"
                  db={meters.outputRightDb}
                  clipped={meters.clipped}
                  onClearClip={onClearClip}
                />
              </div>
            </div>
          )}

          {/* 5. SETTINGS & CHASSIS / FRAME THEME SHEET */}
          {activeSheet === 'settings' && (
            <div className="space-y-4">
              {/* Prominent User Guide / Help Entry Card */}
              <GuideQuickBadge
                accent={activeThemeDef.swatchAccent}
                onClick={() => onOpenSheet('guide')}
              />

              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Palette className="h-4 w-4 text-amber-300" />
                  <div>
                    <div className="text-xs font-bold tracking-wide text-white">
                      สีตัวเครื่องและกรอบ (Chassis Theme)
                    </div>
                    <div className="text-[10px] text-[#9ea5b1]">
                      แตะเพื่อเปลี่ยนสีทันที · บันทึกค่าถาวรอัตโนมัติ
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                {CHASSIS_THEMES.map((t) => {
                  const selected = chassisTheme === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => onChangeChassisTheme(t.id)}
                      aria-pressed={selected}
                      className={`group flex flex-col overflow-hidden rounded-xl border text-left transition-all ${
                        selected
                          ? 'border-white/80 bg-[#1c1f27] ring-1 ring-white/30'
                          : 'border-[#272b34] bg-[#0d0e12] hover:border-[#444a58]'
                      }`}
                    >
                      {/* Miniature anodized chassis swatch */}
                      <div
                        className="relative flex h-14 w-full items-center justify-between px-3"
                        style={{
                          background: `linear-gradient(180deg, ${t.swatchTop} 0%, ${t.swatchBody} 100%)`,
                          borderBottom: `2px solid ${t.swatchRim}`,
                        }}
                      >
                        {/* Mini knob & OLED mockup */}
                        <span className="h-5 w-5 rounded-full border border-white/50 bg-[radial-gradient(circle_at_30%_30%,#ffffff,#9fa6b2)] shadow-md" />
                        <span className="h-6 w-10 rounded-[3px] border border-white/15 bg-[#050608] shadow-inner" />
                        <span
                          className="h-2.5 w-2.5 rounded-full border border-white/40"
                          style={{
                            backgroundColor: t.swatchAccent,
                            boxShadow: `0 0 8px ${t.swatchAccent}`,
                          }}
                        />
                        {selected && (
                          <span className="absolute top-1.5 right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-white text-[#0a0b0e] shadow">
                            <Check className="h-2.5 w-2.5 stroke-[3]" />
                          </span>
                        )}
                      </div>

                      <div className="p-2.5">
                        <div className="truncate text-[11px] font-bold text-white">
                          {t.thaiName}
                        </div>
                        <div className="mt-0.5 truncate font-mono text-[9px] text-[#9ea5b1]">
                          {t.name}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* RGB Border Light Section */}
              <div className="space-y-3 border-t border-[#23262e] pt-3.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-violet-300" />
                    <div>
                      <div className="text-xs font-bold tracking-wide text-white">
                        RGB Border Light (ไฟเส้นขอบเครื่อง)
                      </div>
                      <div className="text-[10px] text-[#9ea5b1]">
                        ปรับโหมด สี ความสว่าง และจังหวะไฟรอบตัวเครื่อง
                      </div>
                    </div>
                  </div>
                </div>

                {/* Master Power Toggle */}
                <ModuleToggle
                  label="RGB Edge Glow"
                  enabled={rgbConfig.enabled && rgbConfig.preset !== 'off'}
                  accent="violet"
                  statusTag={
                    rgbConfig.enabled && rgbConfig.preset !== 'off'
                      ? rgbConfig.preset.toUpperCase()
                      : 'OFF'
                  }
                  onToggle={() => {
                    const isOn = rgbConfig.enabled && rgbConfig.preset !== 'off';
                    if (isOn) {
                      onChangeRgbConfig({ enabled: false, preset: 'off' });
                    } else {
                      const target: Exclude<RgbPresetId, 'off'> =
                        rgbConfig.lastActivePreset || 'mode';
                      onChangeRgbConfig({ enabled: true, preset: target });
                    }
                  }}
                />

                {/* 6 RGB Presets Grid */}
                <div className="grid grid-cols-3 gap-2">
                  {RGB_PRESETS.map((p) => {
                    const selected =
                      p.id === 'off'
                        ? !rgbConfig.enabled || rgbConfig.preset === 'off'
                        : rgbConfig.enabled && rgbConfig.preset === p.id;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => {
                          if (p.id === 'off') {
                            onChangeRgbConfig({ enabled: false, preset: 'off' });
                          } else {
                            onChangeRgbConfig({
                              enabled: true,
                              preset: p.id,
                              lastActivePreset: p.id,
                            });
                          }
                        }}
                        className={`flex flex-col items-start rounded-xl border px-2.5 py-2 text-left transition-all ${
                          selected
                            ? 'border-violet-400/80 bg-violet-500/15 text-white ring-1 ring-violet-400/30'
                            : 'border-[#272b34] bg-[#0d0e12] text-[#a5acb8] hover:border-[#444a58] hover:text-white'
                        }`}
                      >
                        <span className="font-mono text-[10px] font-bold tracking-wider">
                          {p.short}
                        </span>
                        <span className="mt-0.5 truncate w-full text-[9px] text-[#9ea5b1]">
                          {p.label}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Active preset description */}
                <div className="rounded-lg border border-[#23262e] bg-[#0b0c0f] px-3 py-1.5 text-[10px] text-[#9ea5b1]">
                  {
                    RGB_PRESETS.find(
                      (p) => p.id === (rgbConfig.enabled ? rgbConfig.preset : 'off')
                    )?.desc
                  }
                </div>

                {/* Color Picker & Quick Swatches */}
                <div className="rounded-xl border border-[#24272f] bg-[#0d0e12] p-3">
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] font-bold tracking-wider text-[#d4d9e2]">
                      CUSTOM COLOR
                    </span>
                    <span className="font-mono text-[10px] uppercase tabular-nums text-[#9ea5b1]">
                      {rgbConfig.color}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <label
                      className="relative flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-full border-2 border-white/40 shadow-inner"
                      title="เลือกสี RGB เอง"
                    >
                      <input
                        type="color"
                        value={rgbConfig.color}
                        onChange={(e) => {
                          const nextColor = e.target.value;
                          const nextPreset: Exclude<RgbPresetId, 'off'> =
                            rgbConfig.preset === 'breathing' ||
                            rgbConfig.preset === 'pulse'
                              ? rgbConfig.preset
                              : 'static';
                          onChangeRgbConfig({
                            color: nextColor,
                            enabled: true,
                            preset: nextPreset,
                            lastActivePreset: nextPreset,
                          });
                        }}
                        className="absolute -inset-2 h-12 w-12 cursor-pointer border-0 bg-transparent p-0"
                        aria-label="Custom RGB color picker"
                      />
                    </label>
                    {RGB_QUICK_COLORS.map((swatch) => {
                      const active =
                        rgbConfig.color.toLowerCase() === swatch.hex.toLowerCase();
                      return (
                        <button
                          key={swatch.hex}
                          type="button"
                          title={swatch.name}
                          aria-label={`Color ${swatch.name}`}
                          onClick={() => {
                            const nextPreset: Exclude<RgbPresetId, 'off'> =
                              rgbConfig.preset === 'breathing' ||
                              rgbConfig.preset === 'pulse'
                                ? rgbConfig.preset
                                : 'static';
                            onChangeRgbConfig({
                              color: swatch.hex,
                              enabled: true,
                              preset: nextPreset,
                              lastActivePreset: nextPreset,
                            });
                          }}
                          className={`flex h-7 w-7 items-center justify-center rounded-full border transition-transform active:scale-95 ${
                            active
                              ? 'scale-110 border-white ring-2 ring-white/30'
                              : 'border-white/20 hover:scale-105'
                          }`}
                          style={{
                            backgroundColor: swatch.hex,
                            boxShadow: active ? `0 0 10px ${swatch.hex}` : undefined,
                          }}
                        >
                          {active && <Check className="h-3 w-3 stroke-[3] text-[#0a0b0e]" />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 4 Realistic Rotary Knobs for RGB Parameters */}
                <div className="grid grid-cols-2 gap-3 rounded-xl border border-[#24272f] bg-[#0b0c0f] p-3">
                  <FxRotaryKnob
                    label="BRIGHTNESS"
                    value={rgbConfig.brightness}
                    min={10}
                    max={100}
                    step={1}
                    defaultValue={DEFAULT_RGB_CONFIG.brightness}
                    displayValue={`${Math.round(rgbConfig.brightness)}%`}
                    accent="violet"
                    size="md"
                    dimmed={!rgbConfig.enabled || rgbConfig.preset === 'off'}
                    onChange={(v) => onChangeRgbConfig({ brightness: Math.round(v) })}
                  />
                  <FxRotaryKnob
                    label="SPEED"
                    value={rgbConfig.speed}
                    min={1}
                    max={10}
                    step={1}
                    defaultValue={DEFAULT_RGB_CONFIG.speed}
                    displayValue={`${Math.round(rgbConfig.speed)}`}
                    accent="sky"
                    size="md"
                    dimmed={!rgbConfig.enabled || rgbConfig.preset === 'off'}
                    onChange={(v) => onChangeRgbConfig({ speed: Math.round(v) })}
                  />
                  <FxRotaryKnob
                    label="THICKNESS"
                    value={rgbConfig.thickness}
                    min={1}
                    max={6}
                    step={0.5}
                    defaultValue={DEFAULT_RGB_CONFIG.thickness}
                    displayValue={`${rgbConfig.thickness.toFixed(1)} px`}
                    accent="emerald"
                    size="md"
                    dimmed={!rgbConfig.enabled || rgbConfig.preset === 'off'}
                    onChange={(v) => onChangeRgbConfig({ thickness: v })}
                  />
                  <FxRotaryKnob
                    label="GLOW"
                    value={rgbConfig.glow}
                    min={8}
                    max={48}
                    step={2}
                    defaultValue={DEFAULT_RGB_CONFIG.glow}
                    displayValue={`${Math.round(rgbConfig.glow)} px`}
                    accent="amber"
                    size="md"
                    dimmed={!rgbConfig.enabled || rgbConfig.preset === 'off'}
                    onChange={(v) => onChangeRgbConfig({ glow: Math.round(v) })}
                  />
                </div>

                {/* Audio Reactive Toggle */}
                <ModuleToggle
                  label="Audio Reactive (ไฟขยับตามเสียง/PEAK)"
                  enabled={rgbConfig.audioReactive}
                  accent="emerald"
                  onToggle={() =>
                    onChangeRgbConfig({ audioReactive: !rgbConfig.audioReactive })
                  }
                />
              </div>

              {/* Quick Hardware Shortcuts */}
              <div className="grid grid-cols-2 gap-2.5 border-t border-[#23262e] pt-3">
                <button
                  type="button"
                  onClick={() => onOpenSheet('usb')}
                  className="flex h-10 items-center justify-center gap-1.5 rounded-xl border border-[#30343f] bg-[#171920] text-xs font-semibold text-[#d4d9e2] hover:border-[#4b5160] hover:text-white"
                >
                  <Usb className="h-3.5 w-3.5" />
                  ตั้งค่า USB / Mic
                </button>
                <button
                  type="button"
                  onClick={() => onOpenSheet('edit')}
                  className="flex h-10 items-center justify-center gap-1.5 rounded-xl border border-[#30343f] bg-[#171920] text-xs font-semibold text-[#d4d9e2] hover:border-[#4b5160] hover:text-white"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                  ปรับเสียง EDIT FX
                </button>
              </div>
            </div>
          )}

          {/* 6. USER GUIDE / HELP SHEET */}
          {activeSheet === 'guide' && (
            <UserGuideView
              chassisTheme={chassisTheme}
              onBackToSettings={() => onOpenSheet('settings')}
            />
          )}
        </div>
      </div>
    </div>
  );
};
