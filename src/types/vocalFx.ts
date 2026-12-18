export type MusicalKey =
  | 'C' | 'C#' | 'D' | 'D#' | 'E' | 'F'
  | 'F#' | 'G' | 'G#' | 'A' | 'A#' | 'B';

export type MusicalScale = 'Chromatic' | 'Major' | 'Minor';

export type HarmonyInterval = '+3' | '+5' | '-3' | '+8' | '+3/+5';

export type ReverbType = 'room' | 'hall' | 'plate' | 'cathedral';

export type RadioMode = 'telephone' | 'megaphone' | 'lofi' | 'vintage';

export type AppMode = 'vocal' | 'guitar';

export type VoiceCharacter = 'normal' | 'female' | 'child';

export const VOICE_CHARACTERS: {
  id: VoiceCharacter;
  label: string;
  short: string;
  desc: string;
  pitchSemitones: number;
  formantShift: number;
  mix: number;
}[] = [
  {
    id: 'normal',
    label: 'ปกติ',
    short: 'Normal',
    desc: 'เสียงร้องธรรมชาติ',
    pitchSemitones: 0,
    formantShift: 1.0,
    mix: 0,
  },
  {
    id: 'female',
    label: 'ผู้หญิง',
    short: 'Female',
    desc: '+4 st · นุ่มโปร่ง',
    pitchSemitones: 4,
    formantShift: 1.24,
    mix: 0.9,
  },
  {
    id: 'child',
    label: 'เด็ก',
    short: 'Child',
    desc: '+7 st · ใสเล็ก',
    pitchSemitones: 7,
    formantShift: 1.44,
    mix: 0.92,
  },
];

export const MUSICAL_KEYS: MusicalKey[] = [
  'C', 'C#', 'D', 'D#', 'E', 'F',
  'F#', 'G', 'G#', 'A', 'A#', 'B',
];

export const MUSICAL_SCALES: MusicalScale[] = ['Chromatic', 'Major', 'Minor'];

export const HARMONY_INTERVALS: { id: HarmonyInterval; label: string; semitones: number[] }[] = [
  { id: '+3', label: 'คู่ 3 บน (+3rd)', semitones: [4] },
  { id: '+5', label: 'คู่ 5 บน (+5th)', semitones: [7] },
  { id: '-3', label: 'คู่ 3 ล่าง (-3rd)', semitones: [-4] },
  { id: '+8', label: 'คู่ 8 (+Oct)', semitones: [12] },
  { id: '+3/+5', label: 'คอร์ด 3+5', semitones: [4, 7] },
];

export const REVERB_TYPES: { id: ReverbType; label: string }[] = [
  { id: 'room', label: 'Room' },
  { id: 'hall', label: 'Hall' },
  { id: 'plate', label: 'Plate' },
  { id: 'cathedral', label: 'Cathedral' },
];

export const RADIO_MODES: { id: RadioMode; label: string; desc: string }[] = [
  { id: 'telephone', label: 'Telephone', desc: 'เสียงโทรศัพท์คมแคบ' },
  { id: 'megaphone', label: 'Megaphone', desc: 'โทรโข่งพุ่งแรง' },
  { id: 'lofi', label: 'Lo-Fi', desc: 'หม่นอุ่นสไตล์เทป' },
  { id: 'vintage', label: 'Vintage AM', desc: 'วิทยุเก่าคลาสสิก' },
];

export interface VocalFxParams {
  // Global output / talk / master FX switch
  volume: number;           // 0 .. 11 (matches VX5 VOLUME dial scale)
  talkMode: boolean;        // Bypass FX while keeping Gate/EQ/Comp/Limiter active
  fxEnabled: boolean;       // Master toggle for Reverb / Delay / Mod / Tone / Vocoder

  // Input Conditioning: HPF + Noise Gate + De-Esser
  hpfHz: number;            // 40 .. 220 Hz
  gateEnabled: boolean;
  gateThresholdDb: number;  // -65 .. -20 dB
  deEsserEnabled: boolean;
  deEsserFreqHz: number;    // 4500 .. 9500 Hz
  deEsserAmount: number;    // 0 .. 1

  // 3-Band Vocal EQ + Air Shelf
  eqEnabled: boolean;
  eqLowGainDb: number;      // -12 .. +12 dB (180 Hz)
  eqMidFreqHz: number;      // 500 .. 4000 Hz
  eqMidGainDb: number;      // -12 .. +12 dB
  eqHighGainDb: number;     // -12 .. +12 dB (4.8 kHz)
  airGainDb: number;        // 0 .. +8 dB (10 kHz silk shelf)

  // Compressor + Safety Limiter
  compThresholdDb: number;  // -36 .. 0 dB
  compRatio: number;        // 1 .. 12
  compAttackMs: number;     // 1 .. 60 ms
  compReleaseMs: number;    // 40 .. 400 ms
  compMakeupDb: number;     // 0 .. +12 dB
  limiterCeilingDb: number; // -6 .. 0 dB

  // Auto-Tune / Pitch Correction
  autoTuneEnabled: boolean;
  tuneSpeed: number;        // 0 (SLOW) .. 100 (FAST)
  tuneMix: number;          // 0 .. 1 (Auto-Tune blend amount)
  humanize: number;         // 0 (OFF) .. 100 (MAX)
  key: MusicalKey;
  scale: MusicalScale;

  // Voice Character (Normal / Female / Child Pitch & Formant Shifter)
  voiceCharacter: VoiceCharacter;
  voicePitchSemitones: number; // -12 .. +12 semitones
  voiceMix: number;            // 0 .. 1 blend shifted voice with dry

  // Harmonizer + Octaver
  harmonyEnabled: boolean;
  harmonyLevel: number;     // 0 .. 1
  harmonyInterval: HarmonyInterval;
  octaverEnabled: boolean;
  octaverSubLevel: number;  // 0 .. 1 (-12 semitones thick voice)
  octaverHighLevel: number; // 0 .. 1 (+12 semitones shimmer)

  // Modulation: Stereo Doubler, Chorus, Tremolo
  doublerEnabled: boolean;
  doublerMix: number;       // 0 .. 1
  doublerSpreadMs: number;  // 12 .. 38 ms
  chorusEnabled: boolean;
  chorusRateHz: number;     // 0.2 .. 4.0 Hz
  chorusDepth: number;      // 0 .. 1
  chorusMix: number;        // 0 .. 1
  tremoloEnabled: boolean;
  tremoloRateHz: number;    // 1.0 .. 12.0 Hz
  tremoloDepth: number;     // 0 .. 1

  // Reverb / Delay (with Reverb Type, Pre-Delay, Ping-Pong & Tone)
  reverbType: ReverbType;
  reverbPreDelayMs: number; // 0 .. 120 ms
  reverbDecaySec: number;   // 0.4 .. 6.0 s
  reverbMix: number;        // 0 .. 1
  delayPingPong: boolean;
  delayTimeMs: number;      // 40 .. 900 ms
  delayFeedback: number;    // 0 .. 0.85
  delayToneHz: number;      // 1200 .. 8000 Hz
  delayMix: number;         // 0 .. 1

  // Character / Tone FX: Tube Drive / Guitar Overdrive & Radio/Megaphone/Lo-Fi
  driveEnabled: boolean;
  driveAmount: number;      // 0 .. 1
  driveToneHz: number;      // 800 .. 7500 Hz
  driveLevel: number;       // 0 .. 1.5
  radioEnabled: boolean;
  radioMode: RadioMode;

  // Vocoder
  vocoderEnabled: boolean;
  robotToneHz: number;      // 75 .. 260 Hz
  synthMix: number;         // 0 .. 1
  formantShift: number;     // 0.5 .. 1.8
}

export interface PresetDefinition {
  index: number; // 0..13
  code: string;  // '01'..'14'
  name: string;
  description: string;
  params: VocalFxParams;
}

const BASE_EXTRAS: Pick<
  VocalFxParams,
  | 'hpfHz'
  | 'gateEnabled'
  | 'gateThresholdDb'
  | 'deEsserEnabled'
  | 'deEsserFreqHz'
  | 'deEsserAmount'
  | 'eqEnabled'
  | 'eqLowGainDb'
  | 'eqMidFreqHz'
  | 'eqMidGainDb'
  | 'eqHighGainDb'
  | 'airGainDb'
  | 'compAttackMs'
  | 'compReleaseMs'
  | 'limiterCeilingDb'
  | 'octaverEnabled'
  | 'octaverSubLevel'
  | 'octaverHighLevel'
  | 'doublerEnabled'
  | 'doublerMix'
  | 'doublerSpreadMs'
  | 'chorusEnabled'
  | 'chorusRateHz'
  | 'chorusDepth'
  | 'chorusMix'
  | 'tremoloEnabled'
  | 'tremoloRateHz'
  | 'tremoloDepth'
  | 'reverbType'
  | 'reverbPreDelayMs'
  | 'delayPingPong'
  | 'delayToneHz'
  | 'driveEnabled'
  | 'driveAmount'
  | 'driveToneHz'
  | 'driveLevel'
  | 'radioEnabled'
  | 'radioMode'
  | 'tuneMix'
  | 'voiceCharacter'
  | 'voicePitchSemitones'
  | 'voiceMix'
> = {
  hpfHz: 95,
  gateEnabled: true,
  gateThresholdDb: -52,
  deEsserEnabled: true,
  deEsserFreqHz: 6800,
  deEsserAmount: 0.35,
  eqEnabled: true,
  eqLowGainDb: 0,
  eqMidFreqHz: 1800,
  eqMidGainDb: 1.5,
  eqHighGainDb: 1.5,
  airGainDb: 2.0,
  compAttackMs: 6,
  compReleaseMs: 140,
  limiterCeilingDb: -1.0,
  octaverEnabled: false,
  octaverSubLevel: 0.25,
  octaverHighLevel: 0.18,
  doublerEnabled: false,
  doublerMix: 0.35,
  doublerSpreadMs: 22,
  chorusEnabled: false,
  chorusRateHz: 1.2,
  chorusDepth: 0.45,
  chorusMix: 0.3,
  tremoloEnabled: false,
  tremoloRateHz: 4.5,
  tremoloDepth: 0.4,
  reverbType: 'hall',
  reverbPreDelayMs: 24,
  delayPingPong: false,
  delayToneHz: 3800,
  driveEnabled: false,
  driveAmount: 0.25,
  driveToneHz: 3400,
  driveLevel: 1.0,
  radioEnabled: false,
  radioMode: 'telephone',
  tuneMix: 0.72,
  voiceCharacter: 'normal',
  voicePitchSemitones: 0,
  voiceMix: 0,
};

export const VOCAL_PRESETS: PresetDefinition[] = [
  {
    index: 0,
    code: '01',
    name: 'Hard Tune',
    description: 'Auto-Tune เร็วสุด (Speed สูง, Humanize ต่ำ) + Comp เนียน + Reverb บาง',
    params: {
      ...BASE_EXTRAS,
      volume: 7.5,
      talkMode: false,
      fxEnabled: true,
      autoTuneEnabled: true,
      tuneSpeed: 98,
      tuneMix: 0.96,
      humanize: 8,
      key: 'C',
      scale: 'Chromatic',
      harmonyEnabled: false,
      harmonyLevel: 0.25,
      harmonyInterval: '+3',
      reverbType: 'plate',
      reverbPreDelayMs: 18,
      reverbDecaySec: 1.15,
      reverbMix: 0.16,
      delayTimeMs: 185,
      delayFeedback: 0.22,
      delayMix: 0.1,
      compThresholdDb: -20,
      compRatio: 4.5,
      compMakeupDb: 3.0,
      vocoderEnabled: false,
      robotToneHz: 110,
      synthMix: 0.35,
      formantShift: 1.0,
      eqMidGainDb: 2.0,
      eqHighGainDb: 2.5,
      airGainDb: 3.0,
    },
  },
  {
    index: 1,
    code: '02',
    name: 'Vocal Hall',
    description: 'Reverb/Delay หางเสียงลอย + Comp + Auto-Tune อ่อน ๆ เก็บคีย์ธรรมชาติ',
    params: {
      ...BASE_EXTRAS,
      volume: 7.5,
      talkMode: false,
      fxEnabled: true,
      autoTuneEnabled: true,
      tuneSpeed: 42,
      humanize: 68,
      key: 'C',
      scale: 'Major',
      harmonyEnabled: false,
      harmonyLevel: 0.22,
      harmonyInterval: '+3',
      reverbType: 'hall',
      reverbPreDelayMs: 36,
      reverbDecaySec: 3.1,
      reverbMix: 0.48,
      delayPingPong: true,
      delayTimeMs: 320,
      delayFeedback: 0.42,
      delayToneHz: 3400,
      delayMix: 0.28,
      compThresholdDb: -18,
      compRatio: 3.5,
      compMakeupDb: 2.5,
      vocoderEnabled: false,
      robotToneHz: 110,
      synthMix: 0.3,
      formantShift: 1.0,
      airGainDb: 3.5,
    },
  },
  {
    index: 2,
    code: '03',
    name: 'Harmony Lead',
    description: 'Harmonizer ประสานคู่ 3 ตามคีย์ + Reverb/Delay + Comp สำหรับท่อนฮุก',
    params: {
      ...BASE_EXTRAS,
      volume: 7.8,
      talkMode: false,
      fxEnabled: true,
      autoTuneEnabled: true,
      tuneSpeed: 64,
      humanize: 40,
      key: 'A',
      scale: 'Minor',
      harmonyEnabled: true,
      harmonyLevel: 0.46,
      harmonyInterval: '+3',
      doublerEnabled: true,
      doublerMix: 0.28,
      doublerSpreadMs: 24,
      reverbType: 'hall',
      reverbDecaySec: 2.3,
      reverbMix: 0.34,
      delayPingPong: true,
      delayTimeMs: 260,
      delayFeedback: 0.32,
      delayMix: 0.22,
      compThresholdDb: -21,
      compRatio: 4.0,
      compMakeupDb: 3.0,
      vocoderEnabled: false,
      robotToneHz: 120,
      synthMix: 0.3,
      formantShift: 1.0,
    },
  },
  {
    index: 3,
    code: '04',
    name: 'Warm Studio',
    description: 'Comp คุมเสียงแน่น + Reverb ห้องเล็ก + Auto-Tune บาง ๆ เพลงช้า/อะคูสติก',
    params: {
      ...BASE_EXTRAS,
      volume: 7.5,
      talkMode: false,
      fxEnabled: true,
      autoTuneEnabled: true,
      tuneSpeed: 30,
      humanize: 78,
      key: 'G',
      scale: 'Major',
      harmonyEnabled: false,
      harmonyLevel: 0.2,
      harmonyInterval: '+3',
      reverbType: 'room',
      reverbPreDelayMs: 14,
      reverbDecaySec: 1.05,
      reverbMix: 0.2,
      delayTimeMs: 140,
      delayFeedback: 0.14,
      delayMix: 0.08,
      compThresholdDb: -24,
      compRatio: 4.5,
      compMakeupDb: 4.0,
      vocoderEnabled: false,
      robotToneHz: 110,
      synthMix: 0.25,
      formantShift: 0.96,
      eqLowGainDb: 2.0,
      eqMidGainDb: -0.5,
      eqHighGainDb: 1.5,
      airGainDb: 2.5,
      driveEnabled: true,
      driveAmount: 0.12,
    },
  },
  {
    index: 4,
    code: '05',
    name: 'Robot Vocoder',
    description: 'Vocoder ผสมเสียงซินธิ์ + Delay ตามจังหวะ + Hard Tune',
    params: {
      ...BASE_EXTRAS,
      volume: 7.6,
      talkMode: false,
      fxEnabled: true,
      autoTuneEnabled: true,
      tuneSpeed: 100,
      humanize: 4,
      key: 'C',
      scale: 'Chromatic',
      harmonyEnabled: false,
      harmonyLevel: 0.3,
      harmonyInterval: '+5',
      reverbType: 'plate',
      reverbDecaySec: 1.75,
      reverbMix: 0.24,
      delayPingPong: true,
      delayTimeMs: 225,
      delayFeedback: 0.38,
      delayMix: 0.32,
      compThresholdDb: -20,
      compRatio: 5.5,
      compMakeupDb: 3.5,
      vocoderEnabled: true,
      robotToneHz: 138,
      synthMix: 0.62,
      formantShift: 1.25,
    },
  },
  {
    index: 5,
    code: '06',
    name: 'MC / Talk',
    description: 'ปิดเอฟเฟ็กต์เสียงก้อง เหลือ HPF + Noise Gate + Comp เสียงพูดชัดไม่หอน',
    params: {
      ...BASE_EXTRAS,
      volume: 8.0,
      talkMode: true,
      fxEnabled: false,
      autoTuneEnabled: false,
      tuneSpeed: 0,
      humanize: 100,
      key: 'C',
      scale: 'Chromatic',
      harmonyEnabled: false,
      harmonyLevel: 0,
      harmonyInterval: '+3',
      reverbDecaySec: 0.8,
      reverbMix: 0,
      delayTimeMs: 120,
      delayFeedback: 0,
      delayMix: 0,
      compThresholdDb: -18,
      compRatio: 4.0,
      compMakeupDb: 3.0,
      vocoderEnabled: false,
      robotToneHz: 110,
      synthMix: 0,
      formantShift: 1.0,
      hpfHz: 130,
      gateEnabled: true,
      gateThresholdDb: -46,
      eqMidGainDb: 2.5,
      eqHighGainDb: 1.5,
    },
  },
  {
    index: 6,
    code: '07',
    name: 'Luk Thung',
    description: 'Reverb หวานฉ่ำ + Delay หางยาวพอดี + EQ ดันกลาง-แหลมให้ลูกคอชัด',
    params: {
      ...BASE_EXTRAS,
      volume: 7.6,
      talkMode: false,
      fxEnabled: true,
      autoTuneEnabled: false,
      tuneSpeed: 20,
      humanize: 88,
      key: 'F',
      scale: 'Major',
      harmonyEnabled: false,
      harmonyLevel: 0,
      harmonyInterval: '+3',
      reverbType: 'hall',
      reverbPreDelayMs: 32,
      reverbDecaySec: 3.2,
      reverbMix: 0.44,
      delayPingPong: true,
      delayTimeMs: 340,
      delayFeedback: 0.38,
      delayToneHz: 3200,
      delayMix: 0.28,
      compThresholdDb: -20,
      compRatio: 3.5,
      compMakeupDb: 3.0,
      vocoderEnabled: false,
      robotToneHz: 110,
      synthMix: 0,
      formantShift: 1.0,
      eqLowGainDb: 0.5,
      eqMidFreqHz: 2600,
      eqMidGainDb: 3.0,
      eqHighGainDb: 2.8,
      airGainDb: 3.8,
      deEsserAmount: 0.42,
    },
  },
  {
    index: 7,
    code: '08',
    name: 'Fast Pop / Dance',
    description: 'Delay สั้น 1/8 note + Comp พุ่งทะลุดนตรี + Reverb บางไม่ตีกับเบส',
    params: {
      ...BASE_EXTRAS,
      volume: 7.8,
      talkMode: false,
      fxEnabled: true,
      autoTuneEnabled: true,
      tuneSpeed: 72,
      humanize: 30,
      key: 'A',
      scale: 'Minor',
      harmonyEnabled: false,
      harmonyLevel: 0.2,
      harmonyInterval: '+3',
      reverbType: 'plate',
      reverbPreDelayMs: 16,
      reverbDecaySec: 0.95,
      reverbMix: 0.14,
      delayPingPong: true,
      delayTimeMs: 230,
      delayFeedback: 0.22,
      delayToneHz: 4000,
      delayMix: 0.2,
      compThresholdDb: -23,
      compRatio: 5.5,
      compAttackMs: 4,
      compReleaseMs: 110,
      compMakeupDb: 4.0,
      vocoderEnabled: false,
      robotToneHz: 110,
      synthMix: 0,
      formantShift: 1.0,
      hpfHz: 120,
      eqLowGainDb: -1.5,
      eqMidFreqHz: 2200,
      eqMidGainDb: 2.5,
      eqHighGainDb: 2.5,
      airGainDb: 3.0,
    },
  },
  {
    index: 8,
    code: '09',
    name: 'Acoustic Duet',
    description: 'เสียงร้องใสเป็นธรรมชาติ + Harmonizer เบา ๆ + Reverb ห้องไม้',
    params: {
      ...BASE_EXTRAS,
      volume: 7.5,
      talkMode: false,
      fxEnabled: true,
      autoTuneEnabled: false,
      tuneSpeed: 24,
      humanize: 85,
      key: 'G',
      scale: 'Major',
      harmonyEnabled: true,
      harmonyLevel: 0.28,
      harmonyInterval: '+3',
      reverbType: 'room',
      reverbPreDelayMs: 18,
      reverbDecaySec: 1.45,
      reverbMix: 0.26,
      delayTimeMs: 165,
      delayFeedback: 0.16,
      delayToneHz: 3900,
      delayMix: 0.1,
      compThresholdDb: -19,
      compRatio: 3.0,
      compMakeupDb: 2.5,
      vocoderEnabled: false,
      robotToneHz: 110,
      synthMix: 0,
      formantShift: 1.0,
      hpfHz: 90,
      eqLowGainDb: 0.5,
      eqMidGainDb: 0.5,
      eqHighGainDb: 2.0,
      airGainDb: 3.2,
    },
  },
  {
    index: 9,
    code: '10',
    name: 'Radio / Megaphone',
    description: 'ตัดทุ้ม-แหลม (Bandpass) + Overdrive บาง ๆ สำหรับลูกเล่นท่อนอินโทร',
    params: {
      ...BASE_EXTRAS,
      volume: 7.4,
      talkMode: false,
      fxEnabled: true,
      autoTuneEnabled: false,
      tuneSpeed: 40,
      humanize: 50,
      key: 'C',
      scale: 'Minor',
      harmonyEnabled: false,
      harmonyLevel: 0,
      harmonyInterval: '+3',
      reverbType: 'room',
      reverbDecaySec: 0.85,
      reverbMix: 0.12,
      delayTimeMs: 260,
      delayFeedback: 0.3,
      delayToneHz: 1650,
      delayMix: 0.2,
      compThresholdDb: -22,
      compRatio: 6.0,
      compMakeupDb: 3.5,
      vocoderEnabled: false,
      robotToneHz: 110,
      synthMix: 0,
      formantShift: 1.0,
      hpfHz: 210,
      eqLowGainDb: -8.0,
      eqMidFreqHz: 1600,
      eqMidGainDb: 5.0,
      eqHighGainDb: -6.0,
      airGainDb: 0,
      radioEnabled: true,
      radioMode: 'telephone',
      driveEnabled: true,
      driveAmount: 0.38,
      driveToneHz: 2400,
      driveLevel: 1.05,
    },
  },
  {
    index: 10,
    code: '11',
    name: 'Crowd Echo',
    description: 'Delay Feedback สูง + Reverb กว้าง สำหรับตะโกนเอ็นเตอร์เทน/จบเพลง',
    params: {
      ...BASE_EXTRAS,
      volume: 7.8,
      talkMode: false,
      fxEnabled: true,
      autoTuneEnabled: false,
      tuneSpeed: 20,
      humanize: 90,
      key: 'C',
      scale: 'Major',
      harmonyEnabled: false,
      harmonyLevel: 0,
      harmonyInterval: '+5',
      reverbType: 'cathedral',
      reverbPreDelayMs: 48,
      reverbDecaySec: 4.2,
      reverbMix: 0.5,
      delayPingPong: true,
      delayTimeMs: 410,
      delayFeedback: 0.62,
      delayToneHz: 3000,
      delayMix: 0.44,
      compThresholdDb: -20,
      compRatio: 4.0,
      compMakeupDb: 3.5,
      vocoderEnabled: false,
      robotToneHz: 110,
      synthMix: 0,
      formantShift: 1.0,
      eqMidGainDb: 2.0,
      eqHighGainDb: 2.0,
      airGainDb: 2.5,
    },
  },
  {
    index: 11,
    code: '12',
    name: 'Dry Check',
    description: 'Bypass ปิดเอฟเฟ็กต์ทั้งหมด เพื่อเช็กเสียงไมค์แห้งจากซาวด์การ์ด',
    params: {
      ...BASE_EXTRAS,
      volume: 8.0,
      talkMode: false,
      fxEnabled: false,
      autoTuneEnabled: false,
      tuneSpeed: 0,
      humanize: 100,
      key: 'C',
      scale: 'Chromatic',
      harmonyEnabled: false,
      harmonyLevel: 0,
      harmonyInterval: '+3',
      octaverEnabled: false,
      doublerEnabled: false,
      chorusEnabled: false,
      tremoloEnabled: false,
      driveEnabled: false,
      radioEnabled: false,
      vocoderEnabled: false,
      robotToneHz: 110,
      synthMix: 0,
      formantShift: 1.0,
      hpfHz: 40,
      gateEnabled: false,
      deEsserEnabled: false,
      eqEnabled: false,
      eqLowGainDb: 0,
      eqMidGainDb: 0,
      eqHighGainDb: 0,
      airGainDb: 0,
      compThresholdDb: 0,
      compRatio: 1.0,
      compAttackMs: 10,
      compReleaseMs: 120,
      compMakeupDb: 0,
      limiterCeilingDb: 0,
      reverbType: 'room',
      reverbPreDelayMs: 0,
      reverbDecaySec: 0.4,
      reverbMix: 0,
      delayTimeMs: 40,
      delayFeedback: 0,
      delayMix: 0,
      tuneMix: 0,
    },
  },
  {
    index: 12,
    code: '13',
    name: 'Female Voice',
    description: 'โทนเสียงผู้หญิงนุ่มโปร่ง (+4 st, Formant 1.24x) + Comp เนียน + Reverb เบา ๆ',
    params: {
      ...BASE_EXTRAS,
      volume: 7.6,
      talkMode: false,
      fxEnabled: true,
      autoTuneEnabled: true,
      tuneSpeed: 38,
      tuneMix: 0.45,
      humanize: 70,
      key: 'C',
      scale: 'Major',
      harmonyEnabled: false,
      harmonyLevel: 0,
      harmonyInterval: '+3',
      voiceCharacter: 'female',
      voicePitchSemitones: 4,
      voiceMix: 0.92,
      formantShift: 1.24,
      reverbType: 'plate',
      reverbPreDelayMs: 22,
      reverbDecaySec: 1.75,
      reverbMix: 0.22,
      delayTimeMs: 240,
      delayFeedback: 0.18,
      delayToneHz: 4200,
      delayMix: 0.1,
      compThresholdDb: -21,
      compRatio: 3.5,
      compAttackMs: 8,
      compReleaseMs: 140,
      compMakeupDb: 3.0,
      vocoderEnabled: false,
      robotToneHz: 110,
      synthMix: 0,
      hpfHz: 125,
      eqLowGainDb: -2.0,
      eqMidFreqHz: 2200,
      eqMidGainDb: 1.5,
      eqHighGainDb: 2.5,
      airGainDb: 3.5,
      deEsserAmount: 0.42,
    },
  },
  {
    index: 13,
    code: '14',
    name: 'Child Voice',
    description: 'โทนเสียงเด็กสดใส (+7 st, Formant 1.44x) + Comp + Reverb ห้องเล็ก',
    params: {
      ...BASE_EXTRAS,
      volume: 7.6,
      talkMode: false,
      fxEnabled: true,
      autoTuneEnabled: true,
      tuneSpeed: 42,
      tuneMix: 0.4,
      humanize: 62,
      key: 'C',
      scale: 'Major',
      harmonyEnabled: false,
      harmonyLevel: 0,
      harmonyInterval: '+3',
      voiceCharacter: 'child',
      voicePitchSemitones: 7,
      voiceMix: 0.94,
      formantShift: 1.44,
      reverbType: 'room',
      reverbPreDelayMs: 14,
      reverbDecaySec: 1.15,
      reverbMix: 0.18,
      delayTimeMs: 170,
      delayFeedback: 0.14,
      delayToneHz: 4600,
      delayMix: 0.08,
      compThresholdDb: -22,
      compRatio: 4.0,
      compAttackMs: 6,
      compReleaseMs: 130,
      compMakeupDb: 3.2,
      vocoderEnabled: false,
      robotToneHz: 110,
      synthMix: 0,
      hpfHz: 160,
      eqLowGainDb: -3.5,
      eqMidFreqHz: 2600,
      eqMidGainDb: 2.0,
      eqHighGainDb: 3.0,
      airGainDb: 3.8,
      deEsserAmount: 0.45,
    },
  },
];

export type GuitarChannel = 'A' | 'B';

export interface GuitarPresetSlot {
  label: string;
  params: VocalFxParams;
}

export interface GuitarPresetDual {
  index: number; // 0..7
  code: string;  // 'G1'..'G8'
  name: string;
  description: string;
  slotA: GuitarPresetSlot;
  slotB: GuitarPresetSlot;
}

const GUITAR_BASE_COMMON: VocalFxParams = {
  ...BASE_EXTRAS,
  volume: 8.0,
  talkMode: false,
  fxEnabled: true,
  autoTuneEnabled: false,
  tuneSpeed: 0,
  humanize: 100,
  key: 'E',
  scale: 'Major',
  harmonyEnabled: false,
  harmonyLevel: 0,
  harmonyInterval: '+3',
  vocoderEnabled: false,
  robotToneHz: 110,
  synthMix: 0,
  formantShift: 1.0,
  hpfHz: 80,
  gateEnabled: true,
  gateThresholdDb: -56,
  deEsserEnabled: false,
  eqEnabled: true,
  eqLowGainDb: 1.0,
  eqMidFreqHz: 1400,
  eqMidGainDb: 0,
  eqHighGainDb: 1.5,
  airGainDb: 2.0,
  compThresholdDb: -22,
  compRatio: 3.5,
  compAttackMs: 10,
  compReleaseMs: 160,
  compMakeupDb: 2.5,
  driveEnabled: false,
  driveAmount: 0.25,
  driveToneHz: 3200,
  driveLevel: 1.0,
  chorusEnabled: false,
  chorusRateHz: 1.0,
  chorusDepth: 0.45,
  chorusMix: 0.28,
  reverbType: 'room',
  reverbPreDelayMs: 18,
  reverbDecaySec: 1.35,
  reverbMix: 0.22,
  delayPingPong: false,
  delayTimeMs: 240,
  delayFeedback: 0.2,
  delayToneHz: 3600,
  delayMix: 0.1,
};

export const GUITAR_PRESETS_DUAL: GuitarPresetDual[] = [
  {
    index: 0,
    code: 'G1',
    name: 'Acoustic Clean',
    description: 'Comp เนียน + EQ ใส + Room Reverb · B: Sparkle Bright Boost',
    slotA: {
      label: 'Clean',
      params: {
        ...GUITAR_BASE_COMMON,
        volume: 8.0,
        eqLowGainDb: 1.5,
        eqMidFreqHz: 1250,
        eqMidGainDb: -0.5,
        eqHighGainDb: 2.5,
        airGainDb: 3.0,
        compThresholdDb: -21,
        compRatio: 3.2,
        compMakeupDb: 2.5,
        reverbType: 'room',
        reverbDecaySec: 1.25,
        reverbMix: 0.2,
        delayMix: 0.0,
      },
    },
    slotB: {
      label: 'Sparkle',
      params: {
        ...GUITAR_BASE_COMMON,
        volume: 9.2,
        eqLowGainDb: 1.0,
        eqMidFreqHz: 1800,
        eqMidGainDb: 1.0,
        eqHighGainDb: 3.8,
        airGainDb: 4.5,
        compThresholdDb: -23,
        compRatio: 3.8,
        compMakeupDb: 3.0,
        reverbType: 'room',
        reverbPreDelayMs: 22,
        reverbDecaySec: 1.65,
        reverbMix: 0.28,
        delayMix: 0.12,
        delayTimeMs: 260,
      },
    },
  },
  {
    index: 1,
    code: 'G2',
    name: 'Lush Chorus',
    description: 'Chorus กว้าง + Reverb/Delay ลอย ๆ · B: Deep Dream Chorus',
    slotA: {
      label: 'Wide Cho',
      params: {
        ...GUITAR_BASE_COMMON,
        volume: 8.0,
        chorusEnabled: true,
        chorusRateHz: 0.95,
        chorusDepth: 0.62,
        chorusMix: 0.46,
        reverbType: 'hall',
        reverbPreDelayMs: 26,
        reverbDecaySec: 2.6,
        reverbMix: 0.36,
        delayPingPong: true,
        delayTimeMs: 320,
        delayFeedback: 0.28,
        delayMix: 0.18,
      },
    },
    slotB: {
      label: 'Dream Cho',
      params: {
        ...GUITAR_BASE_COMMON,
        volume: 8.8,
        chorusEnabled: true,
        chorusRateHz: 1.25,
        chorusDepth: 0.78,
        chorusMix: 0.58,
        reverbType: 'hall',
        reverbPreDelayMs: 34,
        reverbDecaySec: 3.2,
        reverbMix: 0.44,
        delayPingPong: true,
        delayTimeMs: 380,
        delayFeedback: 0.36,
        delayMix: 0.28,
      },
    },
  },
  {
    index: 2,
    code: 'G3',
    name: 'Blues Drive',
    description: 'Overdrive อุ่น 40% + Reverb บาง · B: Blues Solo Boost + Plate',
    slotA: {
      label: 'Warm OD',
      params: {
        ...GUITAR_BASE_COMMON,
        volume: 8.2,
        key: 'E',
        scale: 'Minor',
        eqLowGainDb: 1.5,
        eqMidFreqHz: 950,
        eqMidGainDb: 2.0,
        eqHighGainDb: 1.0,
        airGainDb: 1.0,
        driveEnabled: true,
        driveAmount: 0.4,
        driveToneHz: 2800,
        driveLevel: 1.02,
        reverbType: 'room',
        reverbDecaySec: 1.35,
        reverbMix: 0.2,
        delayMix: 0.06,
      },
    },
    slotB: {
      label: 'Blues Solo',
      params: {
        ...GUITAR_BASE_COMMON,
        volume: 9.6,
        key: 'E',
        scale: 'Minor',
        eqLowGainDb: 1.0,
        eqMidFreqHz: 1150,
        eqMidGainDb: 3.5,
        eqHighGainDb: 1.5,
        airGainDb: 1.5,
        driveEnabled: true,
        driveAmount: 0.58,
        driveToneHz: 3400,
        driveLevel: 1.15,
        reverbType: 'plate',
        reverbDecaySec: 2.0,
        reverbMix: 0.28,
        delayPingPong: true,
        delayTimeMs: 310,
        delayFeedback: 0.32,
        delayToneHz: 2900,
        delayMix: 0.24,
      },
    },
  },
  {
    index: 3,
    code: 'G4',
    name: 'Lead Solo',
    description: 'A: Rhythm Crunch · B: Overdrive แรง + Delay 350ms + Comp พุ่ง',
    slotA: {
      label: 'Rhythm',
      params: {
        ...GUITAR_BASE_COMMON,
        volume: 8.0,
        key: 'A',
        scale: 'Minor',
        eqLowGainDb: 1.0,
        eqMidFreqHz: 1250,
        eqMidGainDb: 1.5,
        eqHighGainDb: 1.5,
        driveEnabled: true,
        driveAmount: 0.35,
        driveToneHz: 3000,
        driveLevel: 1.0,
        reverbType: 'room',
        reverbDecaySec: 1.2,
        reverbMix: 0.18,
        delayMix: 0.0,
      },
    },
    slotB: {
      label: 'Lead Boost',
      params: {
        ...GUITAR_BASE_COMMON,
        volume: 10.0,
        key: 'A',
        scale: 'Minor',
        eqLowGainDb: 0.5,
        eqMidFreqHz: 1500,
        eqMidGainDb: 3.5,
        eqHighGainDb: 2.0,
        airGainDb: 1.5,
        compThresholdDb: -24,
        compRatio: 5.0,
        compAttackMs: 5,
        compMakeupDb: 3.5,
        driveEnabled: true,
        driveAmount: 0.78,
        driveToneHz: 3900,
        driveLevel: 1.18,
        reverbType: 'hall',
        reverbPreDelayMs: 28,
        reverbDecaySec: 2.6,
        reverbMix: 0.34,
        delayPingPong: true,
        delayTimeMs: 350,
        delayFeedback: 0.38,
        delayToneHz: 3200,
        delayMix: 0.32,
      },
    },
  },
  {
    index: 4,
    code: 'G5',
    name: 'Strumming Rhythm',
    description: 'ตัดย่านบวม (Mid-cut) + Comp เกลี่ยแรงตีคอร์ด + Reverb สั้น',
    slotA: {
      label: 'Strum',
      params: {
        ...GUITAR_BASE_COMMON,
        volume: 8.0,
        eqLowGainDb: 0.5,
        eqMidFreqHz: 1100,
        eqMidGainDb: -2.5,
        eqHighGainDb: 2.0,
        airGainDb: 2.5,
        compThresholdDb: -22,
        compRatio: 4.0,
        compAttackMs: 12,
        compReleaseMs: 130,
        compMakeupDb: 2.8,
        reverbType: 'room',
        reverbDecaySec: 1.0,
        reverbMix: 0.18,
        delayMix: 0.0,
      },
    },
    slotB: {
      label: 'Strum Bright',
      params: {
        ...GUITAR_BASE_COMMON,
        volume: 8.8,
        eqLowGainDb: 0.0,
        eqMidFreqHz: 1150,
        eqMidGainDb: -2.0,
        eqHighGainDb: 3.0,
        airGainDb: 3.0,
        compThresholdDb: -23,
        compRatio: 4.2,
        compAttackMs: 10,
        compMakeupDb: 3.2,
        chorusEnabled: true,
        chorusRateHz: 0.85,
        chorusDepth: 0.35,
        chorusMix: 0.18,
        reverbType: 'plate',
        reverbDecaySec: 1.25,
        reverbMix: 0.22,
        delayMix: 0.08,
        delayTimeMs: 210,
      },
    },
  },
  {
    index: 5,
    code: 'G6',
    name: 'Fingerpick Bright',
    description: 'เพิ่มย่านแหลม Treble ให้โน้ตชัด + Delay บาง ๆ · B: Ambient Pick',
    slotA: {
      label: 'Finger',
      params: {
        ...GUITAR_BASE_COMMON,
        volume: 8.4,
        eqLowGainDb: 0.0,
        eqMidFreqHz: 2500,
        eqMidGainDb: 1.5,
        eqHighGainDb: 4.5,
        airGainDb: 4.5,
        compThresholdDb: -22,
        compRatio: 3.5,
        compAttackMs: 12,
        reverbType: 'room',
        reverbDecaySec: 1.4,
        reverbMix: 0.22,
        delayPingPong: false,
        delayTimeMs: 240,
        delayFeedback: 0.22,
        delayToneHz: 4600,
        delayMix: 0.18,
      },
    },
    slotB: {
      label: 'Amb Pick',
      params: {
        ...GUITAR_BASE_COMMON,
        volume: 9.0,
        eqLowGainDb: 0.5,
        eqMidFreqHz: 2400,
        eqMidGainDb: 1.5,
        eqHighGainDb: 4.2,
        airGainDb: 4.5,
        compThresholdDb: -23,
        compRatio: 3.8,
        compAttackMs: 10,
        reverbType: 'hall',
        reverbPreDelayMs: 24,
        reverbDecaySec: 2.2,
        reverbMix: 0.3,
        delayPingPong: true,
        delayTimeMs: 300,
        delayFeedback: 0.32,
        delayToneHz: 4200,
        delayMix: 0.26,
      },
    },
  },
  {
    index: 6,
    code: 'G7',
    name: 'Ambient Swell',
    description: 'Reverb Decay ยาว + Delay Feedback ปานกลาง + Chorus อ่อน ๆ',
    slotA: {
      label: 'Pad Swell',
      params: {
        ...GUITAR_BASE_COMMON,
        volume: 8.4,
        key: 'D',
        scale: 'Major',
        chorusEnabled: true,
        chorusRateHz: 0.75,
        chorusDepth: 0.48,
        chorusMix: 0.34,
        reverbType: 'cathedral',
        reverbPreDelayMs: 48,
        reverbDecaySec: 4.8,
        reverbMix: 0.58,
        delayPingPong: true,
        delayTimeMs: 420,
        delayFeedback: 0.48,
        delayToneHz: 3000,
        delayMix: 0.36,
      },
    },
    slotB: {
      label: 'Shimmer',
      params: {
        ...GUITAR_BASE_COMMON,
        volume: 9.2,
        key: 'D',
        scale: 'Major',
        octaverEnabled: true,
        octaverSubLevel: 0.0,
        octaverHighLevel: 0.25,
        chorusEnabled: true,
        chorusRateHz: 0.85,
        chorusDepth: 0.54,
        chorusMix: 0.38,
        reverbType: 'cathedral',
        reverbPreDelayMs: 56,
        reverbDecaySec: 5.4,
        reverbMix: 0.64,
        delayPingPong: true,
        delayTimeMs: 460,
        delayFeedback: 0.52,
        delayToneHz: 3400,
        delayMix: 0.38,
      },
    },
  },
  {
    index: 7,
    code: 'G8',
    name: 'Rock Crunch',
    description: 'Overdrive 65% + EQ เน้นกลาง + หางเสียงสั้นกระชับ · B: Lead Riff',
    slotA: {
      label: 'Crunch Riff',
      params: {
        ...GUITAR_BASE_COMMON,
        volume: 8.6,
        key: 'E',
        scale: 'Minor',
        eqLowGainDb: 1.0,
        eqMidFreqHz: 1350,
        eqMidGainDb: 3.5,
        eqHighGainDb: 1.5,
        airGainDb: 0.5,
        compThresholdDb: -22,
        compRatio: 4.5,
        compAttackMs: 6,
        driveEnabled: true,
        driveAmount: 0.65,
        driveToneHz: 3400,
        driveLevel: 1.08,
        reverbType: 'room',
        reverbPreDelayMs: 8,
        reverbDecaySec: 0.75,
        reverbMix: 0.1,
        delayMix: 0.0,
      },
    },
    slotB: {
      label: 'Lead Riff',
      params: {
        ...GUITAR_BASE_COMMON,
        volume: 10.0,
        key: 'E',
        scale: 'Minor',
        eqLowGainDb: 0.5,
        eqMidFreqHz: 1500,
        eqMidGainDb: 4.0,
        eqHighGainDb: 2.0,
        airGainDb: 1.0,
        compThresholdDb: -24,
        compRatio: 5.0,
        compAttackMs: 5,
        compMakeupDb: 3.2,
        driveEnabled: true,
        driveAmount: 0.82,
        driveToneHz: 4200,
        driveLevel: 1.18,
        reverbType: 'plate',
        reverbPreDelayMs: 14,
        reverbDecaySec: 1.1,
        reverbMix: 0.16,
        delayPingPong: false,
        delayTimeMs: 190,
        delayFeedback: 0.2,
        delayToneHz: 3100,
        delayMix: 0.18,
      },
    },
  },
];

export interface TunerSnapshot {
  note: string;         // 'E', 'A', 'D', 'G', 'B', 'C#', or '--'
  octave: number | null;
  frequencyHz: number;  // 0 when silent
  cents: number;        // -50 .. +50
  inTune: boolean;      // Math.abs(cents) <= 5
}

export interface MeterSnapshot {
  inputPeakDb: number;
  outputLeftDb: number;
  outputRightDb: number;
  clipped: boolean;
  gateOpen: boolean;
  latencyMs: number;
  sampleRate: number;
  tuner: TunerSnapshot;
}

export interface AudioDeviceInfo {
  deviceId: string;
  label: string;
  isUsb: boolean;
}
