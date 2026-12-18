import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  Cable,
  CheckCircle2,
  Guitar,
  Lightbulb,
  Palette,
  Sliders,
  Sparkles,
} from 'lucide-react';
import { CHASSIS_THEMES, type ChassisThemeId } from '../types/theme';

type GuideTabId = 'controls' | 'modes' | 'wiring' | 'theme_rgb';

interface UserGuideViewProps {
  chassisTheme: ChassisThemeId;
  onBackToSettings: () => void;
}

const GUIDE_TABS: {
  id: GuideTabId;
  label: string;
  icon: React.FC<{ className?: string }>;
}[] = [
  { id: 'controls', label: 'ปุ่มหมุน & สวิตช์', icon: Sliders },
  { id: 'modes', label: 'VOCAL & GUITAR', icon: Guitar },
  { id: 'wiring', label: 'ต่อสาย & ลดดีเลย์', icon: Cable },
  { id: 'theme_rgb', label: 'ธีมสี & ไฟ RGB', icon: Palette },
];

export const UserGuideView: React.FC<UserGuideViewProps> = ({
  chassisTheme,
  onBackToSettings,
}) => {
  const [activeTab, setActiveTab] = useState<GuideTabId>('controls');
  const theme =
    CHASSIS_THEMES.find((t) => t.id === chassisTheme) ?? CHASSIS_THEMES[0];

  return (
    <div className="space-y-3.5">
      {/* Top Bar: Back to Settings + Current Theme Pill */}
      <div
        className="flex items-center justify-between gap-2 rounded-xl border px-3 py-2"
        style={{
          borderColor: `${theme.swatchRim}55`,
          background: `linear-gradient(180deg, ${theme.swatchTop}55 0%, ${theme.swatchBody}88 100%)`,
        }}
      >
        <button
          type="button"
          onClick={onBackToSettings}
          className="flex items-center gap-1.5 rounded-lg border border-white/15 bg-black/45 px-2.5 py-1.5 text-[11px] font-semibold text-white transition-colors hover:border-white/35"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          กลับหน้าตั้งค่า
        </button>

        <div className="flex items-center gap-1.5 text-right">
          <BookOpen className="h-3.5 w-3.5" style={{ color: theme.swatchAccent }} />
          <span className="font-mono text-[10px] font-bold tracking-wider text-[#e5e9f0]">
            TK USER GUIDE
          </span>
        </div>
      </div>

      {/* Category Selector Tabs (Mobile-Friendly 2x2 Grid) */}
      <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-white/10 bg-[#0b0c10] p-1.5">
        {GUIDE_TABS.map((tab) => {
          const Icon = tab.icon;
          const selected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              aria-pressed={selected}
              style={
                selected
                  ? {
                      borderColor: `${theme.swatchAccent}99`,
                      backgroundColor: `${theme.swatchTop}88`,
                      boxShadow: `0 0 12px ${theme.swatchAccent}24`,
                    }
                  : undefined
              }
              className={`flex h-9 items-center justify-center gap-1.5 rounded-lg border px-2 text-[11px] font-bold transition-all whitespace-nowrap ${
                selected
                  ? 'text-white'
                  : 'border-transparent bg-[#14161c] text-[#9aa1af] hover:border-white/15 hover:text-white'
              }`}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab 1: Knobs, Buttons & Footswitches */}
      {activeTab === 'controls' && (
        <div className="space-y-2.5 text-xs leading-relaxed text-[#d7dce5]">
          <GuideCard title="ปุ่มหมุนหลักทั้ง 4 ตัว (Rotary Knobs)" accent={theme.swatchAccent}>
            <GuideItem
              tag="VOLUME"
              desc="ปรับความดังเอาต์พุตหลัก (0–11) ของเสียงร้องหรือกีตาร์ก่อนออกลำโพง/มิกเซอร์"
            />
            <GuideItem
              tag="PRESET / EDIT"
              desc="หมุนซ้าย–ขวาเพื่อเลื่อนเบอร์ Preset · แตะ 1 ครั้งเพื่อเปิดหน้าปรับละเอียด EDIT FX · กดค้างเพื่อบันทึก (SAVE) ทับเบอร์ปัจจุบัน"
            />
            <GuideItem
              tag="SPEED / DRIVE"
              desc="ในโหมด VOCAL ใช้ปรับความเร็ว Auto-Tune (ช้าเนียน ↔ เร็วสุด) · ในโหมด GUITAR ปรับความแตก (Overdrive)"
            />
            <GuideItem
              tag="HUMANIZE / CHORUS"
              desc="ในโหมด VOCAL ใช้รักษาลูกคอธรรมชาติไม่ให้แข็ง · ในโหมด GUITAR ปรับความเข้มเสียง Chorus"
            />
          </GuideCard>

          <GuideCard title="ปุ่มกดหน้าเครื่อง & แถบเครื่องมือบน" accent={theme.swatchAccent}>
            <GuideItem
              tag="IN / USB / TEST"
              desc="IN = เปิด-ปิดรับเสียงไมค์/กีตาร์สด · USB = เลือกซาวด์การ์ดและดูมิเตอร์ไฟเข้า-ออก · TEST = ฟังเสียงตัวอย่างเอฟเฟ็กต์"
            />
            <GuideItem
              tag="EDIT FX"
              desc="เปิดหน้าปรับจูนทุกเอฟเฟ็กต์ด้วยปุ่มหมุน (EQ/Gate, Comp, Tune, Harm/Oct, Mod, Rev/Delay, Drive, Vocoder)"
            />
            <GuideItem
              tag="RGB + โหมดไฟ"
              desc="แตะ [RGB] 1 ครั้งเพื่อเปิด-ปิดไฟ · แตะปุ่มชื่อโหมดข้าง ๆ เพื่อสลับพรีเซ็ตไฟทันที · กดค้าง [RGB] เพื่อเปิดหน้าตั้งค่าไฟ"
            />
            <GuideItem
              tag="PRESET / KEY / TUNER"
              desc="PRESET = เลือกรายการ Preset ทั้งหมด · KEY = ตั้งคีย์และสเกลเพลง · TUNER (โหมดกีตาร์) = เครื่องตั้งสายพร้อมตัดเสียงอัตโนมัติ"
            />
            <GuideItem
              tag="AUTO-TUNE / HARMONY / FX"
              desc="ปุ่มไฟลัดสำหรับเปิด-ปิดการทำงานของแต่ละโมดูลสด ๆ (ในโหมดกีตาร์จะเป็น OVERDRIVE / CHORUS / FX)"
            />
            <GuideItem
              tag="ปุ่มเปิด-ปิด (ใต้โลโก้)"
              desc="ปุ่มโลหะขาวเงินพร้อมไฟ LED: กดเพื่อพักเครื่อง/ตัดเสียงออกทั้งหมด (STANDBY · MUTED) โดยไม่หลุดจากการตั้งค่าเดิม"
            />
          </GuideCard>

          <GuideCard title="ฟุตสวิตช์โลหะด้านล่าง (Footswitches)" accent={theme.swatchAccent}>
            <GuideItem
              tag="ซ้าย (▽ / — A/B)"
              desc="โหมด VOCAL: แตะถอยเบอร์ Preset, กดค้างเทียบเสียง A/B · โหมด GUITAR: แตะ 1 ครั้งสลับ Mode A (Rhythm) ↔ Mode B (Lead) ทันที"
            />
            <GuideItem
              tag="ขวา (△ / — TALK / TUNER)"
              desc="โหมด VOCAL: แตะเดินหน้า Preset, กดค้างเปิดโหมด TALK (ตัดเอฟเฟ็กต์เพื่อพูดคุยหน้าเวที) · โหมด GUITAR: กดค้างเข้าเครื่องตั้งสาย"
            />
          </GuideCard>

          <HighlightBox
            type="tip"
            text="ทริคหน้างาน: เมื่อจูนเสียงจนถูกใจแล้วให้สังเกตจุดสีส้มบนหน้าจอ OLED แล้วกดค้างปุ่มหมุน PRESET/EDIT (หรือกดปุ่มบันทึกใน EDIT FX) เพื่อบันทึกทับลง Preset ถาวร"
          />
        </div>
      )}

      {/* Tab 2: VOCAL & GUITAR Modes */}
      {activeTab === 'modes' && (
        <div className="space-y-2.5 text-xs leading-relaxed text-[#d7dce5]">
          <GuideCard title="โหมด VOCAL (Preset 01–14)" accent={theme.swatchAccent}>
            <GuideItem
              tag="Auto-Tune (Tune)"
              desc="ตั้ง KEY & SCALE ให้ตรงกับเพลงก่อน จากนั้นหมุน Retune Speed (สูง = ดึงเข้าโน้ตเป๊ะ/แนว T-Pain, กลาง-ต่ำ = เนียนธรรมชาติ), Humanize, และ Mix (สัดส่วนเสียงปรับจูน)"
            />
            <GuideItem
              tag="เสียงผู้หญิง / เสียงเด็ก"
              desc="เลือกในแท็บ Tune (Female / Child) หรือเลือก Preset 13 (Female Voice) และ 14 (Child Voice) ปรับละเอียดด้วย Pitch (Semitones) และ Formant เพื่อให้เนื้อเสียงใสสมจริง"
            />
            <GuideItem
              tag="EQ, Comp & Space"
              desc="จูนครบทั้ง Noise Gate, 3-Band EQ + HPF, Compressor, เสียงประสาน Harmony/Octave, Doubler/Chorus, Delay/Reverb 4 แบบ, Drive/Radio และ Vocoder"
            />
          </GuideCard>

          <GuideCard title="โหมด GUITAR & ลำดับเอฟเฟ็กต์ (G1–G8)" accent={theme.swatchAccent}>
            {/* Signal Chain Diagram */}
            <div className="mb-2 rounded-lg border border-white/10 bg-[#090a0d] px-2.5 py-2">
              <div className="mb-1 font-mono text-[9px] font-bold tracking-wider text-[#9aa1af]">
                GUITAR SIGNAL CHAIN (ลำดับการเดินเสียง)
              </div>
              <div className="flex flex-wrap items-center gap-1 font-mono text-[9.5px] font-bold text-amber-200">
                <span>HPF</span>
                <span className="text-[#6d7483]">→</span>
                <span>Compressor</span>
                <span className="text-[#6d7483]">→</span>
                <span>Overdrive</span>
                <span className="text-[#6d7483]">→</span>
                <span>Chorus</span>
                <span className="text-[#6d7483]">→</span>
                <span>Delay</span>
                <span className="text-[#6d7483]">→</span>
                <span>Reverb</span>
              </div>
            </div>

            <GuideItem
              tag="Dual Mode A / B"
              desc="ทุก Preset (G1–G8) เก็บค่าแยกอิสระ 2 ชุด: Mode A (สีฟ้า) สำหรับตีคอร์ด/คลีน และ Mode B (สีส้ม) สำหรับโซโล่/ดันเสียง เหยียบปุ่มซ้ายเพื่อสลับได้ทันที"
            />
            <GuideItem
              tag="Preset ที่ใช้บ่อย & Backing Track"
              desc="แนะนำจัดเสียงเก่งไว้ที่เบอร์ต้น ๆ (เช่น 01–04 หรือ G1–G3) เพื่อกดสลับเร็ว และสามารถเปิดเพลง Backing Track จากแอพเล่นเพลง/YouTube ควบคู่ระหว่างซ้อมได้"
            />
          </GuideCard>

          <HighlightBox
            type="warn"
            text="ข้อควรระวัง: สำหรับเสียงเด็กหรือเสียงผู้หญิง แนะนำปรับ Auto-Tune Mix และ Voice Mix คู่กับ Formant เพื่อไม่ให้เสียงสั่นหรือพร่าเมื่อร้องโน้ตสูง"
          />
        </div>
      )}

      {/* Tab 3: Wiring & Low Latency */}
      {activeTab === 'wiring' && (
        <div className="space-y-2.5 text-xs leading-relaxed text-[#d7dce5]">
          <GuideCard title="วิธีต่อสายเพื่อเสียงตรงจังหวะ (Zero-Latency)" accent={theme.swatchAccent}>
            <GuideItem
              tag="USB Audio Interface"
              desc="ต่อสาย USB / OTG เข้ากับซาวด์การ์ดหรือมิกเซอร์ดิจิทัล แล้วกดปุ่ม USB บนหน้าจอเพื่อเลือกอุปกรณ์ จากนั้นต่อสายแจ็ก 6.35 mm / XLR ออกลำโพง"
            />
            <GuideItem
              tag="สายแจ็ก 3.5 mm / TRS"
              desc="หากไม่มีซาวด์การ์ด ให้ใช้สายแยกไมค์/หูฟัง (TRRS) หรือต่อช่องหูฟังออกสาย 3.5 mm เข้าช่อง AUX/Line-In ของมิกเซอร์หรือตู้แอมป์"
            />
          </GuideCard>

          <GuideCard title="วิธีแก้เสียงจี่ / เสียงฮัม และป้องกันไมค์หอน" accent={theme.swatchAccent}>
            <GuideItem
              tag="ตัดเสียงฮัม & เสียงรบกวน"
              desc="เปิด HPF (ตั้งช่วง 85–120 Hz สำหรับร้อง) เพื่อลดเสียงลม/ฮัมต่ำ และเปิด Noise Gate ในแท็บ EQ/Gate เพื่อตัดเสียงซ่าตอนหยุดร้องหรือหยุดดีด"
            />
            <GuideItem
              tag="ป้องกันเสียงคลิปแตก (PEAK)"
              desc="สังเกตไฟ PEAK มุมขวาบน ถ้ากระพริบแดงบ่อยให้ลด Gain ที่ซาวด์การ์ดหรือลดปุ่ม VOLUME ลงเล็กน้อย และแตะไฟ PEAK เพื่อล้างสถานะ"
            />
            <GuideItem
              tag="ลดโอกาสไมค์หอน (Feedback)"
              desc="อย่ายืนหันหัวไมค์เข้าหน้าลำโพงโดยตรง ลดระดับ Reverb/Delay ลงในห้องแคบ และค่อย ๆ ดัน VOLUME ขึ้นทีละน้อย"
            />
          </GuideCard>

          <HighlightBox
            type="warn"
            text="ห้ามต่อลำโพงหรือหูฟัง Bluetooth ขณะร้องสด/เล่นกีตาร์! เพราะระบบ Bluetooth มีความหน่วงสูง (150–300 ms) ทำให้เสียงออกไม่ตรงจังหวะ ควรใช้การต่อสายเสมอ"
          />
        </div>
      )}

      {/* Tab 4: Themes & RGB Edge Glow */}
      {activeTab === 'theme_rgb' && (
        <div className="space-y-2.5 text-xs leading-relaxed text-[#d7dce5]">
          <GuideCard title="การเปลี่ยนสีตัวเครื่อง (Chassis Theme)" accent={theme.swatchAccent}>
            <GuideItem
              tag="6 ธีมสีโลหะ"
              desc="เข้าเมนู SETUP (มุมซ้ายบน) แล้วเลือกสีเครื่องที่ต้องการ เช่น ดำด้าน, น้ำเงินเข้ม, แดงเวที, เทาไทเทเนียม, เขียวสตูดิโอ หรือทองแชมเปญ ระบบจำค่าให้อัตโนมัติ"
            />
          </GuideCard>

          <GuideCard title="การตั้งค่าไฟเส้นขอบและไฟวิ่งรอบโลโก้ RGB" accent={theme.swatchAccent}>
            <GuideItem
              tag="6 พรีเซ็ตไฟ RGB"
              desc="OFF (ปิดประหยัดแบต) · STATIC (สีเดียวคงที่) · BREATH (หรี่เข้า-ออกนุ่ม) · CYCLE (ไล่เฉด RGB วนรอบ) · PULSE (ขยับตามเสียงสด) · MODE (ฟ้า-ม่วงสำหรับ VOCAL / ส้ม-แดงสำหรับ GUITAR)"
            />
            <GuideItem
              tag="ไฟวิ่งวนรอบโลโก้"
              desc="เมื่อเปิดใช้งาน RGB จะมีวงแสงไฟวิ่งวนรอบโลโก้ TK Vocal FX ตรงกลางเครื่องโดยอัตโนมัติ และกระพริบแดงแจ้งเตือนร่วมกับไฟ PEAK เมื่อเสียงแรงเกิน"
            />
            <GuideItem
              tag="4 ปุ่มหมุนตั้งค่าไฟ"
              desc="ปรับ BRIGHTNESS (ความสว่าง), SPEED (ความเร็ว), THICKNESS (ความหนาเส้นขอบ) และ GLOW (รัศมีฟุ้ง) รวมถึงเลือกสีเฉพาะตัวได้ในหน้า SETUP"
            />
          </GuideCard>

          <HighlightBox
            type="tip"
            text="ไฟเส้นขอบและวงไฟโลโก้ประมวลผลผ่าน GPU ล้วน จึงไม่กินทรัพยากรเสียงสด (Audio Engine) หากเล่นในที่มืดแนะนำตั้ง BRIGHTNESS 50–70% เพื่อถนอมสายตา"
          />
        </div>
      )}
    </div>
  );
};

const GuideCard: React.FC<{
  title: string;
  accent: string;
  children: React.ReactNode;
}> = ({ title, accent, children }) => (
  <div className="rounded-xl border border-white/10 bg-[#0d0e13] p-3 shadow-inner">
    <div className="mb-2 flex items-center gap-2 border-b border-white/8 pb-1.5">
      <span
        className="h-2 w-2 shrink-0 rounded-full"
        style={{ backgroundColor: accent, boxShadow: `0 0 8px ${accent}` }}
      />
      <h3 className="text-[11.5px] font-bold tracking-wide text-white">{title}</h3>
    </div>
    <div className="space-y-2">{children}</div>
  </div>
);

const GuideItem: React.FC<{ tag: string; desc: string }> = ({ tag, desc }) => (
  <div className="flex items-start gap-2">
    <span className="mt-0.5 shrink-0 rounded border border-white/15 bg-[#181b23] px-1.5 py-0.5 font-mono text-[9px] font-bold tracking-wide text-[#f1f5f9]">
      {tag}
    </span>
    <p className="text-[11px] leading-relaxed text-[#c6ccd6]">{desc}</p>
  </div>
);

const HighlightBox: React.FC<{ type: 'tip' | 'warn'; text: string }> = ({
  type,
  text,
}) => {
  const isWarn = type === 'warn';
  return (
    <div
      className={`flex items-start gap-2 rounded-xl border px-3 py-2.5 text-[11px] leading-relaxed ${
        isWarn
          ? 'border-amber-400/40 bg-amber-500/10 text-amber-100'
          : 'border-emerald-400/35 bg-emerald-500/10 text-emerald-100'
      }`}
    >
      {isWarn ? (
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
      ) : (
        <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
      )}
      <span>{text}</span>
    </div>
  );
};

/* Keep unused icon check clean if extended later */
export const GuideQuickBadge: React.FC<{
  accent: string;
  onClick: () => void;
}> = ({ accent, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className="group flex w-full items-center justify-between gap-2.5 rounded-xl border px-3.5 py-2.5 text-left transition-all hover:brightness-110"
    style={{
      borderColor: `${accent}66`,
      background: `linear-gradient(135deg, ${accent}1a 0%, #101217 100%)`,
    }}
  >
    <div className="flex min-w-0 items-center gap-2.5">
      <div
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-black/40 font-mono text-xs font-extrabold text-white"
        style={{ boxShadow: `0 0 10px ${accent}33` }}
      >
        ?
      </div>
      <div className="min-w-0">
        <div className="flex items-center gap-1.5 text-xs font-bold text-white">
          <span>คู่มือการใช้งาน (User Guide)</span>
          <Sparkles className="h-3 w-3 shrink-0" style={{ color: accent }} />
        </div>
        <div className="truncate text-[10px] text-[#aeb5c2]">
          ปุ่มหมุน · โหมดร้อง/กีตาร์ · ต่อสายลดดีเลย์ · ไฟ RGB
        </div>
      </div>
    </div>
    <span className="shrink-0 rounded-md border border-white/15 bg-black/40 px-2 py-1 font-mono text-[9.5px] font-bold tracking-wider text-white group-hover:border-white/35">
      GUIDE
    </span>
  </button>
);

export type { GuideTabId };
export { CheckCircle2 };
