import type { AndroidProjectFile } from './androidPhase1';

export const PHASE3_FILES: AndroidProjectFile[] = [
  {
    path: 'app/src/main/java/com/tkvocalfx/app/audio/VocalFxNative.kt',
    phase: 3,
    language: 'kotlin',
    summaryTh: 'Kotlin JNI wrapper, data class ของพารามิเตอร์ และ Preset สำเร็จรูป "พูด / MC", "เพลงเร็ว", "เพลงช้า"',
    content: `package com.tkvocalfx.app.audio

data class VocalFxParams(
    val micGain: Float = 1.1f,
    val dryLevel: Float = 0.95f,
    val echoLevel: Float = 0.34f,
    val reverbLevel: Float = 0.28f,
    val masterGain: Float = 1.0f,
    val bypass: Boolean = false,
    val hpfFreqHz: Float = 95f,
    val eqLowDb: Float = 0.5f,
    val eqMidDb: Float = 1.5f,
    val eqHighDb: Float = 3.0f,
    val compThresholdDb: Float = -20f,
    val compRatio: Float = 4.5f,
    val limiterEnabled: Boolean = true,
    val echoTimeMs: Float = 215f,
    val echoFeedback: Float = 0.34f,
    val echoLowCutHz: Float = 260f,
    val echoHighCutHz: Float = 3800f,
    val reverbPreDelayMs: Float = 24f,
    val reverbDecaySec: Float = 1.65f,
    val reverbDampingHz: Float = 5200f
)

data class EngineTelemetry(
    val peakIn: Float = 0f,
    val peakOutL: Float = 0f,
    val peakOutR: Float = 0f,
    val clipped: Boolean = false,
    val latencyMs: Float = 0f,
    val xRunCount: Int = 0,
    val sampleRate: Int = 48000
)

enum class VocalPreset(val id: String, val label: String, val params: VocalFxParams) {
    MC(
        id = "mc",
        label = "พูด / MC",
        params = VocalFxParams(
            micGain = 1.05f,
            dryLevel = 1.0f,
            echoLevel = 0.08f,
            reverbLevel = 0.14f,
            hpfFreqHz = 110f,
            eqLowDb = -1.5f,
            eqMidDb = 2.5f,
            eqHighDb = 2.0f,
            compThresholdDb = -18f,
            compRatio = 4.0f,
            echoTimeMs = 140f,
            echoFeedback = 0.18f,
            echoLowCutHz = 280f,
            echoHighCutHz = 3200f,
            reverbPreDelayMs = 18f,
            reverbDecaySec = 0.9f,
            reverbDampingHz = 4200f
        )
    ),
    FAST(
        id = "fast",
        label = "เพลงเร็ว",
        params = VocalFxParams(
            micGain = 1.1f,
            dryLevel = 0.95f,
            echoLevel = 0.34f,
            reverbLevel = 0.28f,
            hpfFreqHz = 95f,
            eqLowDb = 0.5f,
            eqMidDb = 1.5f,
            eqHighDb = 3.0f,
            compThresholdDb = -20f,
            compRatio = 4.5f,
            echoTimeMs = 215f,
            echoFeedback = 0.34f,
            echoLowCutHz = 260f,
            echoHighCutHz = 3800f,
            reverbPreDelayMs = 24f,
            reverbDecaySec = 1.65f,
            reverbDampingHz = 5200f
        )
    ),
    SLOW(
        id = "slow",
        label = "เพลงช้า",
        params = VocalFxParams(
            micGain = 1.12f,
            dryLevel = 0.90f,
            echoLevel = 0.44f,
            reverbLevel = 0.52f,
            hpfFreqHz = 85f,
            eqLowDb = 1.5f,
            eqMidDb = 0.5f,
            eqHighDb = 2.5f,
            compThresholdDb = -22f,
            compRatio = 3.5f,
            echoTimeMs = 360f,
            echoFeedback = 0.46f,
            echoLowCutHz = 240f,
            echoHighCutHz = 3400f,
            reverbPreDelayMs = 42f,
            reverbDecaySec = 3.1f,
            reverbDampingHz = 4600f
        )
    )
}

object VocalFxNative {
    init {
        System.loadLibrary("tkvocalfx_native")
    }

    external fun nativeStart(
        inputDeviceId: Int,
        outputDeviceId: Int,
        sampleRate: Int,
        framesPerBurst: Int
    ): Boolean

    external fun nativeStop()

    external fun nativeUpdateParams(
        micGain: Float,
        dryLevel: Float,
        echoLevel: Float,
        reverbLevel: Float,
        masterGain: Float,
        bypass: Boolean,
        hpfFreqHz: Float,
        eqLowDb: Float,
        eqMidDb: Float,
        eqHighDb: Float,
        compThresholdDb: Float,
        compRatio: Float,
        limiterEnabled: Boolean,
        echoTimeMs: Float,
        echoFeedback: Float,
        echoLowCutHz: Float,
        echoHighCutHz: Float,
        reverbPreDelayMs: Float,
        reverbDecaySec: Float,
        reverbDampingHz: Float
    )

    external fun nativeGetTelemetry(): FloatArray
    external fun nativeClearClip()

    fun pushParams(p: VocalFxParams) {
        nativeUpdateParams(
            p.micGain, p.dryLevel, p.echoLevel, p.reverbLevel, p.masterGain,
            p.bypass,
            p.hpfFreqHz, p.eqLowDb, p.eqMidDb, p.eqHighDb,
            p.compThresholdDb, p.compRatio, p.limiterEnabled,
            p.echoTimeMs, p.echoFeedback, p.echoLowCutHz, p.echoHighCutHz,
            p.reverbPreDelayMs, p.reverbDecaySec, p.reverbDampingHz
        )
    }

    fun readTelemetry(): EngineTelemetry {
        val raw = nativeGetTelemetry()
        return EngineTelemetry(
            peakIn = raw[0],
            peakOutL = raw[1],
            peakOutR = raw[2],
            clipped = raw[3] > 0.5f,
            latencyMs = raw[4],
            xRunCount = raw[5].toInt(),
            sampleRate = raw[6].toInt().takeIf { it > 0 } ?: 48000
        )
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/tkvocalfx/app/audio/UsbAudioManager.kt',
    phase: 3,
    language: 'kotlin',
    summaryTh: 'ตรวจจับ TYPE_USB_DEVICE / TYPE_USB_HEADSET ด้วย AudioDeviceCallback พร้อมสั่งรีสตาร์ทสตรีม Oboe อัตโนมัติเมื่อเสียบ-ถอดสาย USB',
    content: `package com.tkvocalfx.app.audio

import android.content.Context
import android.media.AudioDeviceCallback
import android.media.AudioDeviceInfo
import android.media.AudioManager
import android.os.Handler
import android.os.Looper

data class UsbRoutingState(
    val inputDeviceId: Int = 0,
    val outputDeviceId: Int = 0,
    val deviceLabel: String = "ไมค์ / ลำโพงในตัวเครื่อง",
    val isUsbConnected: Boolean = false,
    val sampleRate: Int = 48000,
    val framesPerBurst: Int = 192
)

class UsbAudioManager(
    context: Context,
    private val onRoutingChanged: (UsbRoutingState) -> Unit
) {
    private val audioManager = context.getSystemService(Context.AUDIO_SERVICE) as AudioManager
    private val mainHandler = Handler(Looper.getMainLooper())
    private var registered = false

    private val callback = object : AudioDeviceCallback() {
        override fun onAudioDevicesAdded(addedDevices: Array<out AudioDeviceInfo>?) {
            dispatchCurrentRouting()
        }

        override fun onAudioDevicesRemoved(removedDevices: Array<out AudioDeviceInfo>?) {
            dispatchCurrentRouting()
        }
    }

    fun start() {
        if (!registered) {
            audioManager.registerAudioDeviceCallback(callback, mainHandler)
            registered = true
        }
        dispatchCurrentRouting()
    }

    fun stop() {
        if (registered) {
            audioManager.unregisterAudioDeviceCallback(callback)
            registered = false
        }
    }

    fun queryRouting(): UsbRoutingState {
        val inputs = audioManager.getDevices(AudioManager.GET_DEVICES_INPUTS)
        val outputs = audioManager.getDevices(AudioManager.GET_DEVICES_OUTPUTS)

        val usbIn = inputs.firstOrNull { isUsbType(it.type) }
        val usbOut = outputs.firstOrNull { isUsbType(it.type) }

        val nativeSampleRate = audioManager
            .getProperty(AudioManager.PROPERTY_OUTPUT_SAMPLE_RATE)
            ?.toIntOrNull() ?: 48000

        val nativeBurst = audioManager
            .getProperty(AudioManager.PROPERTY_OUTPUT_FRAMES_PER_BUFFER)
            ?.toIntOrNull() ?: 192

        val preferredRate = when {
            usbIn?.sampleRates?.contains(48000) == true -> 48000
            usbIn?.sampleRates?.isNotEmpty() == true -> usbIn.sampleRates.maxOrNull() ?: nativeSampleRate
            else -> nativeSampleRate
        }

        val isUsb = usbIn != null || usbOut != null
        val label = when {
            usbIn != null -> "USB: \${usbIn.productName}"
            usbOut != null -> "USB Out: \${usbOut.productName}"
            else -> "Internal Audio (ยังไม่พบซาวด์การ์ด USB)"
        }

        return UsbRoutingState(
            inputDeviceId = usbIn?.id ?: 0,
            outputDeviceId = usbOut?.id ?: 0,
            deviceLabel = label,
            isUsbConnected = isUsb,
            sampleRate = preferredRate,
            framesPerBurst = nativeBurst
        )
    }

    private fun dispatchCurrentRouting() {
        onRoutingChanged(queryRouting())
    }

    private fun isUsbType(type: Int): Boolean {
        return type == AudioDeviceInfo.TYPE_USB_DEVICE ||
               type == AudioDeviceInfo.TYPE_USB_HEADSET ||
               type == AudioDeviceInfo.TYPE_USB_ACCESSORY
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/tkvocalfx/app/data/PresetPreferences.kt',
    phase: 3,
    language: 'kotlin',
    summaryTh: 'บันทึกค่าล่าสุดและ Preset ปัจจุบันลง DataStore Preferences เปิดแอพใหม่ก็พร้อมใช้งานทันที',
    content: `package com.tkvocalfx.app.data

import android.content.Context
import androidx.datastore.preferences.core.booleanPreferencesKey
import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.core.floatPreferencesKey
import androidx.datastore.preferences.core.stringPreferencesKey
import androidx.datastore.preferences.preferencesDataStore
import com.tkvocalfx.app.audio.VocalFxParams
import kotlinx.coroutines.flow.first

private val Context.vocalDataStore by preferencesDataStore(name = "tk_vocal_fx_prefs")

class PresetPreferences(private val context: Context) {
    private object Keys {
        val ACTIVE_PRESET = stringPreferencesKey("active_preset")
        val MIC_GAIN = floatPreferencesKey("mic_gain")
        val DRY_LEVEL = floatPreferencesKey("dry_level")
        val ECHO_LEVEL = floatPreferencesKey("echo_level")
        val REVERB_LEVEL = floatPreferencesKey("reverb_level")
        val MASTER_GAIN = floatPreferencesKey("master_gain")
        val BYPASS = booleanPreferencesKey("bypass")
        val HPF_FREQ = floatPreferencesKey("hpf_freq")
        val EQ_LOW = floatPreferencesKey("eq_low")
        val EQ_MID = floatPreferencesKey("eq_mid")
        val EQ_HIGH = floatPreferencesKey("eq_high")
        val ECHO_TIME = floatPreferencesKey("echo_time")
        val ECHO_FB = floatPreferencesKey("echo_fb")
        val REV_PREDELAY = floatPreferencesKey("rev_predelay")
        val REV_DECAY = floatPreferencesKey("rev_decay")
        val REV_DAMP = floatPreferencesKey("rev_damp")
    }

    suspend fun load(): Pair<String, VocalFxParams> {
        val prefs = context.vocalDataStore.data.first()
        val presetId = prefs[Keys.ACTIVE_PRESET] ?: "fast"
        val params = VocalFxParams(
            micGain = prefs[Keys.MIC_GAIN] ?: 1.1f,
            dryLevel = prefs[Keys.DRY_LEVEL] ?: 0.95f,
            echoLevel = prefs[Keys.ECHO_LEVEL] ?: 0.34f,
            reverbLevel = prefs[Keys.REVERB_LEVEL] ?: 0.28f,
            masterGain = prefs[Keys.MASTER_GAIN] ?: 1.0f,
            bypass = prefs[Keys.BYPASS] ?: false,
            hpfFreqHz = prefs[Keys.HPF_FREQ] ?: 95f,
            eqLowDb = prefs[Keys.EQ_LOW] ?: 0.5f,
            eqMidDb = prefs[Keys.EQ_MID] ?: 1.5f,
            eqHighDb = prefs[Keys.EQ_HIGH] ?: 3.0f,
            echoTimeMs = prefs[Keys.ECHO_TIME] ?: 215f,
            echoFeedback = prefs[Keys.ECHO_FB] ?: 0.34f,
            reverbPreDelayMs = prefs[Keys.REV_PREDELAY] ?: 24f,
            reverbDecaySec = prefs[Keys.REV_DECAY] ?: 1.65f,
            reverbDampingHz = prefs[Keys.REV_DAMP] ?: 5200f
        )
        return presetId to params
    }

    suspend fun save(presetId: String, p: VocalFxParams) {
        context.vocalDataStore.edit { prefs ->
            prefs[Keys.ACTIVE_PRESET] = presetId
            prefs[Keys.MIC_GAIN] = p.micGain
            prefs[Keys.DRY_LEVEL] = p.dryLevel
            prefs[Keys.ECHO_LEVEL] = p.echoLevel
            prefs[Keys.REVERB_LEVEL] = p.reverbLevel
            prefs[Keys.MASTER_GAIN] = p.masterGain
            prefs[Keys.BYPASS] = p.bypass
            prefs[Keys.HPF_FREQ] = p.hpfFreqHz
            prefs[Keys.EQ_LOW] = p.eqLowDb
            prefs[Keys.EQ_MID] = p.eqMidDb
            prefs[Keys.EQ_HIGH] = p.eqHighDb
            prefs[Keys.ECHO_TIME] = p.echoTimeMs
            prefs[Keys.ECHO_FB] = p.echoFeedback
            prefs[Keys.REV_PREDELAY] = p.reverbPreDelayMs
            prefs[Keys.REV_DECAY] = p.reverbDecaySec
            prefs[Keys.REV_DAMP] = p.reverbDampingHz
        }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/tkvocalfx/app/viewmodel/VocalFxViewModel.kt',
    phase: 3,
    language: 'kotlin',
    summaryTh: 'StateFlow ViewModel รวมการอัปเดตพารามิเตอร์แบบลื่น, อ่าน Peak Meter 30fps และจัดการ USB Hot-Plug บน Dispatchers.IO',
    content: `package com.tkvocalfx.app.viewmodel

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.tkvocalfx.app.audio.EngineTelemetry
import com.tkvocalfx.app.audio.UsbAudioManager
import com.tkvocalfx.app.audio.UsbRoutingState
import com.tkvocalfx.app.audio.VocalFxNative
import com.tkvocalfx.app.audio.VocalFxParams
import com.tkvocalfx.app.audio.VocalPreset
import com.tkvocalfx.app.data.PresetPreferences
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.isActive
import kotlinx.coroutines.launch

data class VocalFxUiState(
    val params: VocalFxParams = VocalPreset.FAST.params,
    val activePresetId: String = VocalPreset.FAST.id,
    val routing: UsbRoutingState = UsbRoutingState(),
    val telemetry: EngineTelemetry = EngineTelemetry(),
    val engineRunning: Boolean = false
)

class VocalFxViewModel(application: Application) : AndroidViewModel(application) {
    private val prefs = PresetPreferences(application)
    private val _state = MutableStateFlow(VocalFxUiState())
    val state: StateFlow<VocalFxUiState> = _state.asStateFlow()

    private var hasMicPermission = false
    private var meterJob: Job? = null
    private var saveJob: Job? = null

    private val usbAudioManager = UsbAudioManager(application) { routing ->
        _state.update { it.copy(routing = routing) }
        if (hasMicPermission) {
            restartEngine(routing)
        }
    }

    init {
        viewModelScope.launch {
            val (presetId, loadedParams) = prefs.load()
            _state.update { it.copy(activePresetId = presetId, params = loadedParams) }
            VocalFxNative.pushParams(loadedParams)
        }
    }

    fun onPermissionGranted() {
        hasMicPermission = true
        usbAudioManager.start()
        startMeterLoop()
    }

    fun stopEngine() {
        meterJob?.cancel()
        usbAudioManager.stop()
        viewModelScope.launch(Dispatchers.IO) {
            VocalFxNative.nativeStop()
            _state.update { it.copy(engineRunning = false) }
        }
    }

    fun selectPreset(preset: VocalPreset) {
        val nextParams = preset.params.copy(bypass = false)
        _state.update { it.copy(activePresetId = preset.id, params = nextParams) }
        VocalFxNative.pushParams(nextParams)
        scheduleSave(preset.id, nextParams)
    }

    fun updateParams(transform: (VocalFxParams) -> VocalFxParams) {
        val next = transform(_state.value.params)
        _state.update { it.copy(activePresetId = "custom", params = next) }
        VocalFxNative.pushParams(next)
        scheduleSave("custom", next)
    }

    fun toggleBypass() {
        val next = _state.value.params.copy(bypass = !_state.value.params.bypass)
        _state.update { it.copy(params = next) }
        VocalFxNative.pushParams(next)
        scheduleSave(_state.value.activePresetId, next)
    }

    fun clearClip() {
        VocalFxNative.nativeClearClip()
    }

    private fun restartEngine(routing: UsbRoutingState) {
        viewModelScope.launch(Dispatchers.IO) {
            val ok = VocalFxNative.nativeStart(
                inputDeviceId = routing.inputDeviceId,
                outputDeviceId = routing.outputDeviceId,
                sampleRate = routing.sampleRate,
                framesPerBurst = routing.framesPerBurst
            )
            if (ok) {
                VocalFxNative.pushParams(_state.value.params)
            }
            _state.update { it.copy(engineRunning = ok) }
        }
    }

    private fun startMeterLoop() {
        meterJob?.cancel()
        meterJob = viewModelScope.launch {
            while (isActive) {
                val t = VocalFxNative.readTelemetry()
                _state.update { it.copy(telemetry = t) }
                delay(33L) // ~30 fps smooth LED metering
            }
        }
    }

    private fun scheduleSave(presetId: String, params: VocalFxParams) {
        saveJob?.cancel()
        saveJob = viewModelScope.launch(Dispatchers.IO) {
            delay(350L)
            prefs.save(presetId, params)
        }
    }

    override fun onCleared() {
        super.onCleared()
        usbAudioManager.stop()
        VocalFxNative.nativeStop()
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/tkvocalfx/app/ui/theme/Theme.kt',
    phase: 3,
    language: 'kotlin',
    summaryTh: 'ธีม Dark Rackmount สีชาร์โคลด้าน + Amber Accent เพื่อลดแสงแยงตาบนเวทีร้องสด',
    content: `package com.tkvocalfx.app.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

object TkColors {
    val Canvas = Color(0xFF0D0F12)
    val Surface = Color(0xFF15181E)
    val SurfaceAlt = Color(0xFF1C2029)
    val Hairline = Color(0xFF262C38)
    val TextPrimary = Color(0xFFF1F3F5)
    val TextMuted = Color(0xFF9AA3B2)
    val Amber = Color(0xFFF59E0B)
    val Emerald = Color(0xFF10B981)
    val Crimson = Color(0xFFEF4444)
}

private val DarkScheme = darkColorScheme(
    primary = TkColors.Amber,
    onPrimary = Color(0xFF1A1200),
    background = TkColors.Canvas,
    surface = TkColors.Surface,
    onBackground = TkColors.TextPrimary,
    onSurface = TkColors.TextPrimary,
    outline = TkColors.Hairline
)

@Composable
fun TkVocalFxTheme(content: @Composable () -> Unit) {
    MaterialTheme(
        colorScheme = DarkScheme,
        content = content
    )
}
`,
  },
  {
    path: 'app/src/main/java/com/tkvocalfx/app/ui/components/PeakMeterBar.kt',
    phase: 3,
    language: 'kotlin',
    summaryTh: 'ตัววัดสัญญาณ LED Peak Meter แบบแบ่งช่องสีเขียว–เหลือง–แดง พร้อมปุ่มแตะล้างไฟ Clip',
    content: `package com.tkvocalfx.app.ui.components

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.tkvocalfx.app.ui.theme.TkColors
import kotlin.math.log10

@Composable
fun PeakMeterBar(
    label: String,
    peakLinear: Float,
    clipped: Boolean = false,
    onClearClip: () -> Unit = {}
) {
    val db = if (peakLinear <= 0.0005f) -60f else (20f * log10(peakLinear)).coerceIn(-60f, 3f)
    val norm = ((db + 60f) / 60f).coerceIn(0f, 1f)

    Row(
        modifier = Modifier
            .fillMaxWidth()
            .clickable(enabled = clipped, onClick = onClearClip)
            .padding(vertical = 4.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(10.dp)
    ) {
        Text(
            text = label,
            color = TkColors.TextMuted,
            fontSize = 11.sp,
            fontFamily = FontFamily.Monospace
        )
        Canvas(
            modifier = Modifier
                .weight(1f)
                .height(10.dp)
        ) {
            val segments = 24
            val gap = 3.dp.toPx()
            val segW = (size.width - gap * (segments - 1)) / segments
            val activeCount = (norm * segments).toInt()
            for (i in 0 until segments) {
                val activeColor = when {
                    i >= 21 -> TkColors.Crimson
                    i >= 17 -> TkColors.Amber
                    else -> TkColors.Emerald
                }
                drawRoundRect(
                    color = if (i < activeCount) activeColor else TkColors.SurfaceAlt,
                    topLeft = Offset(i * (segW + gap), 0f),
                    size = Size(segW, size.height),
                    cornerRadius = CornerRadius(2.dp.toPx(), 2.dp.toPx())
                )
            }
        }
        Text(
            text = if (clipped) "CLIP" else "%+.0f dB".format(db),
            color = if (clipped) TkColors.Crimson else TkColors.TextPrimary,
            fontSize = 11.sp,
            fontFamily = FontFamily.Monospace
        )
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/tkvocalfx/app/ui/components/RotaryKnob.kt',
    phase: 3,
    language: 'kotlin',
    summaryTh: 'ปุ่มหมุน Rotary Knob / Potentiometer วาดด้วย Jetpack Compose Canvas รองรับการลากนิ้วขึ้น-ลงและซ้าย-ขวาแบบลื่น',
    content: `package com.tkvocalfx.app.ui.components

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.gestures.detectDragGestures
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.tkvocalfx.app.ui.theme.TkColors
import kotlin.math.PI
import kotlin.math.abs
import kotlin.math.cos
import kotlin.math.sin

@Composable
fun RotaryKnob(
    label: String,
    valueDisplay: String,
    value: Float,
    range: ClosedFloatingPointRange<Float>,
    onChange: (Float) -> Unit,
    modifier: Modifier = Modifier,
    diameter: Dp = 68.dp,
    accent: Color = TkColors.Amber,
    bipolar: Boolean = false
) {
    val currentVal by rememberUpdatedState(value)
    val span = (range.endInclusive - range.start).coerceAtLeast(0.0001f)
    val norm = ((value - range.start) / span).coerceIn(0f, 1f)
    val sweepDeg = 270f
    val startDeg = 135f
    val pointerDeg = startDeg + norm * sweepDeg

    Column(
        modifier = modifier,
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        Canvas(
            modifier = Modifier
                .size(diameter)
                .pointerInput(range) {
                    detectDragGestures { change, dragAmount ->
                        change.consume()
                        val delta = if (abs(dragAmount.y) >= abs(dragAmount.x)) {
                            -dragAmount.y
                        } else {
                            dragAmount.x
                        }
                        val next = (currentVal + (delta / 240f) * span)
                            .coerceIn(range.start, range.endInclusive)
                        onChange(next)
                    }
                }
        ) {
            val r = size.minDimension / 2f
            val center = Offset(r, r)

            // Outer tick ring
            drawArc(
                color = Color(0xFF282E3B),
                startAngle = startDeg,
                sweepAngle = sweepDeg,
                useCenter = false,
                topLeft = Offset(6f, 6f),
                size = Size(size.width - 12f, size.height - 12f),
                style = Stroke(width = 5f, cap = StrokeCap.Round)
            )

            // Glowing active arc
            val arcStart = if (bipolar) 270f else startDeg
            val arcSweep = if (bipolar) pointerDeg - 270f else norm * sweepDeg
            drawArc(
                color = accent,
                startAngle = arcStart,
                sweepAngle = arcSweep,
                useCenter = false,
                topLeft = Offset(6f, 6f),
                size = Size(size.width - 12f, size.height - 12f),
                style = Stroke(width = 5.5f, cap = StrokeCap.Round)
            )

            // Knurled dark aluminum knob cap
            val capR = r * 0.68f
            drawCircle(
                brush = Brush.radialGradient(
                    colors = listOf(Color(0xFF474E5C), Color(0xFF20242D), Color(0xFF101217)),
                    center = Offset(center.x - capR * 0.25f, center.y - capR * 0.28f),
                    radius = capR * 1.4f
                ),
                radius = capR,
                center = center
            )

            // Pointer notch
            val rad = (pointerDeg * PI / 180.0).toFloat()
            val p1 = Offset(center.x + cos(rad) * (capR * 0.35f), center.y + sin(rad) * (capR * 0.35f))
            val p2 = Offset(center.x + cos(rad) * (capR * 0.88f), center.y + sin(rad) * (capR * 0.88f))
            drawLine(color = accent, start = p1, end = p2, strokeWidth = 5f, cap = StrokeCap.Round)
        }

        Spacer(Modifier.height(4.dp))
        Text(
            text = label,
            color = TkColors.TextPrimary,
            fontSize = 10.sp,
            fontWeight = FontWeight.Bold
        )
        Text(
            text = valueDisplay,
            color = accent,
            fontSize = 10.sp,
            fontFamily = FontFamily.Monospace,
            modifier = Modifier
                .padding(top = 2.dp)
                .background(Color(0xFF06080B), RoundedCornerShape(4.dp))
                .border(1.dp, TkColors.Hairline, RoundedCornerShape(4.dp))
                .padding(horizontal = 6.dp, vertical = 2.dp)
        )
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/tkvocalfx/app/ui/VocalFxScreen.kt',
    phase: 3,
    language: 'kotlin',
    summaryTh: 'หน้าจอ Android Native เต็มตัว: TopAppBar กระชับ, แยก CH 1–5 สไตล์เครื่องแร็ค MK-88 และ BottomBar สำหรับ Bypass / Preset / USB',
    content: `package com.tkvocalfx.app.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.tkvocalfx.app.audio.VocalPreset
import com.tkvocalfx.app.ui.components.PeakMeterBar
import com.tkvocalfx.app.ui.components.RotaryKnob
import com.tkvocalfx.app.ui.theme.TkColors
import com.tkvocalfx.app.viewmodel.VocalFxUiState

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun VocalFxScreen(
    state: VocalFxUiState,
    onSelectPreset: (VocalPreset) -> Unit,
    onToggleBypass: () -> Unit,
    onClearClip: () -> Unit,
    onMicGain: (Float) -> Unit,
    onEchoLevel: (Float) -> Unit,
    onReverbLevel: (Float) -> Unit,
    onMasterGain: (Float) -> Unit,
    onEqLow: (Float) -> Unit,
    onEqMid: (Float) -> Unit,
    onEqHigh: (Float) -> Unit,
    onHpf: (Float) -> Unit,
    onEchoTime: (Float) -> Unit,
    onEchoFeedback: (Float) -> Unit,
    onReverbDecay: (Float) -> Unit
) {
    val p = state.params
    var showPresetSheet by remember { mutableStateOf(false) }
    var showUsbSheet by remember { mutableStateOf(false) }
    val activeLabel = VocalPreset.entries.firstOrNull { it.id == state.activePresetId }?.label ?: "CUSTOM"

    Scaffold(
        containerColor = TkColors.Canvas,
        topBar = {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .background(Color(0xFF111419))
                    .border(1.dp, TkColors.Hairline)
                    .padding(horizontal = 14.dp, vertical = 12.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Text(
                    text = "TK Vocal FX",
                    color = TkColors.TextPrimary,
                    fontSize = 18.sp,
                    fontWeight = FontWeight.Bold
                )
                Text(
                    text = "\${state.telemetry.sampleRate / 1000}kHz / \${if (state.routing.isUsbConnected) "USB" else "MIC"} / \${"%.1f".format(state.telemetry.latencyMs)}ms",
                    color = if (state.routing.isUsbConnected) TkColors.Emerald else TkColors.TextMuted,
                    fontSize = 11.sp,
                    fontFamily = FontFamily.Monospace
                )
            }
        },
        bottomBar = {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .background(Color(0xFF111419))
                    .border(1.dp, TkColors.Hairline)
                    .padding(horizontal = 10.dp, vertical = 8.dp),
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                Button(
                    onClick = onToggleBypass,
                    modifier = Modifier.weight(1f).height(50.dp),
                    shape = RoundedCornerShape(8.dp),
                    colors = ButtonDefaults.buttonColors(
                        containerColor = if (p.bypass) TkColors.Crimson else TkColors.SurfaceAlt,
                        contentColor = TkColors.TextPrimary
                    )
                ) {
                    Text(if (p.bypass) "BYPASS ON" else "BYPASS", fontSize = 11.sp, fontWeight = FontWeight.Bold)
                }
                Button(
                    onClick = { showPresetSheet = true },
                    modifier = Modifier.weight(1f).height(50.dp),
                    shape = RoundedCornerShape(8.dp),
                    colors = ButtonDefaults.buttonColors(
                        containerColor = TkColors.Amber,
                        contentColor = TkColors.Canvas
                    )
                ) {
                    Text(activeLabel, fontSize = 11.sp, fontWeight = FontWeight.Bold, maxLines = 1)
                }
                Button(
                    onClick = { showUsbSheet = true },
                    modifier = Modifier.weight(1f).height(50.dp),
                    shape = RoundedCornerShape(8.dp),
                    colors = ButtonDefaults.buttonColors(
                        containerColor = TkColors.SurfaceAlt,
                        contentColor = if (state.routing.isUsbConnected) TkColors.Emerald else TkColors.TextPrimary
                    )
                ) {
                    Text(if (state.routing.isUsbConnected) "USB LINK" else "USB", fontSize = 11.sp, fontWeight = FontWeight.Bold)
                }
            }
        }
    ) { innerPadding ->
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(innerPadding)
                .verticalScroll(rememberScrollState())
                .padding(10.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            // VFD Display + Lamps + Peak Bridge
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .background(Color(0xFF060A08), RoundedCornerShape(10.dp))
                    .border(1.dp, Color(0xFF28342E), RoundedCornerShape(10.dp))
                    .padding(12.dp),
                verticalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        text = if (p.bypass) "BYPASS — DIRECT" else activeLabel,
                        color = TkColors.Amber,
                        fontSize = 18.sp,
                        fontWeight = FontWeight.Bold
                    )
                    Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                        StatusLamp("ACT", !p.bypass, TkColors.Emerald)
                        StatusLamp("BYP", p.bypass, TkColors.Amber)
                        StatusLamp("CLIP", state.telemetry.clipped, TkColors.Crimson)
                    }
                }
                PeakMeterBar("IN ", state.telemetry.peakIn)
                PeakMeterBar("L  ", state.telemetry.peakOutL, state.telemetry.clipped, onClearClip)
                PeakMeterBar("R  ", state.telemetry.peakOutR, state.telemetry.clipped, onClearClip)
            }

            RackZone("CH 1 · INPUT & DYNAMICS") {
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceEvenly) {
                    RotaryKnob("MIC VOL", "\${(p.micGain * 100).toInt()}%", p.micGain, 0f..2f, onMicGain, diameter = 78.dp)
                    RotaryKnob("HPF", "\${p.hpfFreqHz.toInt()}Hz", p.hpfFreqHz, 80f..120f, onHpf, diameter = 68.dp)
                }
            }

            RackZone("CH 2 · TONE EQ") {
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceEvenly) {
                    RotaryKnob("BASS", "%+.1f".format(p.eqLowDb), p.eqLowDb, -12f..12f, onEqLow, bipolar = true)
                    RotaryKnob("MID", "%+.1f".format(p.eqMidDb), p.eqMidDb, -12f..12f, onEqMid, bipolar = true)
                    RotaryKnob("TREBLE", "%+.1f".format(p.eqHighDb), p.eqHighDb, -12f..12f, onEqHigh, bipolar = true)
                }
            }

            RackZone("CH 3 · ECHO / DELAY") {
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceEvenly) {
                    RotaryKnob("ECHO VOL", "\${(p.echoLevel * 100).toInt()}%", p.echoLevel, 0f..1f, onEchoLevel, diameter = 76.dp)
                    RotaryKnob("DELAY", "\${p.echoTimeMs.toInt()}ms", p.echoTimeMs, 60f..700f, onEchoTime)
                    RotaryKnob("F.BACK", "\${(p.echoFeedback * 100).toInt()}%", p.echoFeedback, 0f..0.85f, onEchoFeedback)
                }
            }

            RackZone("CH 4 · REVERB / HALL") {
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceEvenly) {
                    RotaryKnob("REV VOL", "\${(p.reverbLevel * 100).toInt()}%", p.reverbLevel, 0f..1f, onReverbLevel, diameter = 76.dp)
                    RotaryKnob("DECAY", "%.2fs".format(p.reverbDecaySec), p.reverbDecaySec, 0.5f..4.5f, onReverbDecay)
                }
            }

            RackZone("CH 5 · MASTER") {
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.Center) {
                    RotaryKnob("MASTER OUT", "\${(p.masterGain * 100).toInt()}%", p.masterGain, 0f..1.5f, onMasterGain, diameter = 84.dp, accent = TkColors.Emerald)
                }
            }
        }
    }

    if (showPresetSheet) {
        ModalBottomSheet(
            onDismissRequest = { showPresetSheet = false },
            containerColor = TkColors.Surface
        ) {
            Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Text("PRESET MEMORY", color = TkColors.TextPrimary, fontWeight = FontWeight.Bold)
                VocalPreset.entries.forEach { preset ->
                    Button(
                        onClick = {
                            onSelectPreset(preset)
                            showPresetSheet = false
                        },
                        modifier = Modifier.fillMaxWidth().height(52.dp),
                        colors = ButtonDefaults.buttonColors(
                            containerColor = if (state.activePresetId == preset.id) TkColors.Amber else TkColors.SurfaceAlt,
                            contentColor = if (state.activePresetId == preset.id) TkColors.Canvas else TkColors.TextPrimary
                        )
                    ) {
                        Text(preset.label, fontWeight = FontWeight.Bold)
                    }
                }
                Spacer(Modifier.height(12.dp))
            }
        }
    }

    if (showUsbSheet) {
        ModalBottomSheet(
            onDismissRequest = { showUsbSheet = false },
            containerColor = TkColors.Surface
        ) {
            Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text("USB AUDIO / STATUS", color = TkColors.TextPrimary, fontWeight = FontWeight.Bold)
                Text(state.routing.deviceLabel, color = TkColors.Emerald, fontSize = 13.sp)
                Text("Sample Rate: \${state.telemetry.sampleRate} Hz", color = TkColors.TextMuted, fontFamily = FontFamily.Monospace)
                Text("Latency: \${"%.1f".format(state.telemetry.latencyMs)} ms · XRuns: \${state.telemetry.xRunCount}", color = TkColors.TextMuted, fontFamily = FontFamily.Monospace)
                Spacer(Modifier.height(12.dp))
            }
        }
    }
}

@Composable
private fun RackZone(title: String, content: @Composable ColumnScope.() -> Unit) {
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .background(TkColors.Surface, RoundedCornerShape(10.dp))
            .border(1.dp, TkColors.Hairline, RoundedCornerShape(10.dp))
            .padding(12.dp)
    ) {
        Text(
            text = title,
            color = TkColors.TextMuted,
            fontSize = 11.sp,
            fontWeight = FontWeight.Bold,
            fontFamily = FontFamily.Monospace
        )
        Spacer(Modifier.height(10.dp))
        content()
    }
}

@Composable
private fun StatusLamp(label: String, on: Boolean, color: Color) {
    Column(horizontalAlignment = Alignment.CenterHorizontally) {
        Box(
            modifier = Modifier
                .size(10.dp)
                .background(if (on) color else color.copy(alpha = 0.16f), CircleShape)
                .border(1.dp, Color(0xFF323846), CircleShape)
        )
        Text(label, fontSize = 8.sp, color = TkColors.TextMuted, fontFamily = FontFamily.Monospace)
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/tkvocalfx/app/MainActivity.kt',
    phase: 3,
    language: 'kotlin',
    summaryTh: 'Entry point ขอสิทธิ์ RECORD_AUDIO และผูก Lifecycle เปิด-ปิดสตรีมเสียงอัตโนมัติ',
    content: `package com.tkvocalfx.app

import android.Manifest
import android.content.pm.PackageManager
import android.os.Bundle
import android.view.WindowManager
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.result.contract.ActivityResultContracts
import androidx.activity.viewModels
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.core.content.ContextCompat
import com.tkvocalfx.app.ui.VocalFxScreen
import com.tkvocalfx.app.ui.theme.TkVocalFxTheme
import com.tkvocalfx.app.viewmodel.VocalFxViewModel

class MainActivity : ComponentActivity() {
    private val viewModel: VocalFxViewModel by viewModels()

    private val requestMicPermission = registerForActivityResult(
        ActivityResultContracts.RequestPermission()
    ) { granted ->
        if (granted) {
            viewModel.onPermissionGranted()
        }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        // เปิดหน้าจอค้างไว้ระหว่างร้องสดบนเวที
        window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)

        if (ContextCompat.checkSelfPermission(this, Manifest.permission.RECORD_AUDIO)
            == PackageManager.PERMISSION_GRANTED
        ) {
            viewModel.onPermissionGranted()
        } else {
            requestMicPermission.launch(Manifest.permission.RECORD_AUDIO)
        }

        setContent {
            TkVocalFxTheme {
                val state by viewModel.state.collectAsState()
                VocalFxScreen(
                    state = state,
                    onSelectPreset = viewModel::selectPreset,
                    onToggleBypass = viewModel::toggleBypass,
                    onClearClip = viewModel::clearClip,
                    onMicGain = { v -> viewModel.updateParams { it.copy(micGain = v) } },
                    onEchoLevel = { v -> viewModel.updateParams { it.copy(echoLevel = v) } },
                    onReverbLevel = { v -> viewModel.updateParams { it.copy(reverbLevel = v) } },
                    onMasterGain = { v -> viewModel.updateParams { it.copy(masterGain = v) } },
                    onEqLow = { v -> viewModel.updateParams { it.copy(eqLowDb = v) } },
                    onEqMid = { v -> viewModel.updateParams { it.copy(eqMidDb = v) } },
                    onEqHigh = { v -> viewModel.updateParams { it.copy(eqHighDb = v) } },
                    onHpf = { v -> viewModel.updateParams { it.copy(hpfFreqHz = v) } },
                    onEchoTime = { v -> viewModel.updateParams { it.copy(echoTimeMs = v) } },
                    onEchoFeedback = { v -> viewModel.updateParams { it.copy(echoFeedback = v) } },
                    onReverbDecay = { v -> viewModel.updateParams { it.copy(reverbDecaySec = v) } }
                )
            }
        }
    }

    override fun onDestroy() {
        super.onDestroy()
        viewModel.stopEngine()
    }
}
`,
  },
  {
    path: 'README.md',
    phase: 3,
    language: 'markdown',
    summaryTh: 'คู่มือเปิดโปรเจกต์ใน Android Studio, ตั้งค่า NDK/CMake และต่อสาย USB Audio Interface เข้ามิกซ์',
    content: `# TK Vocal FX — Android Digital Karaoke Reverberator

โปรเจกต์แอพ Android (Kotlin + Jetpack Compose + C++17 NDK + Oboe 1.9.0) สำหรับประมวลผลเอฟเฟ็คร้องสดความหน่วงต่ำผ่าน USB Audio Interface / ซาวด์การ์ด แล้วส่งสัญญาณออกเข้ามิกเซอร์

## ความต้องการของเครื่องมือ
- Android Studio Ladybug (2024.2+) ขึ้นไป
- NDK 27.1.12297006 และ CMake 3.22.1 (ติดตั้งผ่าน SDK Manager)
- มือถือ Android 8.0+ (API 26+) ที่รองรับ USB OTG

## ขั้นตอน Build และทดสอบตามเฟส
1. **เฟส 1 (Loopback Check)**: แทนที่ไฟล์ \`AudioEngine.h/.cpp\` ด้วย \`AudioEngine_phase1.h/.cpp\` เพื่อเช็กความหน่วง Round-Trip และ XRuns กับซาวด์การ์ด USB ของคุณก่อน
2. **เฟส 2 (C++ DSP Chain)**: ใช้ \`AudioEngine.h/.cpp\` คู่กับไฟล์ทั้งหมดใน \`app/src/main/cpp/dsp/\`
3. **เฟส 3 (Compose UI & USB Hot-plug)**: Sync Gradle และ Run บนเครื่องจริงที่เสียบ USB Audio Interface ผ่าน OTG

## เคล็ดลับลดดีเลย์และกันหอนหน้างาน
- ใช้สาย USB OTG ที่มีไฟเลี้ยงเพียงพอ (หรือ Powered USB Hub)
- ปรับ Gain ขาเข้าที่ซาวด์การ์ดให้ไฟ Peak อยู่ที่ -12 dB ถึง -6 dB
- ตั้งค่า HPF ที่ 95–110 Hz เมื่อใช้กับไมค์ร้อง เพื่อลดเสียงพึบและป้องกันลำโพงซับหอน
`,
  },
];
