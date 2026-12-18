import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  GUITAR_PRESETS_DUAL,
  VOCAL_PRESETS,
  type AppMode,
  type AudioDeviceInfo,
  type GuitarChannel,
  type GuitarPresetDual,
  type MeterSnapshot,
  type PresetDefinition,
  type VocalFxParams,
} from './types/vocalFx';
import {
  CHASSIS_THEMES,
  DEFAULT_CHASSIS_THEME,
  type ChassisThemeId,
} from './types/theme';
import {
  DEFAULT_RGB_CONFIG,
  RGB_PRESETS,
  type RgbConfig,
  type RgbPresetId,
} from './types/rgb';
import { VocalFxEngine } from './audio/vocalFxEngine';
import { Vx5PedalView, type ActiveSheet } from './components/Vx5PedalView';
import { PedalSheets } from './components/PedalSheets';

const STORAGE_KEY = 'tk_vocal_fx_vx5_v3';

interface StoredState {
  mode?: AppMode;
  chassisTheme?: ChassisThemeId;
  rgbConfig?: Partial<RgbConfig>;
  currentPresetIndex?: number;
  guitarPresetIndex?: number;
  guitarChannel?: GuitarChannel;
  selectedDeviceId?: string;
  presetParams?: Record<string, VocalFxParams>;
  guitarDualParams?: Record<string, { A?: VocalFxParams; B?: VocalFxParams }>;
}

const INITIAL_METERS: MeterSnapshot = {
  inputPeakDb: -60,
  outputLeftDb: -60,
  outputRightDb: -60,
  clipped: false,
  gateOpen: true,
  latencyMs: 0,
  sampleRate: 48000,
  tuner: {
    note: '--',
    octave: null,
    frequencyHz: 0,
    cents: 0,
    inTune: false,
  },
};

function mergeVocalBank(
  base: PresetDefinition[],
  savedMap?: Record<string, VocalFxParams>
): PresetDefinition[] {
  return base.map((p) => {
    const saved = savedMap?.[p.code];
    if (!saved) return { ...p, params: { ...p.params } };
    return {
      ...p,
      params: {
        ...p.params,
        ...saved,
      },
    };
  });
}

function mergeGuitarDualBank(
  base: GuitarPresetDual[],
  savedMap?: Record<string, { A?: VocalFxParams; B?: VocalFxParams }>
): GuitarPresetDual[] {
  return base.map((dp) => {
    const saved = savedMap?.[dp.code];
    return {
      ...dp,
      slotA: {
        ...dp.slotA,
        params: saved?.A
          ? { ...dp.slotA.params, ...saved.A }
          : { ...dp.slotA.params },
      },
      slotB: {
        ...dp.slotB,
        params: saved?.B
          ? { ...dp.slotB.params, ...saved.B }
          : { ...dp.slotB.params },
      },
    };
  });
}

function cloneGuitarDualBank(bank: GuitarPresetDual[]): GuitarPresetDual[] {
  return bank.map((dp) => ({
    ...dp,
    slotA: { ...dp.slotA, params: { ...dp.slotA.params } },
    slotB: { ...dp.slotB, params: { ...dp.slotB.params } },
  }));
}

function getSlotParams(dual: GuitarPresetDual, ch: GuitarChannel): VocalFxParams {
  return ch === 'B' ? dual.slotB.params : dual.slotA.params;
}

function getSlotLabel(dual: GuitarPresetDual, ch: GuitarChannel): string {
  return ch === 'B' ? dual.slotB.label : dual.slotA.label;
}

function sanitizeRgbConfig(saved?: Partial<RgbConfig>): RgbConfig {
  if (!saved) return { ...DEFAULT_RGB_CONFIG };
  const validPreset = RGB_PRESETS.some((p) => p.id === saved.preset)
    ? (saved.preset as RgbPresetId)
    : DEFAULT_RGB_CONFIG.preset;
  const activeIds = RGB_PRESETS.filter(
    (p): p is (typeof RGB_PRESETS)[number] & { id: Exclude<RgbPresetId, 'off'> } =>
      p.id !== 'off'
  ).map((p) => p.id);
  const validLast: Exclude<RgbPresetId, 'off'> =
    saved.lastActivePreset && activeIds.includes(saved.lastActivePreset)
      ? saved.lastActivePreset
      : validPreset !== 'off'
      ? validPreset
      : DEFAULT_RGB_CONFIG.lastActivePreset;
  const clamp = (n: unknown, min: number, max: number, fallback: number) =>
    typeof n === 'number' && Number.isFinite(n)
      ? Math.min(max, Math.max(min, n))
      : fallback;
  const color =
    typeof saved.color === 'string' && /^#[0-9a-fA-F]{6}$/.test(saved.color)
      ? saved.color
      : DEFAULT_RGB_CONFIG.color;
  return {
    enabled:
      typeof saved.enabled === 'boolean'
        ? saved.enabled
        : validPreset !== 'off',
    preset: validPreset,
    lastActivePreset: validLast,
    color,
    brightness: clamp(saved.brightness, 10, 100, DEFAULT_RGB_CONFIG.brightness),
    speed: clamp(saved.speed, 1, 10, DEFAULT_RGB_CONFIG.speed),
    thickness: clamp(saved.thickness, 1, 6, DEFAULT_RGB_CONFIG.thickness),
    glow: clamp(saved.glow, 8, 48, DEFAULT_RGB_CONFIG.glow),
    audioReactive:
      typeof saved.audioReactive === 'boolean'
        ? saved.audioReactive
        : DEFAULT_RGB_CONFIG.audioReactive,
  };
}

function loadInitialState(): {
  mode: AppMode;
  chassisTheme: ChassisThemeId;
  rgbConfig: RgbConfig;
  vocalPresets: PresetDefinition[];
  guitarDualPresets: GuitarPresetDual[];
  vocalIndex: number;
  guitarIndex: number;
  guitarChannel: GuitarChannel;
  initialDeviceId: string;
} {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        mode: 'vocal',
        chassisTheme: DEFAULT_CHASSIS_THEME,
        rgbConfig: { ...DEFAULT_RGB_CONFIG },
        vocalPresets: mergeVocalBank(VOCAL_PRESETS),
        guitarDualPresets: mergeGuitarDualBank(GUITAR_PRESETS_DUAL),
        vocalIndex: 0,
        guitarIndex: 0,
        guitarChannel: 'A',
        initialDeviceId: '',
      };
    }
    const parsed = JSON.parse(raw) as StoredState;
    const vocalPresets = mergeVocalBank(VOCAL_PRESETS, parsed.presetParams);
    const guitarDualPresets = mergeGuitarDualBank(
      GUITAR_PRESETS_DUAL,
      parsed.guitarDualParams
    );
    const vocalIndex =
      typeof parsed.currentPresetIndex === 'number' &&
      parsed.currentPresetIndex >= 0 &&
      parsed.currentPresetIndex < vocalPresets.length
        ? parsed.currentPresetIndex
        : 0;
    const guitarIndex =
      typeof parsed.guitarPresetIndex === 'number' &&
      parsed.guitarPresetIndex >= 0 &&
      parsed.guitarPresetIndex < guitarDualPresets.length
        ? parsed.guitarPresetIndex
        : 0;
    const guitarChannel: GuitarChannel = parsed.guitarChannel === 'B' ? 'B' : 'A';
    const validTheme = CHASSIS_THEMES.some((t) => t.id === parsed.chassisTheme)
      ? (parsed.chassisTheme as ChassisThemeId)
      : DEFAULT_CHASSIS_THEME;
    return {
      mode: parsed.mode === 'guitar' ? 'guitar' : 'vocal',
      chassisTheme: validTheme,
      rgbConfig: sanitizeRgbConfig(parsed.rgbConfig),
      vocalPresets,
      guitarDualPresets,
      vocalIndex,
      guitarIndex,
      guitarChannel,
      initialDeviceId:
        typeof parsed.selectedDeviceId === 'string' ? parsed.selectedDeviceId : '',
    };
  } catch {
    return {
      mode: 'vocal',
      chassisTheme: DEFAULT_CHASSIS_THEME,
      rgbConfig: { ...DEFAULT_RGB_CONFIG },
      vocalPresets: mergeVocalBank(VOCAL_PRESETS),
      guitarDualPresets: mergeGuitarDualBank(GUITAR_PRESETS_DUAL),
      vocalIndex: 0,
      guitarIndex: 0,
      guitarChannel: 'A',
      initialDeviceId: '',
    };
  }
}

function paramsEqual(a: VocalFxParams, b: VocalFxParams): boolean {
  const keys = Object.keys(a) as (keyof VocalFxParams)[];
  for (const k of keys) {
    if (a[k] !== b[k]) return false;
  }
  return true;
}

export function App() {
  const initialData = useMemo(() => loadInitialState(), []);

  const [mode, setMode] = useState<AppMode>(initialData.mode);
  const [chassisTheme, setChassisTheme] = useState<ChassisThemeId>(
    initialData.chassisTheme
  );
  const [rgbConfig, setRgbConfig] = useState<RgbConfig>(initialData.rgbConfig);
  const [vocalPresets, setVocalPresets] = useState<PresetDefinition[]>(
    initialData.vocalPresets
  );
  // Saved (persisted) Guitar Mode A / Mode B slots
  const [guitarDualPresets, setGuitarDualPresets] = useState<GuitarPresetDual[]>(
    initialData.guitarDualPresets
  );
  // Unsaved in-memory working buffer for A/B toggling while dialing in EDIT FX
  const [guitarDrafts, setGuitarDrafts] = useState<GuitarPresetDual[]>(() =>
    cloneGuitarDualBank(initialData.guitarDualPresets)
  );
  const [vocalIndex, setVocalIndex] = useState<number>(initialData.vocalIndex);
  const [guitarIndex, setGuitarIndex] = useState<number>(initialData.guitarIndex);
  const [guitarChannel, setGuitarChannel] = useState<GuitarChannel>(
    initialData.guitarChannel
  );

  const [params, setParams] = useState<VocalFxParams>(() => {
    if (initialData.mode === 'guitar') {
      const dual = initialData.guitarDualPresets[initialData.guitarIndex];
      return { ...getSlotParams(dual, initialData.guitarChannel) };
    }
    return { ...initialData.vocalPresets[initialData.vocalIndex].params };
  });

  const [tunerActive, setTunerActive] = useState(false);
  const [appEnabled, setAppEnabled] = useState(true);
  const [abSnapshot, setAbSnapshot] = useState<VocalFxParams | null>(null);
  const [abActive, setAbActive] = useState<'A' | 'B'>('A');
  const [oledToast, setOledToast] = useState<string | null>(null);
  const [activeSheet, setActiveSheet] = useState<ActiveSheet>('none');

  const [devices, setDevices] = useState<AudioDeviceInfo[]>([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>(
    initialData.initialDeviceId
  );
  const [micActive, setMicActive] = useState(false);
  const [micPermission, setMicPermission] = useState<'idle' | 'granted' | 'denied'>(
    'idle'
  );
  const [micError, setMicError] = useState<string | null>(null);
  const [meters, setMeters] = useState<MeterSnapshot>(INITIAL_METERS);

  const engineRef = useRef<VocalFxEngine | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const tunerActiveRef = useRef(false);
  tunerActiveRef.current = tunerActive;

  if (!engineRef.current) {
    engineRef.current = new VocalFxEngine();
  }

  // Derive standard PresetDefinition view for Guitar bank using active channel
  const guitarViewPresets = useMemo<PresetDefinition[]>(
    () =>
      guitarDualPresets.map((dp) => ({
        index: dp.index,
        code: dp.code,
        name: dp.name,
        description: dp.description,
        params: getSlotParams(dp, guitarChannel),
      })),
    [guitarDualPresets, guitarChannel]
  );

  const presets = mode === 'guitar' ? guitarViewPresets : vocalPresets;
  const currentPresetIndex = mode === 'guitar' ? guitarIndex : vocalIndex;
  const activeGuitarDual = guitarDualPresets[guitarIndex];
  const guitarSlotLabel = getSlotLabel(activeGuitarDual, guitarChannel);

  const showToast = useCallback((text: string) => {
    setOledToast(text);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setOledToast(null);
      toastTimerRef.current = null;
    }, 1150);
  }, []);

  // Persist Vocal + independent Guitar Mode A / Mode B slots
  useEffect(() => {
    try {
      const presetParams: Record<string, VocalFxParams> = {};
      for (const p of vocalPresets) {
        presetParams[p.code] = p.params;
      }
      const guitarDualParams: Record<string, { A: VocalFxParams; B: VocalFxParams }> = {};
      for (const dp of guitarDualPresets) {
        guitarDualParams[dp.code] = {
          A: dp.slotA.params,
          B: dp.slotB.params,
        };
      }
      const payload: StoredState = {
        mode,
        chassisTheme,
        rgbConfig,
        currentPresetIndex: vocalIndex,
        guitarPresetIndex: guitarIndex,
        guitarChannel,
        selectedDeviceId,
        presetParams,
        guitarDualParams,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // ignore quota errors
    }
  }, [
    mode,
    chassisTheme,
    rgbConfig,
    vocalPresets,
    guitarDualPresets,
    vocalIndex,
    guitarIndex,
    guitarChannel,
    selectedDeviceId,
  ]);

  // Apply params & mute state to live DSP engine
  useEffect(() => {
    engineRef.current?.applyParams(params);
  }, [params]);

  useEffect(() => {
    engineRef.current?.setTunerMuted(tunerActive, params);
  }, [tunerActive, params]);

  useEffect(() => {
    engineRef.current?.setPowerEnabled(appEnabled, params);
  }, [appEnabled, params]);

  const refreshDevices = useCallback(async () => {
    if (!engineRef.current) return;
    const list = await engineRef.current.listInputDevices();
    setDevices(list);
  }, []);

  // Device hot-plug & cleanup
  useEffect(() => {
    refreshDevices();
    const md = navigator.mediaDevices;
    const onChange = () => {
      refreshDevices();
    };
    md?.addEventListener?.('devicechange', onChange);

    return () => {
      md?.removeEventListener?.('devicechange', onChange);
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
      engineRef.current?.dispose();
      engineRef.current = null;
    };
  }, [refreshDevices]);

  // Poll meters (~30 fps) — run pitch detector only while Tuner is open
  useEffect(() => {
    let rafId = 0;
    let lastTick = 0;
    const loop = (t: number) => {
      if (t - lastTick >= 33) {
        lastTick = t;
        const engine = engineRef.current;
        if (engine) {
          setMeters(engine.getMeters(tunerActiveRef.current));
        }
      }
      rafId = window.requestAnimationFrame(loop);
    };
    rafId = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const handleUpdateParam = useCallback(
    <K extends keyof VocalFxParams>(key: K, value: VocalFxParams[K]) => {
      setParams((prev) => {
        const next = { ...prev, [key]: value };
        if (mode === 'guitar') {
          setGuitarDrafts((draftPrev) =>
            draftPrev.map((dp, idx) => {
              if (idx !== guitarIndex) return dp;
              return guitarChannel === 'B'
                ? { ...dp, slotB: { ...dp.slotB, params: next } }
                : { ...dp, slotA: { ...dp.slotA, params: next } };
            })
          );
        }
        return next;
      });
    },
    [mode, guitarIndex, guitarChannel]
  );

  const handleSwitchGuitarChannel = useCallback(
    (nextCh: GuitarChannel) => {
      if (nextCh === guitarChannel) return;
      const dual = guitarDrafts[guitarIndex];
      const targetParams = getSlotParams(dual, nextCh);
      const slotName = getSlotLabel(dual, nextCh);
      const volPct = Math.round((targetParams.volume / 10) * 100);
      setGuitarChannel(nextCh);
      setParams({ ...targetParams });
      showToast(`${nextCh} · ${slotName} ${volPct}%`);
    },
    [guitarChannel, guitarDrafts, guitarIndex, showToast]
  );

  const handleChangeMode = useCallback(
    (nextMode: AppMode) => {
      if (nextMode === mode) return;
      setTunerActive(false);
      setMode(nextMode);
      if (nextMode === 'guitar') {
        const dual = guitarDrafts[guitarIndex];
        setParams({ ...getSlotParams(dual, guitarChannel) });
        showToast(`GUITAR · ${dual.code}-${guitarChannel}`);
      } else {
        setParams({ ...vocalPresets[vocalIndex].params });
        setAbActive('A');
        setAbSnapshot(null);
        showToast('VOCAL MODE');
      }
    },
    [mode, guitarDrafts, guitarIndex, guitarChannel, vocalPresets, vocalIndex, showToast]
  );

  const handleSelectGuitarPresetSlot = useCallback(
    (index: number, ch: GuitarChannel) => {
      const wrapped =
        ((index % guitarDualPresets.length) + guitarDualPresets.length) %
        guitarDualPresets.length;
      const dual = guitarDrafts[wrapped];
      const nextParams = getSlotParams(dual, ch);
      setGuitarIndex(wrapped);
      setGuitarChannel(ch);
      setParams({ ...nextParams });
      setAbActive('A');
      setAbSnapshot(null);
      showToast(`${dual.code}-${ch} ${getSlotLabel(dual, ch).toUpperCase()}`);
    },
    [guitarDualPresets.length, guitarDrafts, showToast]
  );

  const handleSelectPresetIndex = useCallback(
    (index: number) => {
      if (mode === 'guitar') {
        // Switching Guitar preset resets cleanly to Mode A (Rhythm level) for safe live transitions
        handleSelectGuitarPresetSlot(index, 'A');
        return;
      }
      const wrapped =
        ((index % vocalPresets.length) + vocalPresets.length) % vocalPresets.length;
      setVocalIndex(wrapped);
      setParams({ ...vocalPresets[wrapped].params });
      setAbActive('A');
      setAbSnapshot(null);
    },
    [mode, handleSelectGuitarPresetSlot, vocalPresets]
  );

  const handleStepPreset = useCallback(
    (delta: number) => {
      handleSelectPresetIndex(currentPresetIndex + delta);
    },
    [currentPresetIndex, handleSelectPresetIndex]
  );

  const handleToggleTalk = useCallback(() => {
    setParams((prev) => {
      const nextTalk = !prev.talkMode;
      showToast(nextTalk ? 'TALK ON' : 'TALK OFF');
      return { ...prev, talkMode: nextTalk };
    });
  }, [showToast]);

  const handleToggleTuner = useCallback(async () => {
    const next = !tunerActive;
    setTunerActive(next);
    if (next && !micActive && engineRef.current) {
      try {
        setMicError(null);
        await engineRef.current.startMic(selectedDeviceId || undefined, params);
        engineRef.current.setTunerMuted(true, params);
        setMicActive(true);
        setMicPermission('granted');
        await refreshDevices();
      } catch {
        setMicPermission('denied');
      }
    }
  }, [tunerActive, micActive, selectedDeviceId, params, refreshDevices]);

  const handlePlayRefNote = useCallback(
    async (freqHz: number) => {
      try {
        await engineRef.current?.playReferenceNote(freqHz, params);
      } catch {
        // ignore audio policy failure
      }
    },
    [params]
  );

  const handleToggleAb = useCallback(() => {
    if (mode === 'guitar') {
      const nextCh: GuitarChannel = guitarChannel === 'A' ? 'B' : 'A';
      handleSwitchGuitarChannel(nextCh);
      return;
    }
    if (!abSnapshot) {
      const savedPreset = vocalPresets[vocalIndex].params;
      const compareTarget = paramsEqual(params, savedPreset)
        ? { ...VOCAL_PRESETS[vocalIndex].params }
        : { ...savedPreset };
      setAbSnapshot({ ...params });
      setParams(compareTarget);
      setAbActive('B');
      showToast('A/B · B');
    } else {
      const current = { ...params };
      setParams(abSnapshot);
      setAbSnapshot(current);
      const nextSlot = abActive === 'A' ? 'B' : 'A';
      setAbActive(nextSlot);
      showToast(`A/B · ${nextSlot}`);
    }
  }, [
    mode,
    guitarChannel,
    handleSwitchGuitarChannel,
    abSnapshot,
    abActive,
    params,
    vocalPresets,
    vocalIndex,
    showToast,
  ]);

  const handleSavePreset = useCallback(() => {
    if (mode === 'guitar') {
      const dual = guitarDualPresets[guitarIndex];
      const saveSlot = (bank: GuitarPresetDual[]) =>
        bank.map((dp, idx) => {
          if (idx !== guitarIndex) return dp;
          return guitarChannel === 'B'
            ? { ...dp, slotB: { ...dp.slotB, params: { ...params } } }
            : { ...dp, slotA: { ...dp.slotA, params: { ...params } } };
        });
      setGuitarDualPresets(saveSlot);
      setGuitarDrafts(saveSlot);
      showToast(`SAVED ${dual.code}-${guitarChannel}`);
      return;
    }
    const code = vocalPresets[vocalIndex].code;
    setVocalPresets((prev) =>
      prev.map((p, idx) => (idx === vocalIndex ? { ...p, params: { ...params } } : p))
    );
    setAbSnapshot(null);
    setAbActive('A');
    showToast(`SAVED ${code}`);
  }, [mode, guitarDualPresets, guitarIndex, guitarChannel, vocalPresets, vocalIndex, params, showToast]);

  const handleResetPreset = useCallback(() => {
    if (mode === 'guitar') {
      const factoryDual = GUITAR_PRESETS_DUAL[guitarIndex];
      const factoryParams = { ...getSlotParams(factoryDual, guitarChannel) };
      const resetSlot = (bank: GuitarPresetDual[]) =>
        bank.map((dp, idx) => {
          if (idx !== guitarIndex) return dp;
          return guitarChannel === 'B'
            ? { ...dp, slotB: { ...dp.slotB, params: { ...factoryParams } } }
            : { ...dp, slotA: { ...dp.slotA, params: { ...factoryParams } } };
        });
      setGuitarDualPresets(resetSlot);
      setGuitarDrafts(resetSlot);
      setParams(factoryParams);
      showToast(`RESET ${factoryDual.code}-${guitarChannel}`);
      return;
    }
    const factory = VOCAL_PRESETS[vocalIndex];
    setVocalPresets((prev) =>
      prev.map((p, idx) =>
        idx === vocalIndex ? { ...p, params: { ...factory.params } } : p
      )
    );
    setParams({ ...factory.params });
    setAbSnapshot(null);
    setAbActive('A');
    showToast(`RESET ${factory.code}`);
  }, [mode, guitarIndex, guitarChannel, vocalIndex, showToast]);

  const handleToggleMic = useCallback(async () => {
    const engine = engineRef.current;
    if (!engine) return;
    if (micActive) {
      engine.stopMic();
      setMicActive(false);
      setMicError(null);
      showToast('IN OFF');
      return;
    }
    try {
      setMicError(null);
      await engine.startMic(selectedDeviceId || undefined, params);
      setMicActive(true);
      setMicPermission('granted');
      showToast('ON AIR');
      await refreshDevices();
    } catch (err) {
      setMicActive(false);
      setMicPermission('denied');
      const msg =
        err instanceof Error && err.name === 'NotAllowedError'
          ? 'ไม่ได้รับสิทธิ์ใช้งานไมโครโฟน/อินพุต กรุณาอนุญาตการเข้าถึงในเบราว์เซอร์'
          : 'ไม่สามารถเปิดไมโครโฟนหรือ USB Audio Interface ได้';
      setMicError(msg);
      setActiveSheet('usb');
    }
  }, [micActive, selectedDeviceId, params, refreshDevices, showToast]);

  const handleSelectDevice = useCallback(
    async (id: string) => {
      setSelectedDeviceId(id);
      if (micActive && engineRef.current) {
        try {
          setMicError(null);
          await engineRef.current.startMic(id || undefined, params);
        } catch {
          setMicActive(false);
          setMicError('สลับอุปกรณ์ไม่สำเร็จ กรุณาตรวจสอบการเชื่อมต่อ USB');
        }
      }
    },
    [micActive, params]
  );

  const handleTriggerTest = useCallback(async () => {
    if (!engineRef.current) return;
    if (!appEnabled) {
      showToast('POWER OFF');
      return;
    }
    if (tunerActive) {
      setTunerActive(false);
    }
    try {
      await engineRef.current.triggerVocalTest(params, mode);
    } catch {
      setMicError('ไม่สามารถเล่นเสียงทดสอบได้');
    }
  }, [appEnabled, params, mode, tunerActive, showToast]);

  const handleTogglePower = useCallback(() => {
    setAppEnabled((prev) => {
      const next = !prev;
      if (!next) {
        setTunerActive(false);
        showToast('POWER OFF');
      } else {
        showToast('POWER ON');
      }
      return next;
    });
  }, [showToast]);

  const handleClearClip = useCallback(() => {
    engineRef.current?.clearClip();
  }, []);

  const handleUpdateRgb = useCallback((patch: Partial<RgbConfig>) => {
    setRgbConfig((prev) => ({
      ...prev,
      ...patch,
      lastActivePreset:
        patch.lastActivePreset
          ? patch.lastActivePreset
          : patch.preset && patch.preset !== 'off'
          ? patch.preset
          : prev.lastActivePreset,
    }));
  }, []);

  const handleToggleRgb = useCallback(() => {
    setRgbConfig((prev) => {
      const isOn = prev.enabled && prev.preset !== 'off';
      if (isOn) {
        const keepPreset: Exclude<RgbPresetId, 'off'> =
          prev.preset !== 'off' ? prev.preset : prev.lastActivePreset;
        showToast('RGB OFF');
        return {
          ...prev,
          enabled: false,
          preset: 'off',
          lastActivePreset: keepPreset,
        };
      }
      const nextPreset: Exclude<RgbPresetId, 'off'> = prev.lastActivePreset || 'mode';
      const meta = RGB_PRESETS.find((p) => p.id === nextPreset);
      showToast(`RGB · ${meta?.short ?? 'ON'}`);
      return {
        ...prev,
        enabled: true,
        preset: nextPreset,
        lastActivePreset: nextPreset,
      };
    });
  }, [showToast]);

  const handleCycleRgbPreset = useCallback(() => {
    setRgbConfig((prev) => {
      const currentId: RgbPresetId = prev.enabled ? prev.preset : 'off';
      const idx = RGB_PRESETS.findIndex((p) => p.id === currentId);
      const nextMeta = RGB_PRESETS[(idx + 1) % RGB_PRESETS.length];
      showToast(`RGB · ${nextMeta.short}`);
      if (nextMeta.id === 'off') {
        return {
          ...prev,
          enabled: false,
          preset: 'off',
        };
      }
      return {
        ...prev,
        enabled: true,
        preset: nextMeta.id,
        lastActivePreset: nextMeta.id,
      };
    });
  }, [showToast]);

  const handleOpenRgbSettings = useCallback(() => {
    setActiveSheet('settings');
  }, []);

  const currentPreset = presets[currentPresetIndex];
  const savedCompareParams =
    mode === 'guitar'
      ? getSlotParams(guitarDualPresets[guitarIndex], guitarChannel)
      : vocalPresets[vocalIndex].params;
  const isModified = !paramsEqual(params, savedCompareParams);

  return (
    <div className="min-h-[100dvh] w-full bg-[#07080a]">
      <Vx5PedalView
        mode={mode}
        appEnabled={appEnabled}
        chassisTheme={chassisTheme}
        rgbConfig={rgbConfig}
        guitarChannel={guitarChannel}
        guitarSlotLabel={guitarSlotLabel}
        tunerActive={tunerActive}
        preset={currentPreset}
        presetCount={presets.length}
        presetIndex={currentPresetIndex}
        params={params}
        meters={meters}
        micActive={micActive}
        isModified={isModified}
        abActive={mode === 'guitar' ? guitarChannel : abActive}
        hasAbCompare={mode === 'guitar' ? true : abSnapshot !== null}
        oledToast={oledToast}
        onChangeMode={handleChangeMode}
        onToggleTuner={handleToggleTuner}
        onPlayRefNote={handlePlayRefNote}
        onUpdateParam={handleUpdateParam}
        onSelectPresetIndex={handleSelectPresetIndex}
        onStepPreset={handleStepPreset}
        onToggleTalk={handleToggleTalk}
        onToggleAb={handleToggleAb}
        onSavePreset={handleSavePreset}
        onOpenSheet={setActiveSheet}
        onToggleMic={handleToggleMic}
        onTriggerTest={handleTriggerTest}
        onClearClip={handleClearClip}
        onToggleRgb={handleToggleRgb}
        onCycleRgbPreset={handleCycleRgbPreset}
        onOpenRgbSettings={handleOpenRgbSettings}
        onTogglePower={handleTogglePower}
      />

      <PedalSheets
        mode={mode}
        chassisTheme={chassisTheme}
        rgbConfig={rgbConfig}
        guitarChannel={guitarChannel}
        guitarDualPresets={guitarDrafts}
        activeSheet={activeSheet}
        presets={presets}
        currentPresetIndex={currentPresetIndex}
        params={params}
        devices={devices}
        selectedDeviceId={selectedDeviceId}
        micActive={micActive}
        micPermission={micPermission}
        micError={micError}
        meters={meters}
        onClose={() => setActiveSheet('none')}
        onSelectPreset={handleSelectPresetIndex}
        onChangeChassisTheme={setChassisTheme}
        onChangeRgbConfig={handleUpdateRgb}
        onSelectGuitarChannel={handleSwitchGuitarChannel}
        onSelectGuitarPresetSlot={handleSelectGuitarPresetSlot}
        onOpenSheet={setActiveSheet}
        onUpdateParam={handleUpdateParam}
        onSavePreset={handleSavePreset}
        onResetPreset={handleResetPreset}
        onSelectDevice={handleSelectDevice}
        onRefreshDevices={refreshDevices}
        onToggleMic={handleToggleMic}
        onTriggerTest={handleTriggerTest}
        onClearClip={handleClearClip}
      />
    </div>
  );
}

export default App;
