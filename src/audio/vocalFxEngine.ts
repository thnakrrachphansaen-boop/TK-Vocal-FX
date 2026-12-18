import {
  HARMONY_INTERVALS,
  type AppMode,
  type AudioDeviceInfo,
  type MeterSnapshot,
  type RadioMode,
  type ReverbType,
  type TunerSnapshot,
  type VocalFxParams,
} from '../types/vocalFx';

const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

const SILENT_TUNER: TunerSnapshot = {
  note: '--',
  octave: null,
  frequencyHz: 0,
  cents: 0,
  inTune: false,
};

/**
 * Full-Featured Real-Time Web Audio Vocal Multi-FX Engine for TK Vocal FX:
 *  - Input Conditioning: Noise Gate (envelope follower), HPF, De-Esser
 *  - 3-Band Vocal EQ + 10kHz Air Shelf
 *  - Compressor (threshold/ratio/attack/release/makeup) + Limiter Ceiling
 *  - Character Tone: Tube Drive Saturation (dry/wet) & Radio/Megaphone/Lo-Fi/Vintage
 *  - Tremolo (LFO amplitude modulation)
 *  - Auto-Tune presence/pitch-tightness character
 *  - Dual-Voice Harmonizer (modulated delay pitch shifts)
 *  - Octaver (Sub -12 & High +12 shimmer layers)
 *  - Stereo Doubler (L/R Haas + micro detune) & Stereo Chorus (phase-inverted LFO)
 *  - Vocoder (robotic sawtooth carrier ring-modulator + formant filter)
 *  - Stereo Ping-Pong / Mono Delay with Tone LPF
 *  - Synthesized IR Reverb (Room / Hall / Plate / Cathedral) with Pre-Delay
 */
export class VocalFxEngine {
  private ctx: AudioContext | null = null;
  private micStream: MediaStream | null = null;
  private micSource: MediaStreamAudioSourceNode | null = null;

  private inputGain: GainNode | null = null;
  private inputAnalyser: AnalyserNode | null = null;
  private gateGain: GainNode | null = null;
  private hpf: BiquadFilterNode | null = null;
  private deEsser: BiquadFilterNode | null = null;

  // 3-Band EQ + Air
  private eqLow: BiquadFilterNode | null = null;
  private eqMid: BiquadFilterNode | null = null;
  private eqHigh: BiquadFilterNode | null = null;
  private eqAir: BiquadFilterNode | null = null;

  // Compressor + Makeup
  private compressor: DynamicsCompressorNode | null = null;
  private makeupGain: GainNode | null = null;

  // Tube Drive / Guitar Overdrive (dry/wet parallel crossfade + Tone & Level)
  private driveDry: GainNode | null = null;
  private driveShaper: WaveShaperNode | null = null;
  private driveTone: BiquadFilterNode | null = null;
  private driveLevel: GainNode | null = null;
  private driveWet: GainNode | null = null;
  private driveSum: GainNode | null = null;

  // Radio / Megaphone / Lo-Fi / Vintage filter chain
  private radioHpf: BiquadFilterNode | null = null;
  private radioLpf: BiquadFilterNode | null = null;
  private radioPeak: BiquadFilterNode | null = null;

  // Tremolo
  private tremoloGain: GainNode | null = null;
  private tremoloLfo: OscillatorNode | null = null;
  private tremoloDepth: GainNode | null = null;

  // Voice Character Pitch & Formant Shifter (dual-tap Hann-windowed phasor delay)
  private voiceDryGain: GainNode | null = null;
  private voiceWetGain: GainNode | null = null;
  private voiceSum: GainNode | null = null;
  private pitchPhasor: AudioBufferSourceNode | null = null;
  private pitchOffset: ConstantSourceNode | null = null;
  private pitchSlopeA: GainNode | null = null;
  private pitchSlopeB: GainNode | null = null;
  private pitchDelayA: DelayNode | null = null;
  private pitchDelayB: DelayNode | null = null;
  private pitchWinGainA: GainNode | null = null;
  private pitchWinGainB: GainNode | null = null;
  private voiceFormantHp: BiquadFilterNode | null = null;
  private voiceFormantF1: BiquadFilterNode | null = null;
  private voiceFormantF2: BiquadFilterNode | null = null;
  private voiceFormantAir: BiquadFilterNode | null = null;
  private readonly pitchWindowSec = 0.042;
  private readonly pitchMinDelaySec = 0.006;

  // Dry path
  private dryGain: GainNode | null = null;

  // Auto-Tune formant/resonance bus
  private tuneFilter: BiquadFilterNode | null = null;
  private tuneGain: GainNode | null = null;

  // Harmonizer bus
  private harmonyGain: GainNode | null = null;
  private harmonyDelayA: DelayNode | null = null;
  private harmonyDelayB: DelayNode | null = null;
  private harmonyModA: GainNode | null = null;
  private harmonyModB: GainNode | null = null;

  // Octaver bus (Sub -12 & High +12 shimmer feel)
  private octSubShaper: WaveShaperNode | null = null;
  private octSubFilter: BiquadFilterNode | null = null;
  private octSubGain: GainNode | null = null;
  private octHighDelay: DelayNode | null = null;
  private octHighFilter: BiquadFilterNode | null = null;
  private octHighGain: GainNode | null = null;

  // Stereo Doubler (Haas L/R + gentle drift)
  private doublerL: DelayNode | null = null;
  private doublerR: DelayNode | null = null;
  private doublerMerger: ChannelMergerNode | null = null;
  private doublerGain: GainNode | null = null;

  // Stereo Chorus (L/R opposite phase LFO)
  private chorusL: DelayNode | null = null;
  private chorusR: DelayNode | null = null;
  private chorusLfo: OscillatorNode | null = null;
  private chorusDepthL: GainNode | null = null;
  private chorusDepthR: GainNode | null = null;
  private chorusMerger: ChannelMergerNode | null = null;
  private chorusGain: GainNode | null = null;

  // Vocoder robotic ring-modulator + formant filter
  private vocoderModNode: GainNode | null = null;
  private vocoderCarrier: OscillatorNode | null = null;
  private vocoderFormant: BiquadFilterNode | null = null;
  private vocoderGain: GainNode | null = null;

  // Stereo / Ping-Pong Delay bus
  private delaySend: GainNode | null = null;
  private delayL: DelayNode | null = null;
  private delayR: DelayNode | null = null;
  private delayLpL: BiquadFilterNode | null = null;
  private delayLpR: BiquadFilterNode | null = null;
  private delayFbStraightL: GainNode | null = null;
  private delayFbStraightR: GainNode | null = null;
  private delayFbCrossLR: GainNode | null = null;
  private delayFbCrossRL: GainNode | null = null;
  private delayMerger: ChannelMergerNode | null = null;
  private delayReturn: GainNode | null = null;

  // Reverb bus with Pre-Delay
  private reverbSend: GainNode | null = null;
  private reverbPreDelay: DelayNode | null = null;
  private reverbConvolver: ConvolverNode | null = null;
  private reverbReturn: GainNode | null = null;

  // Output master & limiter
  private masterGain: GainNode | null = null;
  private limiter: DynamicsCompressorNode | null = null;
  private splitter: ChannelSplitterNode | null = null;
  private outAnalyserL: AnalyserNode | null = null;
  private outAnalyserR: AnalyserNode | null = null;

  private inputBufLen = 2048;
  private tunerAnalyser: AnalyserNode | null = null;
  private tunerBuf = new Float32Array(2048);
  private inBuf = new Float32Array(512);
  private outBufL = new Float32Array(512);
  private outBufR = new Float32Array(512);

  private lastIrKey = '';
  private lastDriveKey = -1;
  private clipLatched = false;
  private gateOpen = true;
  private gateThresholdDb = -52;
  private gateEnabled = true;
  private tunerMuted = false;
  private powerEnabled = true;
  private active = false;
  private testActive = false;

  public async listInputDevices(): Promise<AudioDeviceInfo[]> {
    if (!navigator.mediaDevices?.enumerateDevices) return [];
    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      return devices
        .filter((d) => d.kind === 'audioinput')
        .map((d, idx) => {
          const label = d.label || `ไมโครโฟน / อินพุต ${idx + 1}`;
          const lower = label.toLowerCase();
          const isUsb =
            lower.includes('usb') ||
            lower.includes('interface') ||
            lower.includes('scarlett') ||
            lower.includes('behringer') ||
            lower.includes('focusrite') ||
            lower.includes('steinberg') ||
            lower.includes('sound card') ||
            lower.includes('audio codec') ||
            lower.includes('headset');
          return { deviceId: d.deviceId, label, isUsb };
        });
    } catch {
      return [];
    }
  }

  private makeDriveCurve(amount: number): Float32Array<ArrayBuffer> {
    const samples = 1024;
    const curve = new Float32Array(samples) as Float32Array<ArrayBuffer>;
    const k = 1 + amount * 38;
    for (let i = 0; i < samples; i++) {
      const x = (i * 2) / samples - 1;
      curve[i] = Math.tanh(x * k) / Math.tanh(k);
    }
    return curve;
  }

  private makeSubOctaveCurve(): Float32Array<ArrayBuffer> {
    // Full-wave rectifier curve produces strong octave-shifted harmonic texture
    const samples = 512;
    const curve = new Float32Array(samples) as Float32Array<ArrayBuffer>;
    for (let i = 0; i < samples; i++) {
      const x = (i * 2) / samples - 1;
      curve[i] = Math.abs(x) * 1.4 - 0.35;
    }
    return curve;
  }

  private buildPitchPhasorBuffer(ctx: AudioContext): AudioBuffer {
    // 4-channel sample-accurate phasor buffer: ch0=sawA, ch1=sawB, ch2=hannA, ch3=hannB
    // hannA + hannB = sin²(πp) + cos²(πp) = 1.0 everywhere (click-free constant-gain crossfade)
    const len = ctx.sampleRate;
    const buf = ctx.createBuffer(4, len, ctx.sampleRate);
    const sawA = buf.getChannelData(0);
    const sawB = buf.getChannelData(1);
    const winA = buf.getChannelData(2);
    const winB = buf.getChannelData(3);
    for (let i = 0; i < len; i++) {
      const pA = i / len;
      const pB = (pA + 0.5) % 1;
      sawA[i] = pA;
      sawB[i] = pB;
      winA[i] = 0.5 * (1 - Math.cos(2 * Math.PI * pA));
      winB[i] = 0.5 * (1 - Math.cos(2 * Math.PI * pB));
    }
    return buf;
  }

  private ensureGraph(params: VocalFxParams): AudioContext {
    if (this.ctx) return this.ctx;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioCtx({ latencyHint: 'interactive', sampleRate: 48000 });
    this.ctx = ctx;

    // Input + Noise Gate + Dedicated 2048-sample Tuner Analyser
    this.inputGain = ctx.createGain();
    this.inputAnalyser = ctx.createAnalyser();
    this.inputAnalyser.fftSize = 512;
    this.tunerAnalyser = ctx.createAnalyser();
    this.tunerAnalyser.fftSize = this.inputBufLen;
    this.gateGain = ctx.createGain();
    this.gateGain.gain.value = 1;

    // HPF & De-Esser
    this.hpf = ctx.createBiquadFilter();
    this.hpf.type = 'highpass';
    this.hpf.frequency.value = 95;
    this.hpf.Q.value = Math.SQRT1_2;

    this.deEsser = ctx.createBiquadFilter();
    this.deEsser.type = 'peaking';
    this.deEsser.frequency.value = 6800;
    this.deEsser.Q.value = 3.2;
    this.deEsser.gain.value = 0;

    // 3-Band EQ + Air Shelf
    this.eqLow = ctx.createBiquadFilter();
    this.eqLow.type = 'lowshelf';
    this.eqLow.frequency.value = 180;

    this.eqMid = ctx.createBiquadFilter();
    this.eqMid.type = 'peaking';
    this.eqMid.frequency.value = 1800;
    this.eqMid.Q.value = 1.1;

    this.eqHigh = ctx.createBiquadFilter();
    this.eqHigh.type = 'highshelf';
    this.eqHigh.frequency.value = 4800;

    this.eqAir = ctx.createBiquadFilter();
    this.eqAir.type = 'highshelf';
    this.eqAir.frequency.value = 10000;

    // Compressor + Makeup
    this.compressor = ctx.createDynamicsCompressor();
    this.compressor.knee.value = 10;
    this.makeupGain = ctx.createGain();

    // Tube Drive / Guitar Overdrive (dry/wet crossfade + Tone LPF + Level)
    this.driveDry = ctx.createGain();
    this.driveWet = ctx.createGain();
    this.driveShaper = ctx.createWaveShaper();
    this.driveShaper.oversample = '2x';
    this.driveShaper.curve = this.makeDriveCurve(0.25);
    this.driveTone = ctx.createBiquadFilter();
    this.driveTone.type = 'lowpass';
    this.driveTone.frequency.value = 3400;
    this.driveTone.Q.value = 0.7;
    this.driveLevel = ctx.createGain();
    this.driveLevel.gain.value = 1.0;
    this.driveSum = ctx.createGain();

    // Radio / Megaphone / Lo-Fi filter chain
    this.radioHpf = ctx.createBiquadFilter();
    this.radioHpf.type = 'highpass';
    this.radioHpf.frequency.value = 20;
    this.radioLpf = ctx.createBiquadFilter();
    this.radioLpf.type = 'lowpass';
    this.radioLpf.frequency.value = 20000;
    this.radioPeak = ctx.createBiquadFilter();
    this.radioPeak.type = 'peaking';
    this.radioPeak.frequency.value = 1500;
    this.radioPeak.Q.value = 1.8;
    this.radioPeak.gain.value = 0;

    // Tremolo
    this.tremoloGain = ctx.createGain();
    this.tremoloGain.gain.value = 1;
    this.tremoloLfo = ctx.createOscillator();
    this.tremoloLfo.type = 'sine';
    this.tremoloLfo.frequency.value = 4.5;
    this.tremoloDepth = ctx.createGain();
    this.tremoloDepth.gain.value = 0;
    this.tremoloLfo.connect(this.tremoloDepth);
    this.tremoloDepth.connect(this.tremoloGain.gain);
    this.tremoloLfo.start();

    // Voice Character Pitch & Formant Shifter (sample-accurate 4ch phasor + Hann crossfade)
    this.voiceDryGain = ctx.createGain();
    this.voiceDryGain.gain.value = 1;
    this.voiceWetGain = ctx.createGain();
    this.voiceWetGain.gain.value = 0;
    this.voiceSum = ctx.createGain();

    this.pitchDelayA = ctx.createDelay(0.15);
    this.pitchDelayB = ctx.createDelay(0.15);
    this.pitchDelayA.delayTime.value = 0;
    this.pitchDelayB.delayTime.value = 0;
    this.pitchWinGainA = ctx.createGain();
    this.pitchWinGainB = ctx.createGain();
    this.pitchWinGainA.gain.value = 0;
    this.pitchWinGainB.gain.value = 0;

    this.pitchOffset = ctx.createConstantSource();
    this.pitchOffset.offset.value = this.pitchMinDelaySec + this.pitchWindowSec;
    this.pitchSlopeA = ctx.createGain();
    this.pitchSlopeB = ctx.createGain();
    this.pitchSlopeA.gain.value = -this.pitchWindowSec;
    this.pitchSlopeB.gain.value = -this.pitchWindowSec;

    this.pitchPhasor = ctx.createBufferSource();
    this.pitchPhasor.buffer = this.buildPitchPhasorBuffer(ctx);
    this.pitchPhasor.loop = true;
    this.pitchPhasor.playbackRate.value = 0;
    const phasorSplit = ctx.createChannelSplitter(4);
    this.pitchPhasor.connect(phasorSplit);
    // Delay modulation (ch0 -> slopeA -> delayA.delayTime, ch1 -> slopeB -> delayB.delayTime)
    phasorSplit.connect(this.pitchSlopeA, 0);
    phasorSplit.connect(this.pitchSlopeB, 1);
    this.pitchSlopeA.connect(this.pitchDelayA.delayTime);
    this.pitchSlopeB.connect(this.pitchDelayB.delayTime);
    this.pitchOffset.connect(this.pitchDelayA.delayTime);
    this.pitchOffset.connect(this.pitchDelayB.delayTime);
    // Smooth Hann crossfade windows (ch2 -> winGainA.gain, ch3 -> winGainB.gain)
    phasorSplit.connect(this.pitchWinGainA.gain, 2);
    phasorSplit.connect(this.pitchWinGainB.gain, 3);
    this.pitchOffset.start();
    this.pitchPhasor.start();

    // Natural Vocal Formant Shaper (avoids harsh chipmunk/robot artifacts on Female & Child)
    this.voiceFormantHp = ctx.createBiquadFilter();
    this.voiceFormantHp.type = 'highpass';
    this.voiceFormantHp.frequency.value = 95;
    this.voiceFormantHp.Q.value = Math.SQRT1_2;

    this.voiceFormantF1 = ctx.createBiquadFilter();
    this.voiceFormantF1.type = 'peaking';
    this.voiceFormantF1.frequency.value = 650;
    this.voiceFormantF1.Q.value = 1.4;
    this.voiceFormantF1.gain.value = 0;

    this.voiceFormantF2 = ctx.createBiquadFilter();
    this.voiceFormantF2.type = 'peaking';
    this.voiceFormantF2.frequency.value = 1850;
    this.voiceFormantF2.Q.value = 1.6;
    this.voiceFormantF2.gain.value = 0;

    this.voiceFormantAir = ctx.createBiquadFilter();
    this.voiceFormantAir.type = 'highshelf';
    this.voiceFormantAir.frequency.value = 5200;
    this.voiceFormantAir.gain.value = 0;

    // Dry bus
    this.dryGain = ctx.createGain();

    // Auto-Tune crisp presence/pitch-lock resonance bus
    this.tuneFilter = ctx.createBiquadFilter();
    this.tuneFilter.type = 'peaking';
    this.tuneFilter.frequency.value = 2100;
    this.tuneFilter.Q.value = 3.2;
    this.tuneGain = ctx.createGain();

    // Harmonizer dual modulated delay voices
    this.harmonyGain = ctx.createGain();
    this.harmonyDelayA = ctx.createDelay(0.12);
    this.harmonyDelayB = ctx.createDelay(0.12);
    this.harmonyDelayA.delayTime.value = 0.028;
    this.harmonyDelayB.delayTime.value = 0.042;
    const hLfoA = ctx.createOscillator();
    const hLfoB = ctx.createOscillator();
    hLfoA.type = 'triangle';
    hLfoB.type = 'triangle';
    hLfoA.frequency.value = 6.5;
    hLfoB.frequency.value = 4.2;
    this.harmonyModA = ctx.createGain();
    this.harmonyModB = ctx.createGain();
    hLfoA.connect(this.harmonyModA);
    hLfoB.connect(this.harmonyModB);
    this.harmonyModA.connect(this.harmonyDelayA.delayTime);
    this.harmonyModB.connect(this.harmonyDelayB.delayTime);
    hLfoA.start();
    hLfoB.start();

    // Octaver (Sub + High shimmer)
    this.octSubShaper = ctx.createWaveShaper();
    this.octSubShaper.curve = this.makeSubOctaveCurve();
    this.octSubFilter = ctx.createBiquadFilter();
    this.octSubFilter.type = 'lowpass';
    this.octSubFilter.frequency.value = 340;
    this.octSubGain = ctx.createGain();

    this.octHighDelay = ctx.createDelay(0.08);
    this.octHighDelay.delayTime.value = 0.018;
    const octLfo = ctx.createOscillator();
    octLfo.type = 'sawtooth';
    octLfo.frequency.value = 11;
    const octMod = ctx.createGain();
    octMod.gain.value = 0.008;
    octLfo.connect(octMod);
    octMod.connect(this.octHighDelay.delayTime);
    octLfo.start();
    this.octHighFilter = ctx.createBiquadFilter();
    this.octHighFilter.type = 'highpass';
    this.octHighFilter.frequency.value = 1400;
    this.octHighGain = ctx.createGain();

    // Stereo Doubler (Haas L/R + micro pitch drift)
    this.doublerL = ctx.createDelay(0.08);
    this.doublerR = ctx.createDelay(0.08);
    this.doublerL.delayTime.value = 0.016;
    this.doublerR.delayTime.value = 0.026;
    const dblLfo = ctx.createOscillator();
    dblLfo.type = 'sine';
    dblLfo.frequency.value = 0.85;
    const dblModL = ctx.createGain();
    const dblModR = ctx.createGain();
    dblModL.gain.value = 0.0014;
    dblModR.gain.value = -0.0014;
    dblLfo.connect(dblModL);
    dblLfo.connect(dblModR);
    dblModL.connect(this.doublerL.delayTime);
    dblModR.connect(this.doublerR.delayTime);
    dblLfo.start();
    this.doublerMerger = ctx.createChannelMerger(2);
    this.doublerGain = ctx.createGain();

    // Stereo Chorus (L/R opposite phase LFO)
    this.chorusL = ctx.createDelay(0.08);
    this.chorusR = ctx.createDelay(0.08);
    this.chorusL.delayTime.value = 0.02;
    this.chorusR.delayTime.value = 0.024;
    this.chorusLfo = ctx.createOscillator();
    this.chorusLfo.type = 'sine';
    this.chorusLfo.frequency.value = 1.2;
    this.chorusDepthL = ctx.createGain();
    this.chorusDepthR = ctx.createGain();
    this.chorusLfo.connect(this.chorusDepthL);
    this.chorusLfo.connect(this.chorusDepthR);
    this.chorusDepthL.connect(this.chorusL.delayTime);
    this.chorusDepthR.connect(this.chorusR.delayTime);
    this.chorusLfo.start();
    this.chorusMerger = ctx.createChannelMerger(2);
    this.chorusGain = ctx.createGain();

    // Vocoder robot ring-modulator + formant filter
    this.vocoderModNode = ctx.createGain();
    this.vocoderModNode.gain.value = 0;
    this.vocoderCarrier = ctx.createOscillator();
    this.vocoderCarrier.type = 'sawtooth';
    this.vocoderCarrier.frequency.value = 130;
    const carrierDepth = ctx.createGain();
    carrierDepth.gain.value = 0.9;
    this.vocoderCarrier.connect(carrierDepth);
    carrierDepth.connect(this.vocoderModNode.gain);
    this.vocoderCarrier.start();

    this.vocoderFormant = ctx.createBiquadFilter();
    this.vocoderFormant.type = 'bandpass';
    this.vocoderFormant.frequency.value = 1100;
    this.vocoderFormant.Q.value = 3.8;
    this.vocoderGain = ctx.createGain();

    // Stereo / Ping-Pong Delay bus
    this.delaySend = ctx.createGain();
    this.delayL = ctx.createDelay(1.2);
    this.delayR = ctx.createDelay(1.2);
    this.delayLpL = ctx.createBiquadFilter();
    this.delayLpR = ctx.createBiquadFilter();
    this.delayLpL.type = 'lowpass';
    this.delayLpR.type = 'lowpass';
    this.delayLpL.frequency.value = 3800;
    this.delayLpR.frequency.value = 3800;
    this.delayFbStraightL = ctx.createGain();
    this.delayFbStraightR = ctx.createGain();
    this.delayFbCrossLR = ctx.createGain();
    this.delayFbCrossRL = ctx.createGain();
    this.delayMerger = ctx.createChannelMerger(2);
    this.delayReturn = ctx.createGain();

    // Reverb bus with Pre-Delay
    this.reverbSend = ctx.createGain();
    this.reverbPreDelay = ctx.createDelay(0.25);
    this.reverbConvolver = ctx.createConvolver();
    this.reverbReturn = ctx.createGain();

    // Output master & limiter
    this.masterGain = ctx.createGain();
    this.limiter = ctx.createDynamicsCompressor();
    this.limiter.threshold.value = -1.0;
    this.limiter.knee.value = 1.5;
    this.limiter.ratio.value = 20;
    this.limiter.attack.value = 0.001;
    this.limiter.release.value = 0.06;

    this.splitter = ctx.createChannelSplitter(2);
    this.outAnalyserL = ctx.createAnalyser();
    this.outAnalyserR = ctx.createAnalyser();
    this.outAnalyserL.fftSize = 512;
    this.outAnalyserR.fftSize = 512;

    // ===== Wire Serial Conditioning Chain =====
    this.inputGain.connect(this.inputAnalyser);
    this.inputGain.connect(this.tunerAnalyser);
    this.inputGain.connect(this.gateGain);
    this.gateGain.connect(this.hpf);
    this.hpf.connect(this.deEsser);
    this.deEsser.connect(this.eqLow);
    this.eqLow.connect(this.eqMid);
    this.eqMid.connect(this.eqHigh);
    this.eqHigh.connect(this.eqAir);
    this.eqAir.connect(this.compressor);
    this.compressor.connect(this.makeupGain);

    // Tube Drive / Guitar Overdrive dry/wet parallel sum
    this.makeupGain.connect(this.driveDry);
    this.makeupGain.connect(this.driveShaper);
    this.driveShaper.connect(this.driveTone);
    this.driveTone.connect(this.driveLevel);
    this.driveLevel.connect(this.driveWet);
    this.driveDry.connect(this.driveSum);
    this.driveWet.connect(this.driveSum);

    // Radio/Lo-Fi Filter -> Tremolo
    this.driveSum.connect(this.radioHpf);
    this.radioHpf.connect(this.radioLpf);
    this.radioLpf.connect(this.radioPeak);
    this.radioPeak.connect(this.tremoloGain);

    // ===== Wire Voice Character Pitch & Formant Shifter =====
    this.tremoloGain.connect(this.voiceDryGain);
    this.voiceDryGain.connect(this.voiceSum);

    this.tremoloGain.connect(this.pitchDelayA);
    this.tremoloGain.connect(this.pitchDelayB);
    this.pitchDelayA.connect(this.pitchWinGainA);
    this.pitchDelayB.connect(this.pitchWinGainB);
    this.pitchWinGainA.connect(this.voiceFormantHp);
    this.pitchWinGainB.connect(this.voiceFormantHp);
    this.voiceFormantHp.connect(this.voiceFormantF1);
    this.voiceFormantF1.connect(this.voiceFormantF2);
    this.voiceFormantF2.connect(this.voiceFormantAir);
    this.voiceFormantAir.connect(this.voiceWetGain);
    this.voiceWetGain.connect(this.voiceSum);

    // ===== Wire Parallel FX Buses (receive shifted + natural voice seamlessly) =====
    // Dry
    this.voiceSum.connect(this.dryGain);
    this.dryGain.connect(this.masterGain);

    // Auto-Tune formant focus
    this.voiceSum.connect(this.tuneFilter);
    this.tuneFilter.connect(this.tuneGain);
    this.tuneGain.connect(this.masterGain);

    // Harmonizer
    this.voiceSum.connect(this.harmonyDelayA);
    this.voiceSum.connect(this.harmonyDelayB);
    this.harmonyDelayA.connect(this.harmonyGain);
    this.harmonyDelayB.connect(this.harmonyGain);
    this.harmonyGain.connect(this.masterGain);

    // Octaver
    this.voiceSum.connect(this.octSubShaper);
    this.octSubShaper.connect(this.octSubFilter);
    this.octSubFilter.connect(this.octSubGain);
    this.octSubGain.connect(this.masterGain);
    this.voiceSum.connect(this.octHighDelay);
    this.octHighDelay.connect(this.octHighFilter);
    this.octHighFilter.connect(this.octHighGain);
    this.octHighGain.connect(this.masterGain);

    // Stereo Doubler
    this.voiceSum.connect(this.doublerL);
    this.voiceSum.connect(this.doublerR);
    this.doublerL.connect(this.doublerMerger, 0, 0);
    this.doublerR.connect(this.doublerMerger, 0, 1);
    this.doublerMerger.connect(this.doublerGain);
    this.doublerGain.connect(this.masterGain);

    // Stereo Chorus
    this.voiceSum.connect(this.chorusL);
    this.voiceSum.connect(this.chorusR);
    this.chorusL.connect(this.chorusMerger, 0, 0);
    this.chorusR.connect(this.chorusMerger, 0, 1);
    this.chorusMerger.connect(this.chorusGain);
    this.chorusGain.connect(this.masterGain);

    // Vocoder
    this.voiceSum.connect(this.vocoderModNode);
    this.vocoderModNode.connect(this.vocoderFormant);
    this.vocoderFormant.connect(this.vocoderGain);
    this.vocoderGain.connect(this.masterGain);

    // Stereo / Ping-Pong Delay
    this.voiceSum.connect(this.delaySend);
    this.delaySend.connect(this.delayL);
    this.delayL.connect(this.delayLpL);
    this.delayR.connect(this.delayLpR);
    // Straight feedback
    this.delayLpL.connect(this.delayFbStraightL);
    this.delayFbStraightL.connect(this.delayL);
    this.delayLpR.connect(this.delayFbStraightR);
    this.delayFbStraightR.connect(this.delayR);
    // Ping-pong cross feedback
    this.delayLpL.connect(this.delayFbCrossLR);
    this.delayFbCrossLR.connect(this.delayR);
    this.delayLpR.connect(this.delayFbCrossRL);
    this.delayFbCrossRL.connect(this.delayL);
    // Also feed mono send to R slightly in non-pingpong mode via L/R merger
    this.delayLpL.connect(this.delayMerger, 0, 0);
    this.delayLpR.connect(this.delayMerger, 0, 1);
    this.delayMerger.connect(this.delayReturn);
    this.delayReturn.connect(this.masterGain);

    // Reverb with Pre-Delay
    this.voiceSum.connect(this.reverbSend);
    this.reverbSend.connect(this.reverbPreDelay);
    this.reverbPreDelay.connect(this.reverbConvolver);
    this.reverbConvolver.connect(this.reverbReturn);
    this.reverbReturn.connect(this.masterGain);

    // Master -> Limiter -> Output & Meters
    this.masterGain.connect(this.limiter);
    this.limiter.connect(ctx.destination);
    this.limiter.connect(this.splitter);
    this.splitter.connect(this.outAnalyserL, 0);
    this.splitter.connect(this.outAnalyserR, 1);

    this.applyParams(params);
    return ctx;
  }

  public async startMic(deviceId: string | undefined, params: VocalFxParams): Promise<void> {
    this.stopMic();
    const ctx = this.ensureGraph(params);
    if (ctx.state === 'suspended') {
      await ctx.resume();
    }

    const constraints: MediaTrackConstraints = {
      echoCancellation: false,
      noiseSuppression: false,
      autoGainControl: false,
      channelCount: 1,
      sampleRate: 48000,
    };
    if (deviceId) {
      constraints.deviceId = { exact: deviceId };
    }

    const stream = await navigator.mediaDevices.getUserMedia({ audio: constraints });
    this.micStream = stream;
    this.micSource = ctx.createMediaStreamSource(stream);
    this.micSource.connect(this.inputGain!);
    this.active = true;
    this.testActive = false;
    this.applyParams(params);
  }

  public stopMic(): void {
    if (this.micSource) {
      try {
        this.micSource.disconnect();
      } catch {
        // ignore
      }
      this.micSource = null;
    }
    if (this.micStream) {
      this.micStream.getTracks().forEach((t) => t.stop());
      this.micStream = null;
    }
    this.active = false;
  }

  public async triggerVocalTest(params: VocalFxParams, mode: AppMode = 'vocal'): Promise<void> {
    const ctx = this.ensureGraph(params);
    if (ctx.state === 'suspended') {
      await ctx.resume();
    }
    this.applyParams(params);
    this.testActive = true;

    const now = ctx.currentTime;
    const keyOffsets: Record<string, number> = {
      C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5,
      'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11,
    };
    const rootSemi = keyOffsets[params.key] ?? 0;

    if (mode === 'guitar') {
      // Warm plucked guitar chord arpeggio (root, 5th, octave, 3rd/b3rd)
      const rootHz = 82.41 * Math.pow(2, (rootSemi - 4) / 12); // ~E2 range
      const third = params.scale === 'Minor' ? 3 : 4;
      const strings = [
        { offset: 0.0, semi: 0, amp: 0.48 },
        { offset: 0.14, semi: 7, amp: 0.42 },
        { offset: 0.28, semi: 12, amp: 0.38 },
        { offset: 0.42, semi: 12 + third, amp: 0.36 },
        { offset: 0.56, semi: 19, amp: 0.32 },
      ];
      for (const s of strings) {
        const start = now + s.offset;
        const freq = rootHz * Math.pow(2, s.semi / 12);
        const osc = ctx.createOscillator();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, start);

        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(freq * 9, start);
        lp.frequency.exponentialRampToValueAtTime(Math.max(280, freq * 2.1), start + 0.65);

        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.linearRampToValueAtTime(s.amp, start + 0.008);
        gain.gain.exponentialRampToValueAtTime(0.0008, start + 1.35);

        osc.connect(lp);
        lp.connect(gain);
        gain.connect(this.inputGain!);
        osc.start(start);
        osc.stop(start + 1.4);
      }
      return;
    }

    const baseHz = 220 * Math.pow(2, (rootSemi - 9) / 12);
    const thirdSemi = params.scale === 'Minor' ? 3 : 4;

    const phrase = [
      { offset: 0.0, dur: 0.24, semi: 0, f1: 720, f2: 1220, amp: 0.44 },
      { offset: 0.3, dur: 0.24, semi: thirdSemi, f1: 680, f2: 1180, amp: 0.46 },
      { offset: 0.62, dur: 0.42, semi: 7, f1: 520, f2: 1840, amp: 0.48 },
    ];

    for (const note of phrase) {
      const start = now + note.offset;
      const stop = start + note.dur;
      const freq = baseHz * Math.pow(2, note.semi / 12);

      const osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      const glide = params.autoTuneEnabled && params.tuneSpeed > 70 ? 0.008 : 0.05;
      osc.frequency.setValueAtTime(freq * (params.autoTuneEnabled ? 0.992 : 0.96), start);
      osc.frequency.exponentialRampToValueAtTime(freq, start + glide);

      const vib = ctx.createOscillator();
      const vibGain = ctx.createGain();
      vib.frequency.value = 5.2;
      vibGain.gain.value = params.autoTuneEnabled ? (params.humanize / 100) * 4.2 : 4.2;
      vib.connect(vibGain);
      vibGain.connect(osc.frequency);

      // Route raw neutral formants into the DSP graph when Voice Character shifter is active
      // so Female/Child pitch+formant shifting is never double-applied.
      const testFormant = params.voiceCharacter === 'normal' ? params.formantShift : 1.0;

      const bp1 = ctx.createBiquadFilter();
      bp1.type = 'bandpass';
      bp1.frequency.value = note.f1 * testFormant;
      bp1.Q.value = 4.2;

      const bp2 = ctx.createBiquadFilter();
      bp2.type = 'bandpass';
      bp2.frequency.value = note.f2 * testFormant;
      bp2.Q.value = 5.0;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(note.amp, start + 0.03);
      gain.gain.exponentialRampToValueAtTime(note.amp * 0.72, stop - 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, stop + 0.03);

      osc.connect(bp1);
      osc.connect(bp2);
      bp1.connect(gain);
      bp2.connect(gain);
      gain.connect(this.inputGain!);

      osc.start(start);
      vib.start(start);
      osc.stop(stop + 0.05);
      vib.stop(stop + 0.05);
    }
  }

  public async playReferenceNote(freqHz: number, params: VocalFxParams): Promise<void> {
    const ctx = this.ensureGraph(params);
    if (ctx.state === 'suspended') {
      await ctx.resume();
    }
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freqHz, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.28, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 1.15);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 1.2);
  }

  public setTunerMuted(muted: boolean, params: VocalFxParams): void {
    this.tunerMuted = muted;
    if (this.ctx && this.masterGain) {
      const target = muted || !this.powerEnabled ? 0 : (params.volume / 10) * 1.15;
      this.masterGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.012);
    }
  }

  public setPowerEnabled(enabled: boolean, params: VocalFxParams): void {
    this.powerEnabled = enabled;
    if (this.ctx && this.masterGain) {
      const target = !enabled || this.tunerMuted ? 0 : (params.volume / 10) * 1.15;
      this.masterGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.02);
    }
  }

  private getRadioCurve(mode: RadioMode): { hpf: number; lpf: number; peakFreq: number; peakGain: number } {
    switch (mode) {
      case 'telephone':
        return { hpf: 480, lpf: 3100, peakFreq: 1650, peakGain: 6.5 };
      case 'megaphone':
        return { hpf: 620, lpf: 3600, peakFreq: 1950, peakGain: 10.5 };
      case 'lofi':
        return { hpf: 240, lpf: 2200, peakFreq: 950, peakGain: 3.5 };
      case 'vintage':
        return { hpf: 360, lpf: 2800, peakFreq: 1350, peakGain: 5.5 };
    }
  }

  public applyParams(params: VocalFxParams): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const now = ctx.currentTime;
    const s = 0.025;

    const isTalk = params.talkMode;
    const fxOn = params.fxEnabled && !isTalk;

    // Gate parameters (processed smoothly in getMeters envelope loop)
    this.gateEnabled = params.gateEnabled;
    this.gateThresholdDb = params.gateThresholdDb;
    if (!params.gateEnabled) {
      this.gateOpen = true;
      this.gateGain?.gain.setTargetAtTime(1, now, 0.015);
    }

    // HPF & De-Esser (always active to keep mic clean)
    this.hpf?.frequency.setTargetAtTime(params.hpfHz, now, s);
    this.deEsser?.frequency.setTargetAtTime(params.deEsserFreqHz, now, s);
    this.deEsser?.gain.setTargetAtTime(
      params.deEsserEnabled ? -params.deEsserAmount * 11 : 0,
      now,
      s
    );

    // 3-Band EQ + Air Shelf
    const eqOn = params.eqEnabled;
    this.eqLow?.gain.setTargetAtTime(eqOn ? params.eqLowGainDb : 0, now, s);
    this.eqMid?.frequency.setTargetAtTime(params.eqMidFreqHz, now, s);
    this.eqMid?.gain.setTargetAtTime(eqOn ? params.eqMidGainDb : 0, now, s);
    this.eqHigh?.gain.setTargetAtTime(eqOn ? params.eqHighGainDb : 0, now, s);
    this.eqAir?.gain.setTargetAtTime(eqOn ? params.airGainDb : 0, now, s);

    // Compressor + Makeup Gain + Limiter Ceiling
    this.compressor?.threshold.setTargetAtTime(params.compThresholdDb, now, s);
    this.compressor?.ratio.setTargetAtTime(params.compRatio, now, s);
    this.compressor?.attack.setTargetAtTime(Math.max(0.001, params.compAttackMs / 1000), now, s);
    this.compressor?.release.setTargetAtTime(Math.max(0.03, params.compReleaseMs / 1000), now, s);
    const makeupLinear = Math.pow(10, params.compMakeupDb / 20);
    this.makeupGain?.gain.setTargetAtTime(makeupLinear, now, s);
    this.limiter?.threshold.setTargetAtTime(params.limiterCeilingDb, now, s);

    // Tube Drive / Guitar Overdrive (off in talk mode or when fx disabled)
    const driveActive = params.driveEnabled && fxOn;
    const driveKey = Math.round(params.driveAmount * 50);
    if (this.driveShaper && driveKey !== this.lastDriveKey) {
      this.lastDriveKey = driveKey;
      this.driveShaper.curve = this.makeDriveCurve(params.driveAmount);
    }
    this.driveTone?.frequency.setTargetAtTime(params.driveToneHz, now, s);
    this.driveLevel?.gain.setTargetAtTime(params.driveLevel, now, s);
    this.driveDry?.gain.setTargetAtTime(driveActive ? 1 - params.driveAmount * 0.65 : 1, now, s);
    this.driveWet?.gain.setTargetAtTime(driveActive ? 0.35 + params.driveAmount * 0.85 : 0, now, s);

    // Radio / Megaphone / Lo-Fi filter
    if (params.radioEnabled && fxOn) {
      const rc = this.getRadioCurve(params.radioMode);
      this.radioHpf?.frequency.setTargetAtTime(rc.hpf, now, s);
      this.radioLpf?.frequency.setTargetAtTime(rc.lpf, now, s);
      this.radioPeak?.frequency.setTargetAtTime(rc.peakFreq, now, s);
      this.radioPeak?.gain.setTargetAtTime(rc.peakGain, now, s);
    } else {
      this.radioHpf?.frequency.setTargetAtTime(20, now, s);
      this.radioLpf?.frequency.setTargetAtTime(20000, now, s);
      this.radioPeak?.gain.setTargetAtTime(0, now, s);
    }

    // Tremolo
    const tremActive = params.tremoloEnabled && fxOn;
    this.tremoloLfo?.frequency.setTargetAtTime(params.tremoloRateHz, now, s);
    this.tremoloDepth?.gain.setTargetAtTime(tremActive ? params.tremoloDepth * 0.45 : 0, now, s);

    // Master volume (0..11 dial -> muted when powered off or Chromatic Tuner active)
    const masterVol = !this.powerEnabled || this.tunerMuted ? 0 : (params.volume / 10) * 1.15;
    this.masterGain?.gain.setTargetAtTime(masterVol, now, s);

    // Voice Character Pitch & Formant Shifter (smooth crossfade, zero clicks/pops)
    const st = params.voicePitchSemitones;
    const isShifted =
      fxOn &&
      params.voiceMix > 0.005 &&
      (params.voiceCharacter !== 'normal' ||
        Math.abs(st) >= 0.05 ||
        Math.abs(params.formantShift - 1.0) >= 0.02);
    const vMix = isShifted ? Math.max(0, Math.min(1, params.voiceMix)) : 0;
    this.voiceDryGain?.gain.setTargetAtTime(1 - vMix * 0.92, now, 0.035);
    this.voiceWetGain?.gain.setTargetAtTime(vMix, now, 0.035);

    const ratio = Math.pow(2, st / 12);
    const phasorRate = Math.abs(ratio - 1) / this.pitchWindowSec;
    if (st >= 0) {
      this.pitchOffset?.offset.setTargetAtTime(this.pitchMinDelaySec + this.pitchWindowSec, now, 0.03);
      this.pitchSlopeA?.gain.setTargetAtTime(-this.pitchWindowSec, now, 0.03);
      this.pitchSlopeB?.gain.setTargetAtTime(-this.pitchWindowSec, now, 0.03);
    } else {
      this.pitchOffset?.offset.setTargetAtTime(this.pitchMinDelaySec, now, 0.03);
      this.pitchSlopeA?.gain.setTargetAtTime(this.pitchWindowSec, now, 0.03);
      this.pitchSlopeB?.gain.setTargetAtTime(this.pitchWindowSec, now, 0.03);
    }
    this.pitchPhasor?.playbackRate.setTargetAtTime(phasorRate, now, 0.03);

    // Gentle formant shaping tailored to Female / Child / Custom formant ratio
    const fRatio = Math.max(0.5, Math.min(1.8, params.formantShift));
    const fHp =
      params.voiceCharacter === 'child'
        ? 290
        : params.voiceCharacter === 'female'
        ? 185
        : fRatio > 1.1
        ? 150 + (fRatio - 1) * 200
        : 80;
    const f1Gain =
      params.voiceCharacter === 'child'
        ? 3.2
        : params.voiceCharacter === 'female'
        ? 2.2
        : (fRatio - 1) * 3.5;
    const f2Gain =
      params.voiceCharacter === 'child'
        ? 4.0
        : params.voiceCharacter === 'female'
        ? 2.8
        : (fRatio - 1) * 4.5;
    const fAirGain =
      params.voiceCharacter === 'child'
        ? 3.5
        : params.voiceCharacter === 'female'
        ? 3.0
        : Math.max(0, (fRatio - 1) * 4.0);
    this.voiceFormantHp?.frequency.setTargetAtTime(fHp, now, 0.035);
    this.voiceFormantF1?.frequency.setTargetAtTime(Math.min(1800, 620 * fRatio), now, 0.035);
    this.voiceFormantF1?.gain.setTargetAtTime(isShifted ? f1Gain : 0, now, 0.035);
    this.voiceFormantF2?.frequency.setTargetAtTime(Math.min(4800, 1750 * fRatio), now, 0.035);
    this.voiceFormantF2?.gain.setTargetAtTime(isShifted ? f2Gain : 0, now, 0.035);
    this.voiceFormantAir?.gain.setTargetAtTime(isShifted ? fAirGain : 0, now, 0.035);

    // Dry mix gently reduces when vocoder synth dominates
    const dryTarget =
      params.vocoderEnabled && fxOn
        ? Math.max(0.28, 1 - params.synthMix * 0.65)
        : 0.9;
    this.dryGain?.gain.setTargetAtTime(dryTarget, now, s);

    // Auto-Tune formant focus scaled by Retune Speed & Mix/Amount
    const tuneActive = params.autoTuneEnabled && !isTalk;
    const tightness = params.tuneSpeed / 100;
    const tuneAmt = Math.max(0, Math.min(1, params.tuneMix));
    this.tuneGain?.gain.setTargetAtTime(
      tuneActive ? tuneAmt * (0.14 + tightness * 0.3) : 0,
      now,
      s
    );
    this.tuneFilter?.gain.setTargetAtTime(tuneActive ? tuneAmt * (3 + tightness * 5) : 0, now, s);
    this.tuneFilter?.frequency.setTargetAtTime(1750 + params.formantShift * 420, now, s);

    // Harmonizer
    const harmActive = params.harmonyEnabled && !isTalk;
    const intervalDef =
      HARMONY_INTERVALS.find((i) => i.id === params.harmonyInterval) ?? HARMONY_INTERVALS[0];
    const ratioA = Math.abs(intervalDef.semitones[0] ?? 4) / 12;
    const ratioB = Math.abs(intervalDef.semitones[1] ?? intervalDef.semitones[0] ?? 7) / 12;
    this.harmonyGain?.gain.setTargetAtTime(harmActive ? params.harmonyLevel * 0.58 : 0, now, s);
    this.harmonyModA?.gain.setTargetAtTime(0.002 + ratioA * 0.006, now, 0.05);
    this.harmonyModB?.gain.setTargetAtTime(0.003 + ratioB * 0.008, now, 0.05);

    // Octaver
    const octActive = params.octaverEnabled && fxOn;
    this.octSubGain?.gain.setTargetAtTime(octActive ? params.octaverSubLevel * 0.52 : 0, now, s);
    this.octHighGain?.gain.setTargetAtTime(octActive ? params.octaverHighLevel * 0.48 : 0, now, s);

    // Stereo Doubler
    const dblActive = params.doublerEnabled && fxOn;
    const spreadSec = params.doublerSpreadMs / 1000;
    this.doublerL?.delayTime.setTargetAtTime(Math.max(0.006, spreadSec * 0.65), now, 0.04);
    this.doublerR?.delayTime.setTargetAtTime(Math.min(0.06, spreadSec), now, 0.04);
    this.doublerGain?.gain.setTargetAtTime(dblActive ? params.doublerMix * 0.6 : 0, now, s);

    // Stereo Chorus
    const chrActive = params.chorusEnabled && fxOn;
    this.chorusLfo?.frequency.setTargetAtTime(params.chorusRateHz, now, s);
    const cDepthSec = 0.001 + params.chorusDepth * 0.0065;
    this.chorusDepthL?.gain.setTargetAtTime(cDepthSec, now, s);
    this.chorusDepthR?.gain.setTargetAtTime(-cDepthSec, now, s);
    this.chorusGain?.gain.setTargetAtTime(chrActive ? params.chorusMix * 0.62 : 0, now, s);

    // Vocoder
    const vocActive = params.vocoderEnabled && fxOn;
    this.vocoderGain?.gain.setTargetAtTime(vocActive ? params.synthMix * 1.1 : 0, now, s);
    this.vocoderCarrier?.frequency.setTargetAtTime(params.robotToneHz, now, 0.04);
    this.vocoderFormant?.frequency.setTargetAtTime(900 * params.formantShift, now, 0.04);

    // Delay (Mono or Stereo Ping-Pong)
    const dTime = Math.max(0.04, Math.min(1.0, params.delayTimeMs / 1000));
    this.delayL?.delayTime.setTargetAtTime(dTime, now, 0.04);
    this.delayR?.delayTime.setTargetAtTime(params.delayPingPong ? dTime : dTime * 0.75, now, 0.04);
    this.delayLpL?.frequency.setTargetAtTime(params.delayToneHz, now, s);
    this.delayLpR?.frequency.setTargetAtTime(params.delayToneHz, now, s);
    const fb = Math.min(0.85, params.delayFeedback);
    if (params.delayPingPong) {
      this.delayFbStraightL?.gain.setTargetAtTime(0, now, s);
      this.delayFbStraightR?.gain.setTargetAtTime(0, now, s);
      this.delayFbCrossLR?.gain.setTargetAtTime(fb, now, s);
      this.delayFbCrossRL?.gain.setTargetAtTime(fb, now, s);
    } else {
      this.delayFbStraightL?.gain.setTargetAtTime(fb, now, s);
      this.delayFbStraightR?.gain.setTargetAtTime(fb * 0.55, now, s);
      this.delayFbCrossLR?.gain.setTargetAtTime(0, now, s);
      this.delayFbCrossRL?.gain.setTargetAtTime(0, now, s);
    }
    this.delayReturn?.gain.setTargetAtTime(fxOn ? params.delayMix : 0, now, s);

    // Reverb with Pre-Delay & selectable room/hall/plate/cathedral IR
    this.reverbPreDelay?.delayTime.setTargetAtTime(
      Math.max(0, Math.min(0.2, params.reverbPreDelayMs / 1000)),
      now,
      0.03
    );
    this.reverbReturn?.gain.setTargetAtTime(fxOn ? params.reverbMix : 0, now, s);
    const decayBucket = Math.round(params.reverbDecaySec * 10);
    const irKey = `${params.reverbType}_${decayBucket}_${ctx.sampleRate}`;
    if (irKey !== this.lastIrKey && this.reverbConvolver) {
      this.lastIrKey = irKey;
      this.reverbConvolver.buffer = this.buildReverbIR(ctx, params.reverbType, params.reverbDecaySec);
    }
  }

  private buildReverbIR(ctx: AudioContext, type: ReverbType, decaySec: number): AudioBuffer {
    const rate = ctx.sampleRate;
    const duration = Math.min(6.0, Math.max(0.4, decaySec));
    const len = Math.floor(rate * duration);
    const ir = ctx.createBuffer(2, len, rate);

    const profile =
      type === 'room'
        ? { lpMix: 0.45, attack: 0.008, pow: 2.8, exp: 3.4, gain: 0.62 }
        : type === 'plate'
        ? { lpMix: 0.72, attack: 0.003, pow: 1.9, exp: 2.5, gain: 0.72 }
        : type === 'cathedral'
        ? { lpMix: 0.24, attack: 0.032, pow: 1.7, exp: 2.0, gain: 0.78 }
        : { lpMix: 0.35, attack: 0.015, pow: 2.2, exp: 2.8, gain: 0.68 };

    for (let ch = 0; ch < 2; ch++) {
      const data = ir.getChannelData(ch);
      let lp = 0;
      let seed = ch === 0 ? 1337 : 7919;
      for (let i = 0; i < len; i++) {
        seed = (seed * 16807) % 2147483647;
        const white = seed / 1073741824 - 1;
        const t = i / rate;
        const env =
          Math.min(1, t / profile.attack) *
          Math.pow(1 - i / len, profile.pow) *
          Math.exp((-profile.exp * t) / duration);
        lp = profile.lpMix * white + (1 - profile.lpMix) * lp;
        data[i] = lp * env * profile.gain;
      }
    }
    return ir;
  }

  public clearClip(): void {
    this.clipLatched = false;
  }

  public isRunning(): boolean {
    return this.active || this.testActive;
  }

  private detectPitch(sampleRate: number): TunerSnapshot {
    if (!this.tunerAnalyser) return SILENT_TUNER;
    const buf = this.tunerBuf as Float32Array<ArrayBuffer>;
    this.tunerAnalyser.getFloatTimeDomainData(buf);

    let rms = 0;
    for (let i = 0; i < buf.length; i++) {
      rms += buf[i] * buf[i];
    }
    rms = Math.sqrt(rms / buf.length);
    if (rms < 0.012) return SILENT_TUNER;

    // Trim leading/trailing weak edges for cleaner autocorrelation
    let r1 = 0;
    let r2 = buf.length - 1;
    const thres = 0.08;
    for (let i = 0; i < buf.length / 2; i++) {
      if (Math.abs(buf[i]) > thres) {
        r1 = i;
        break;
      }
    }
    for (let i = buf.length - 1; i >= buf.length / 2; i--) {
      if (Math.abs(buf[i]) > thres) {
        r2 = i;
        break;
      }
    }

    const len = r2 - r1;
    if (len < 128) return SILENT_TUNER;

    const minLag = Math.floor(sampleRate / 950);  // ~B5
    const maxLag = Math.min(Math.floor(len / 2), Math.floor(sampleRate / 65)); // ~C2

    let bestLag = -1;
    let bestCorr = 0;
    for (let lag = minLag; lag <= maxLag; lag++) {
      let sum = 0;
      let normA = 0;
      let normB = 0;
      for (let i = 0; i < len - lag; i++) {
        const a = buf[r1 + i];
        const b = buf[r1 + i + lag];
        sum += a * b;
        normA += a * a;
        normB += b * b;
      }
      const denom = Math.sqrt(normA * normB);
      const corr = denom > 0 ? sum / denom : 0;
      if (corr > bestCorr) {
        bestCorr = corr;
        bestLag = lag;
      }
    }

    if (bestLag <= 0 || bestCorr < 0.62) return SILENT_TUNER;

    const freq = sampleRate / bestLag;
    const midiFloat = 69 + 12 * Math.log2(freq / 440);
    const midi = Math.round(midiFloat);
    const cents = Math.max(-50, Math.min(50, Math.round((midiFloat - midi) * 100)));
    const note = NOTE_NAMES[((midi % 12) + 12) % 12];
    const octave = Math.floor(midi / 12) - 1;

    return {
      note,
      octave,
      frequencyHz: Number(freq.toFixed(1)),
      cents,
      inTune: Math.abs(cents) <= 5,
    };
  }

  public getMeters(runTuner = false): MeterSnapshot {
    if (!this.ctx || !this.inputAnalyser || !this.outAnalyserL || !this.outAnalyserR) {
      return {
        inputPeakDb: -60,
        outputLeftDb: -60,
        outputRightDb: -60,
        clipped: this.clipLatched,
        gateOpen: this.gateOpen,
        latencyMs: 0,
        sampleRate: 48000,
        tuner: SILENT_TUNER,
      };
    }

    const peakDb = (a: AnalyserNode, b: Float32Array<ArrayBuffer>): number => {
      a.getFloatTimeDomainData(b);
      let max = 0;
      for (let i = 0; i < b.length; i++) {
        const v = Math.abs(b[i]);
        if (v > max) max = v;
      }
      return max <= 0.0005 ? -60 : Math.min(6, 20 * Math.log10(max));
    };

    const inDb = peakDb(this.inputAnalyser, this.inBuf as Float32Array<ArrayBuffer>);
    const outL = peakDb(this.outAnalyserL, this.outBufL as Float32Array<ArrayBuffer>);
    const outR = peakDb(this.outAnalyserR, this.outBufR as Float32Array<ArrayBuffer>);

    // Smooth Noise Gate envelope follower
    if (this.gateEnabled && this.gateGain) {
      const shouldOpen = inDb >= this.gateThresholdDb;
      this.gateOpen = shouldOpen;
      this.gateGain.gain.setTargetAtTime(
        shouldOpen ? 1.0 : 0.04,
        this.ctx.currentTime,
        shouldOpen ? 0.006 : 0.08
      );
    } else {
      this.gateOpen = true;
    }

    if (outL >= -0.35 || outR >= -0.35) this.clipLatched = true;

    const baseLat = this.ctx.baseLatency || 0;
    const outLat = (this.ctx as AudioContext & { outputLatency?: number }).outputLatency || 0;

    return {
      inputPeakDb: inDb,
      outputLeftDb: outL,
      outputRightDb: outR,
      clipped: this.clipLatched,
      gateOpen: this.gateOpen,
      latencyMs: (baseLat + outLat) * 1000,
      sampleRate: this.ctx.sampleRate,
      tuner: runTuner ? this.detectPitch(this.ctx.sampleRate) : SILENT_TUNER,
    };
  }

  public dispose(): void {
    this.stopMic();
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}
