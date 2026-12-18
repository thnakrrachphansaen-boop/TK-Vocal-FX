# TK Vocal FX

แอพประมวลผลเอฟเฟ็กต์เสียงร้องและกีตาร์สดสไตล์ฮาร์ดแวร์เปดัลโลหะอโนไดซ์ (Hardware Stompbox UI) ออกแบบมาเพื่อใช้งานจริงบนหน้าจอมือถือ ทั้งตอนซ้อมและขึ้นเวที พร้อมระบบประมวลผลเสียงเรียลไทม์ผ่าน Web Audio API ที่ความหน่วงต่ำ

<p align="center">
  <img src="public/assets/images/tk_vocal_fx_icon.jpg" alt="TK Vocal FX App Icon" width="140" />
</p>

---

## ความสามารถหลัก (Key Features)

### 1. โหมดเสียงร้อง (`VOCAL MODE` · Preset `01–14`)
- **Auto-Tune & Pitch Correction:** ตั้งคีย์ (`C–B`) และสเกล (`Chromatic`, `Major`, `Minor`) ปรับ **Retune Speed**, **Humanize**, และ **Auto-Tune Mix** ได้ละเอียดด้วยปุ่มหมุนโลหะ
- **Voice Character (โทนเสียงผู้หญิง / เสียงเด็ก):** รองรับคาแรกเตอร์เสียง `Normal`, `Female (+4 st)` และ `Child (+7 st)` พร้อมปุ่มหมุนปรับ **Pitch (Semitones)**, **Formant**, และ **Mix** แยกอิสระ (หรือเรียกใช้ทันทีจาก Preset `13 Female Voice` และ `14 Child Voice`)
- **ชุดเอฟเฟ็กต์ครบเวทีใน `EDIT FX`:**
  - **EQ / Gate:** High-Pass Filter (`HPF`), Noise Gate, De-Esser, 3-Band EQ
  - **Compressor:** คุมความแน่นของเสียงร้องสด
  - **Harm / Oct:** เสียงประสาน (`+3`, `+5`, `-3`, `+8`, `+3/+5`) และ Octave
  - **Mod:** Doubler / Stereo Widener / Chorus / Tremolo
  - **Rev / Delay:** Reverb 4 สไตล์ (`Room`, `Hall`, `Plate`, `Cathedral`) + Stereo Ping-Pong Delay
  - **Drive / LoFi & Vocoder:** Overdrive, เอฟเฟ็กต์วิทยุ/โทรโข่ง, และ Synth Vocoder
- **โหมด TALK:** กดค้างฟุตสวิตช์ขวาเพื่อบายพาสเอฟเฟ็กต์ชั่วคราวสำหรับพูดคุยกับผู้ชม

### 2. โหมดกีตาร์ (`GUITAR MODE` · Preset `G1–G8` Dual A/B)
- **ลำดับการเดินสัญญาณกีตาร์ (Guitar Signal Chain):**
  ```text
  Input → HPF → Noise Gate → Compressor → Overdrive → Chorus → Stereo Delay → Reverb → Master Limiter
  ```
- **ระบบ 2 ช่องอิสระ (`Mode A / Mode B`):** แต่ละเบอร์ Preset (`G1–G8`) บันทึกค่าได้ 2 ชุดแยกกัน (เช่น `Mode A สีฟ้า` สำหรับตีคอร์ด/คลีน และ `Mode B สีส้ม` สำหรับโซโล่/ดัน Volume) เหยียบฟุตสวิตช์ซ้าย 1 แตะเพื่อสลับทันที
- **Chromatic Tuner:** เครื่องตั้งสายในตัวบนหน้าจอ OLED (กดปุ่ม `TUNER` หรือกดค้างฟุตสวิตช์ขวา) พร้อมตัดเสียงเอาต์พุตอัตโนมัติขณะจูนสาย
- **Preset ใช้บ่อย & Backing Track:** บันทึกเสียงโปรดไว้ที่ Preset เบอร์ต้น ๆ (`01–04` / `G1–G3`) หรือปรับค่าแล้วกดค้างปุ่มหมุน `PRESET/EDIT` เพื่อบันทึกทับถาวร และสามารถเปิดเพลง Backing Track จากแอพเล่นเพลงหรือ YouTube ควบคู่ระหว่างซ้อมได้

### 3. ฮาร์ดแวร์ UI, ธีมสี, ไฟเส้น RGB และคู่มือในตัว
- **ตัวเครื่องโลหะอโนไดซ์ 6 ธีมสี:** `Stealth Matte Black`, `Midnight Navy & Silver`, `Crimson Stage Red`, `Titanium Gunmetal`, `Emerald Studio`, `Gold / Champagne Edition`
- **ปุ่มเปิด-ปิด (`ON / OFF`) สีขาวเงินพร้อมไฟ LED:** ตัดเสียงเข้าสู่โหมดสแตนด์บาย (`STANDBY · MUTED`) ได้ทันทีโดยไม่ล้างค่าที่จูนไว้
- **ไฟเส้นขอบ RGB & วงไฟวิ่งวนรอบโลโก้:**
  - 6 พรีเซ็ตไฟ (`OFF`, `STATIC`, `BREATH`, `CYCLE`, `PULSE`, `MODE`) พร้อมไฟวิ่งวนรอบโลโก้ `TK Vocal FX` สีขาวเงิน
  - **ปุ่มลัดบนแถบเครื่องมือบน:** แตะ `[RGB]` เพื่อเปิด-ปิด, แตะปุ่มพรีเซ็ตข้าง ๆ เพื่อเปลี่ยนโหมดไฟ, หรือกดค้าง `[RGB]` เพื่อเข้าหน้าตั้งค่าไฟ
  - ปรับ **Color**, **Brightness**, **Speed**, **Thickness**, **Glow**, และ **Audio Reactive** (กระพริบตามเสียงและเตือน `PEAK`) ทำงานบน GPU ล้วน ไม่รบกวนความลื่นไหลของเสียง
- **คู่มือการใช้งานในแอพ (`User Guide`):** เข้าได้จาก `SETUP` (มุมซ้ายบน) → **`คู่มือการใช้งาน / [?] GUIDE`** แบ่ง 4 หมวดชัดเจนและปรับสีตามธีมเครื่อง

---

## การติดตั้งและบิลด์โปรเจกต์ (Build & Run)

### ความต้องการของระบบ
- Node.js 18+ และ npm (สำหรับรัน/บิลด์ตัวแอพเว็บและสร้างไฟล์ `dist/` สำหรับแพ็กเกจ WebView / TWA / Capacitor Android APK)

### ขั้นตอนการติดตั้งและทดสอบ
```bash
# 1. ติดตั้งแพ็กเกจทั้งหมด
npm install

# 2. รันโหมดพัฒนาบนพอร์ต 3000
npm run dev

# 3. ตรวจสอบ TypeScript
npm run lint

# 4. บิลด์ไฟล์พร้อมใช้งาน (จะได้โฟลเดอร์ dist/)
npm run build
```

> **หมายเหตุการแพ็กเป็น Android APK:** หากนำไฟล์บิลด์ (`dist/`) ไปหุ้มด้วย Capacitor / TWA / Android WebView เพื่อสร้างไฟล์ `.apk` ใน Android Studio สามารถวางไฟล์โปรเจกต์ Android ควบคู่ในรีโพซิทอรีนี้ได้ทันที โดย `.gitignore` ได้กันไฟล์บิลด์และไฟล์ชั่วคราวของ Android (`build/`, `.gradle/`, `local.properties`, `*.iml`, `.idea/`, `*.apk`, `*.keystore`) ไว้ให้เรียบร้อยแล้ว

---

## ข้อควรระวังสำคัญ: การต่อสายเพื่อหลีกเลี่ยงดีเลย์ (Low-Latency Wiring)

1. **หลีกเลี่ยงหูฟังหรือลำโพง Bluetooth ขณะร้องสด / เล่นกีตาร์สด:** สัญญาณไร้สาย Bluetooth มีความหน่วงเสียง (Latency) สูงราว 150–300 ms ทำให้เสียงร้องหรือกีตาร์ออกไม่ตรงจังหวะ
2. **แนะนำการเชื่อมต่อแบบมีสายเท่านั้น:**
   - **USB Audio Interface / Sound Card:** ต่อเข้ามือถือผ่านสาย **USB / OTG** แล้วกดปุ่ม `USB` บนแถบด้านบนเพื่อเลือกอินพุต จากนั้นต่อสาย **TRS / XLR** จากซาวด์การ์ดเข้ามิกเซอร์หรือลำโพง
   - **สายแจ็ก 3.5 mm:** ต่อออกทางช่องหูฟัง/อะแดปเตอร์สายตรงเข้าช่อง `LINE IN` / `AUX` ของตู้แอมป์หรือมิกเซอร์
3. **ป้องกันเสียงฮัม / เสียงจี่ / ไมค์หอน:** เปิด **HPF (`85–120 Hz`)** และ **Noise Gate** ในแท็บ `EQ/Gate`, อย่าหันไมโครโฟนเข้าหน้าลำโพงโดยตรง, และคอยเช็กไฟ `PEAK` มุมขวาบนไม่ให้กระพริบแดงค้าง

---

## ขั้นตอนการนำโค้ดขึ้น GitHub และสร้าง Release (.apk)

ดูรายละเอียดคำสั่ง Git และวิธีอัปโหลดไฟล์ติดตั้ง `.apk` บน GitHub Releases ด้านล่าง:

```bash
git init
git add .
git commit -m "Release TK Vocal FX"
git branch -M main
git remote add origin https://github.com/<USERNAME>/<REPO_NAME>.git
git push -u origin main
```
