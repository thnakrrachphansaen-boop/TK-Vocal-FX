export type RgbPresetId =
  | 'off'
  | 'static'
  | 'breathing'
  | 'cycle'
  | 'pulse'
  | 'mode';

export interface RgbConfig {
  enabled: boolean;
  preset: RgbPresetId;
  lastActivePreset: Exclude<RgbPresetId, 'off'>;
  color: string;          // Hex color for static / breathing / pulse base
  brightness: number;     // 10 .. 100 (%)
  speed: number;          // 1 .. 10
  thickness: number;      // 1 .. 6 (px)
  glow: number;           // 8 .. 48 (px blur)
  audioReactive: boolean; // Modulate intensity/glow by live audio level & PEAK
}

export const RGB_PRESETS: {
  id: RgbPresetId;
  label: string;
  short: string;
  desc: string;
}[] = [
  { id: 'off', label: 'Off', short: 'OFF', desc: 'ปิดไฟเพื่อประหยัดแบตและลดแสงรบกวน' },
  { id: 'static', label: 'Static Color', short: 'STATIC', desc: 'สีเดียวคงที่ เลือกเฉดสีเองได้' },
  { id: 'breathing', label: 'Breathing', short: 'BREATH', desc: 'ไฟค่อย ๆ หรี่เข้า-ออกอย่างนุ่มนวล' },
  { id: 'cycle', label: 'Smooth Cycle', short: 'CYCLE', desc: 'ไล่เฉดสี RGB หมุนรอบขอบต่อเนื่อง' },
  { id: 'pulse', label: 'Audio Pulse / VU', short: 'PULSE', desc: 'ขยับความเข้มตามเสียงร้อง/กีตาร์สด' },
  { id: 'mode', label: 'Mode Sync', short: 'MODE', desc: 'ฟ้า-ม่วงสำหรับ VOCAL · ส้ม-แดงสำหรับ GUITAR' },
];

export const RGB_QUICK_COLORS: { name: string; hex: string }[] = [
  { name: 'Emerald', hex: '#22e58b' },
  { name: 'Sky Cyan', hex: '#38bdf8' },
  { name: 'Violet', hex: '#a855f7' },
  { name: 'Crimson', hex: '#fb7185' },
  { name: 'Orange', hex: '#fb923c' },
  { name: 'Amber Gold', hex: '#fbbf24' },
  { name: 'Ice White', hex: '#e2e8f0' },
];

export const DEFAULT_RGB_CONFIG: RgbConfig = {
  enabled: true,
  preset: 'mode',
  lastActivePreset: 'mode',
  color: '#22e58b',
  brightness: 75,
  speed: 4,
  thickness: 2.5,
  glow: 22,
  audioReactive: true,
};
