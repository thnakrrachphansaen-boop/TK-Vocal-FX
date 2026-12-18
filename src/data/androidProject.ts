import JSZip from 'jszip';
import { PHASE1_FILES, type AndroidProjectFile } from './androidPhase1';
import { PHASE2_FILES } from './androidPhase2';
import { PHASE3_FILES } from './androidPhase3';

export type { AndroidProjectFile };

export const ALL_ANDROID_FILES: AndroidProjectFile[] = [
  ...PHASE1_FILES,
  ...PHASE2_FILES,
  ...PHASE3_FILES,
];

export const PHASE_META = [
  {
    phase: 1 as const,
    title: 'เฟส 1 · โครงสร้าง & Oboe USB Loopback',
    shortLabel: 'เฟส 1',
    description: 'Gradle, CMakeLists.txt, AndroidManifest.xml และ AudioEngine แบบ Loopback ความหน่วงต่ำ พร้อมวัด Latency และ XRuns',
  },
  {
    phase: 2 as const,
    title: 'เฟส 2 · C++17 Real-Time DSP Chain',
    shortLabel: 'เฟส 2',
    description: 'Biquad HPF/3-Band EQ, Compressor/Limiter, Stereo Echo (HP/LP feedback) และ Schroeder Karaoke Reverb แบบ Zero-Alloc',
  },
  {
    phase: 3 as const,
    title: 'เฟส 3 · Jetpack Compose, USB Hot-Plug & Presets',
    shortLabel: 'เฟส 3',
    description: 'AudioDeviceCallback ตรวจจับซาวด์การ์ด USB อัตโนมัติ, DataStore บันทึกค่าล่าสุด, Peak Meter และหน้าจอควบคุมหน้างานสด',
  },
];

export async function downloadAndroidProjectZip(scope: 'all' | 1 | 2 | 3 = 'all'): Promise<void> {
  const zip = new JSZip();
  const root = zip.folder('TKVocalFX');
  if (!root) return;

  for (const file of ALL_ANDROID_FILES) {
    if (scope === 'all') {
      // Skip phase-1 scratch duplicates from final compilable archive
      if (file.includeInFinalZip === false) continue;
      root.file(file.path, file.content);
    } else if (file.phase === scope) {
      root.file(file.path, file.content);
    }
  }

  const blob = await zip.generateAsync({ type: 'blob' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = scope === 'all' ? 'TKVocalFX-Android-Full.zip' : `TKVocalFX-Phase${scope}.zip`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2500);
}
