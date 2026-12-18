import type { AndroidProjectFile } from './androidPhase1';

export const PHASE2_FILES: AndroidProjectFile[] = [
  {
    path: 'app/src/main/cpp/dsp/BiquadFilter.h',
    phase: 2,
    language: 'cpp',
    summaryTh: 'RBJ Cookbook Biquad Filter สำหรับ HPF (80–120 Hz), 3-Band EQ และ Low/High Cut ในวงจร Echo',
    content: `#pragma once

#include <cmath>

namespace tkdsp {

enum class FilterType {
    HighPass,
    LowPass,
    LowShelf,
    Peaking,
    HighShelf
};

class BiquadFilter {
public:
    void configure(FilterType type, float sampleRate, float freqHz, float q, float gainDb = 0.0f) noexcept {
        constexpr float kPi = 3.14159265358979323846f;
        const float clampedFreq = (freqHz < 20.0f) ? 20.0f : (freqHz > sampleRate * 0.46f ? sampleRate * 0.46f : freqHz);
        const float omega = (2.0f * kPi * clampedFreq) / sampleRate;
        const float sn = std::sin(omega);
        const float cs = std::cos(omega);
        const float alpha = sn / (2.0f * (q > 0.05f ? q : 0.7071f));
        const float A = std::pow(10.0f, gainDb / 40.0f);

        float b0 = 1.0f, b1 = 0.0f, b2 = 0.0f;
        float a0 = 1.0f, a1 = 0.0f, a2 = 0.0f;

        switch (type) {
            case FilterType::HighPass:
                b0 = (1.0f + cs) * 0.5f;
                b1 = -(1.0f + cs);
                b2 = (1.0f + cs) * 0.5f;
                a0 = 1.0f + alpha;
                a1 = -2.0f * cs;
                a2 = 1.0f - alpha;
                break;

            case FilterType::LowPass:
                b0 = (1.0f - cs) * 0.5f;
                b1 = 1.0f - cs;
                b2 = (1.0f - cs) * 0.5f;
                a0 = 1.0f + alpha;
                a1 = -2.0f * cs;
                a2 = 1.0f - alpha;
                break;

            case FilterType::LowShelf: {
                const float beta = 2.0f * std::sqrt(A) * alpha;
                b0 = A * ((A + 1.0f) - (A - 1.0f) * cs + beta);
                b1 = 2.0f * A * ((A - 1.0f) - (A + 1.0f) * cs);
                b2 = A * ((A + 1.0f) - (A - 1.0f) * cs - beta);
                a0 = (A + 1.0f) + (A - 1.0f) * cs + beta;
                a1 = -2.0f * ((A - 1.0f) + (A + 1.0f) * cs);
                a2 = (A + 1.0f) + (A - 1.0f) * cs - beta;
                break;
            }

            case FilterType::Peaking:
                b0 = 1.0f + alpha * A;
                b1 = -2.0f * cs;
                b2 = 1.0f - alpha * A;
                a0 = 1.0f + alpha / A;
                a1 = -2.0f * cs;
                a2 = 1.0f - alpha / A;
                break;

            case FilterType::HighShelf: {
                const float beta = 2.0f * std::sqrt(A) * alpha;
                b0 = A * ((A + 1.0f) + (A - 1.0f) * cs + beta);
                b1 = -2.0f * A * ((A - 1.0f) + (A + 1.0f) * cs);
                b2 = A * ((A + 1.0f) + (A - 1.0f) * cs - beta);
                a0 = (A + 1.0f) - (A - 1.0f) * cs + beta;
                a1 = 2.0f * ((A - 1.0f) - (A + 1.0f) * cs);
                a2 = (A + 1.0f) - (A - 1.0f) * cs - beta;
                break;
            }
        }

        const float invA0 = 1.0f / a0;
        mB0 = b0 * invA0;
        mB1 = b1 * invA0;
        mB2 = b2 * invA0;
        mA1 = a1 * invA0;
        mA2 = a2 * invA0;
    }

    inline float process(float x) noexcept {
        // Direct Form II Transposed for numerical stability at low frequencies
        const float y = mB0 * x + mZ1;
        mZ1 = mB1 * x - mA1 * y + mZ2;
        mZ2 = mB2 * x - mA2 * y;
        return y;
    }

    void reset() noexcept {
        mZ1 = 0.0f;
        mZ2 = 0.0f;
    }

private:
    float mB0 = 1.0f, mB1 = 0.0f, mB2 = 0.0f;
    float mA1 = 0.0f, mA2 = 0.0f;
    float mZ1 = 0.0f, mZ2 = 0.0f;
};

} // namespace tkdsp
`,
  },
  {
    path: 'app/src/main/cpp/dsp/CompressorLimiter.h',
    phase: 2,
    language: 'cpp',
    summaryTh: 'Compressor คุมไดนามิกเสียงร้องคู่ Soft-Knee Safety Limiter กันสัญญาณพีคแตกเข้ามิกซ์',
    content: `#pragma once

#include <algorithm>
#include <cmath>

namespace tkdsp {

class CompressorLimiter {
public:
    void prepare(float sampleRate) noexcept {
        mSampleRate = sampleRate;
        updateTimeConstants(0.005f, 0.140f);
        mEnvelope = 0.0f;
        mGainReductionDb = 0.0f;
    }

    void setParams(float thresholdDb, float ratio, bool limiterEnabled) noexcept {
        mThresholdDb = std::clamp(thresholdDb, -40.0f, 0.0f);
        mRatio = std::clamp(ratio, 1.0f, 16.0f);
        mLimiterEnabled = limiterEnabled;
    }

    inline float process(float x) noexcept {
        const float level = std::fabs(x);
        const float coeff = (level > mEnvelope) ? mAttackCoeff : mReleaseCoeff;
        mEnvelope = coeff * mEnvelope + (1.0f - coeff) * level;

        const float envDb = (mEnvelope > 1e-6f) ? (20.0f * std::log10(mEnvelope)) : -120.0f;
        float gainDb = 0.0f;

        if (envDb > mThresholdDb) {
            const float over = envDb - mThresholdDb;
            gainDb = over * (1.0f / mRatio - 1.0f);
        }

        mGainReductionDb = gainDb;
        float out = x * std::pow(10.0f, gainDb / 20.0f);

        // Soft-knee brickwall limiter at -0.8 dBFS so live vocals never clip the mixer
        if (mLimiterEnabled) {
            constexpr float kCeiling = 0.912f; // ~ -0.8 dBFS
            const float absOut = std::fabs(out);
            if (absOut > kCeiling) {
                const float sign = (out >= 0.0f) ? 1.0f : -1.0f;
                const float excess = absOut - kCeiling;
                out = sign * (kCeiling + (1.0f - kCeiling) * std::tanh(excess / (1.0f - kCeiling)));
            }
        }
        return std::clamp(out, -1.0f, 1.0f);
    }

    float getGainReductionDb() const noexcept { return mGainReductionDb; }

private:
    void updateTimeConstants(float attackSec, float releaseSec) noexcept {
        mAttackCoeff = std::exp(-1.0f / (attackSec * mSampleRate));
        mReleaseCoeff = std::exp(-1.0f / (releaseSec * mSampleRate));
    }

    float mSampleRate = 48000.0f;
    float mThresholdDb = -20.0f;
    float mRatio = 4.0f;
    bool mLimiterEnabled = true;

    float mAttackCoeff = 0.99f;
    float mReleaseCoeff = 0.999f;
    float mEnvelope = 0.0f;
    float mGainReductionDb = 0.0f;
};

} // namespace tkdsp
`,
  },
  {
    path: 'app/src/main/cpp/dsp/StereoEcho.h',
    phase: 2,
    language: 'cpp',
    summaryTh: 'Stereo Echo / Ping-Pong Delay สูงสุด 1.5 วินาที พร้อม Linear Interpolation และ HPF/LPF ในวงจร Feedback',
    content: `#pragma once

#include "BiquadFilter.h"
#include <algorithm>
#include <array>
#include <cmath>
#include <cstdint>

namespace tkdsp {

/**
 * Zero-allocation circular buffer Echo / Delay with dual HPF/LPF damping
 * inside the feedback loop so repeated tails sit cleanly behind dry vocals.
 */
class StereoEcho {
public:
    static constexpr int32_t kMaxBufferFrames = 96000; // Up to 2.0 s @ 48 kHz

    void prepare(float sampleRate) noexcept {
        mSampleRate = sampleRate;
        mBufferL.fill(0.0f);
        mBufferR.fill(0.0f);
        mWriteIndex = 0;
        mSmoothedDelaySamples = (mDelayTimeMs * 0.001f) * mSampleRate;
        updateFilters();
    }

    void setParams(float timeMs, float feedback, float lowCutHz, float highCutHz) noexcept {
        mDelayTimeMs = std::clamp(timeMs, 40.0f, 1200.0f);
        mFeedback = std::clamp(feedback, 0.0f, 0.88f);
        if (std::fabs(lowCutHz - mLowCutHz) > 1.0f || std::fabs(highCutHz - mHighCutHz) > 1.0f) {
            mLowCutHz = std::clamp(lowCutHz, 80.0f, 900.0f);
            mHighCutHz = std::clamp(highCutHz, 1200.0f, 10000.0f);
            updateFilters();
        }
    }

    inline void process(float inputMono, float& outL, float& outR) noexcept {
        const float targetSamples = std::clamp((mDelayTimeMs * 0.001f) * mSampleRate,
                                               16.0f,
                                               static_cast<float>(kMaxBufferFrames - 4));
        // One-pole glide prevents zipper noise while dragging Delay Time live
        mSmoothedDelaySamples += 0.0015f * (targetSamples - mSmoothedDelaySamples);

        const float dL = readInterpolated(mBufferL, mSmoothedDelaySamples);
        // Subtle 12% right tap offset creates spacious karaoke stereo image
        const float dR = readInterpolated(mBufferR, mSmoothedDelaySamples * 0.94f);

        const float fbL = mLpL.process(mHpL.process(dL)) * mFeedback;
        const float fbR = mLpR.process(mHpR.process(dR)) * mFeedback;

        mBufferL[mWriteIndex] = std::clamp(inputMono + fbL, -1.5f, 1.5f);
        mBufferR[mWriteIndex] = std::clamp(inputMono * 0.92f + fbR, -1.5f, 1.5f);

        mWriteIndex = (mWriteIndex + 1) % kMaxBufferFrames;
        outL = dL;
        outR = dR;
    }

    void reset() noexcept {
        mBufferL.fill(0.0f);
        mBufferR.fill(0.0f);
        mHpL.reset(); mHpR.reset();
        mLpL.reset(); mLpR.reset();
    }

private:
    void updateFilters() noexcept {
        mHpL.configure(FilterType::HighPass, mSampleRate, mLowCutHz, 0.7071f);
        mHpR.configure(FilterType::HighPass, mSampleRate, mLowCutHz, 0.7071f);
        mLpL.configure(FilterType::LowPass, mSampleRate, mHighCutHz, 0.7071f);
        mLpR.configure(FilterType::LowPass, mSampleRate, mHighCutHz, 0.7071f);
    }

    inline float readInterpolated(const std::array<float, kMaxBufferFrames>& buf,
                                  float delaySamples) const noexcept {
        float readPos = static_cast<float>(mWriteIndex) - delaySamples;
        if (readPos < 0.0f) readPos += static_cast<float>(kMaxBufferFrames);

        const int32_t idx0 = static_cast<int32_t>(readPos) % kMaxBufferFrames;
        const int32_t idx1 = (idx0 + 1) % kMaxBufferFrames;
        const float frac = readPos - std::floor(readPos);
        return buf[idx0] + frac * (buf[idx1] - buf[idx0]);
    }

    float mSampleRate = 48000.0f;
    float mDelayTimeMs = 260.0f;
    float mFeedback = 0.38f;
    float mLowCutHz = 260.0f;
    float mHighCutHz = 3600.0f;
    float mSmoothedDelaySamples = 12480.0f;

    std::array<float, kMaxBufferFrames> mBufferL{};
    std::array<float, kMaxBufferFrames> mBufferR{};
    int32_t mWriteIndex = 0;

    BiquadFilter mHpL, mHpR;
    BiquadFilter mLpL, mLpR;
};

} // namespace tkdsp
`,
  },
  {
    path: 'app/src/main/cpp/dsp/KaraokeReverb.h',
    phase: 2,
    language: 'cpp',
    summaryTh: 'Stereo Schroeder/Freeverb Algorithmic Reverb (Pre-delay, 8 Damped Combs, 4 All-pass, Zero Alloc)',
    content: `#pragma once

#include <algorithm>
#include <array>
#include <cmath>
#include <cstdint>

namespace tkdsp {

/**
 * Lightweight stereo algorithmic Karaoke Hall Reverb tuned for live vocals:
 *  - Pre-delay buffer (0..120 ms) separates vocal consonants from the reverb wash
 *  - 8 parallel damped comb filters (4 per channel with stereo spread)
 *  - 4 series all-pass diffusers per channel
 *  - 100% static pre-allocated arrays — ZERO heap allocations
 */
class KaraokeReverb {
public:
    void prepare(float sampleRate) noexcept {
        mSampleRate = sampleRate;
        const float scale = sampleRate / 44100.0f;

        constexpr int32_t kCombBase[4] = { 1116, 1188, 1277, 1356 };
        constexpr int32_t kAllPassBase[4] = { 556, 441, 341, 225 };
        constexpr int32_t kStereoSpread = 23;

        for (int i = 0; i < 4; ++i) {
            mCombL[i].setLength(static_cast<int32_t>(kCombBase[i] * scale));
            mCombR[i].setLength(static_cast<int32_t>((kCombBase[i] + kStereoSpread) * scale));
            mAllPassL[i].setLength(static_cast<int32_t>(kAllPassBase[i] * scale));
            mAllPassR[i].setLength(static_cast<int32_t>((kAllPassBase[i] + kStereoSpread) * scale));
        }

        mPreDelayBuf.fill(0.0f);
        mPreDelayWrite = 0;
        updateCoefficients();
    }

    void setParams(float preDelayMs, float decaySec, float dampingHz) noexcept {
        mPreDelayMs = std::clamp(preDelayMs, 0.0f, 120.0f);
        mDecaySec = std::clamp(decaySec, 0.4f, 5.2f);
        mDampingHz = std::clamp(dampingHz, 1200.0f, 12000.0f);
        updateCoefficients();
    }

    inline void process(float inputMono, float& outL, float& outR) noexcept {
        // Pre-delay
        mPreDelayBuf[mPreDelayWrite] = inputMono;
        const int32_t delaySamples = std::clamp(
            static_cast<int32_t>((mPreDelayMs * 0.001f) * mSampleRate),
            0,
            kMaxPreDelay - 1
        );
        int32_t readIdx = mPreDelayWrite - delaySamples;
        if (readIdx < 0) readIdx += kMaxPreDelay;
        const float delayed = mPreDelayBuf[readIdx] * 0.18f;
        mPreDelayWrite = (mPreDelayWrite + 1) % kMaxPreDelay;

        float accL = 0.0f;
        float accR = 0.0f;
        for (int i = 0; i < 4; ++i) {
            accL += mCombL[i].process(delayed, mFeedback, mDamp);
            accR += mCombR[i].process(delayed, mFeedback, mDamp);
        }

        for (int i = 0; i < 4; ++i) {
            accL = mAllPassL[i].process(accL);
            accR = mAllPassR[i].process(accR);
        }

        outL = accL;
        outR = accR;
    }

private:
    static constexpr int32_t kMaxCombLen = 2048;
    static constexpr int32_t kMaxAllPassLen = 1024;
    static constexpr int32_t kMaxPreDelay = 6144; // ~128 ms @ 48 kHz

    struct Comb {
        std::array<float, kMaxCombLen> buf{};
        int32_t len = 1024;
        int32_t idx = 0;
        float filterStore = 0.0f;

        void setLength(int32_t n) noexcept {
            len = std::clamp(n, 64, kMaxCombLen);
            buf.fill(0.0f);
            idx = 0;
            filterStore = 0.0f;
        }

        inline float process(float x, float feedback, float damp) noexcept {
            const float out = buf[idx];
            filterStore = (out * (1.0f - damp)) + (filterStore * damp);
            buf[idx] = x + (filterStore * feedback);
            if (++idx >= len) idx = 0;
            return out;
        }
    };

    struct AllPass {
        std::array<float, kMaxAllPassLen> buf{};
        int32_t len = 256;
        int32_t idx = 0;

        void setLength(int32_t n) noexcept {
            len = std::clamp(n, 16, kMaxAllPassLen);
            buf.fill(0.0f);
            idx = 0;
        }

        inline float process(float x) noexcept {
            const float bufOut = buf[idx];
            const float out = -x + bufOut;
            buf[idx] = x + (bufOut * 0.5f);
            if (++idx >= len) idx = 0;
            return out;
        }
    };

    void updateCoefficients() noexcept {
        // Approximate RT60 decay into comb feedback gain
        const float normDecay = (mDecaySec - 0.4f) / 4.8f;
        mFeedback = std::clamp(0.68f + normDecay * 0.24f, 0.65f, 0.93f);

        // Convert damping Hz into one-pole coefficient (lower Hz => darker tail)
        const float dampNorm = 1.0f - std::clamp((mDampingHz - 1200.0f) / 10800.0f, 0.0f, 1.0f);
        mDamp = 0.10f + dampNorm * 0.58f;
    }

    float mSampleRate = 48000.0f;
    float mPreDelayMs = 28.0f;
    float mDecaySec = 2.0f;
    float mDampingHz = 4800.0f;
    float mFeedback = 0.80f;
    float mDamp = 0.35f;

    std::array<float, kMaxPreDelay> mPreDelayBuf{};
    int32_t mPreDelayWrite = 0;

    std::array<Comb, 4> mCombL{};
    std::array<Comb, 4> mCombR{};
    std::array<AllPass, 4> mAllPassL{};
    std::array<AllPass, 4> mAllPassR{};
};

} // namespace tkdsp
`,
  },
  {
    path: 'app/src/main/cpp/dsp/VocalDspChain.h',
    phase: 2,
    language: 'cpp',
    summaryTh: 'ต่อสายสัญญาณทั้งหมดครบตามสเปก: HPF -> 3-Band EQ -> Comp/Limiter -> Parallel Dry/Echo/Reverb -> Master + Peak Meter',
    content: `#pragma once

#include "BiquadFilter.h"
#include "CompressorLimiter.h"
#include "KaraokeReverb.h"
#include "StereoEcho.h"

#include <algorithm>
#include <atomic>
#include <cmath>

namespace tkdsp {

struct VocalParams {
    float micGain = 1.0f;
    float dryLevel = 0.95f;
    float echoLevel = 0.34f;
    float reverbLevel = 0.30f;
    float masterGain = 1.0f;
    bool bypass = false;

    float hpfFreqHz = 95.0f;
    float eqLowDb = 0.0f;
    float eqMidDb = 1.5f;
    float eqHighDb = 2.0f;

    float compThresholdDb = -20.0f;
    float compRatio = 4.0f;
    bool limiterEnabled = true;

    float echoTimeMs = 220.0f;
    float echoFeedback = 0.36f;
    float echoLowCutHz = 260.0f;
    float echoHighCutHz = 3600.0f;

    float reverbPreDelayMs = 28.0f;
    float reverbDecaySec = 2.0f;
    float reverbDampingHz = 4800.0f;
};

class VocalDspChain {
public:
    void prepare(float sampleRate) noexcept {
        mSampleRate = sampleRate;
        mComp.prepare(sampleRate);
        mEcho.prepare(sampleRate);
        mReverb.prepare(sampleRate);
        syncFilters(mActiveParams);
    }

    // Called from UI thread via atomic dirty flag (lock-free)
    void setParams(const VocalParams& p) noexcept {
        mMicGain.store(p.micGain, std::memory_order_relaxed);
        mDryLevel.store(p.dryLevel, std::memory_order_relaxed);
        mEchoLevel.store(p.echoLevel, std::memory_order_relaxed);
        mReverbLevel.store(p.reverbLevel, std::memory_order_relaxed);
        mMasterGain.store(p.masterGain, std::memory_order_relaxed);
        mBypass.store(p.bypass, std::memory_order_relaxed);

        mHpfFreq.store(p.hpfFreqHz, std::memory_order_relaxed);
        mEqLowDb.store(p.eqLowDb, std::memory_order_relaxed);
        mEqMidDb.store(p.eqMidDb, std::memory_order_relaxed);
        mEqHighDb.store(p.eqHighDb, std::memory_order_relaxed);

        mCompThreshDb.store(p.compThresholdDb, std::memory_order_relaxed);
        mCompRatio.store(p.compRatio, std::memory_order_relaxed);
        mLimiterOn.store(p.limiterEnabled, std::memory_order_relaxed);

        mEchoTimeMs.store(p.echoTimeMs, std::memory_order_relaxed);
        mEchoFeedback.store(p.echoFeedback, std::memory_order_relaxed);
        mEchoLowCut.store(p.echoLowCutHz, std::memory_order_relaxed);
        mEchoHighCut.store(p.echoHighCutHz, std::memory_order_relaxed);

        mReverbPreDelay.store(p.reverbPreDelayMs, std::memory_order_relaxed);
        mReverbDecay.store(p.reverbDecaySec, std::memory_order_relaxed);
        mReverbDamp.store(p.reverbDampingHz, std::memory_order_relaxed);

        mFiltersDirty.store(true, std::memory_order_release);
    }

    // Audio thread block processing — zero locks, zero allocations
    void processBlock(const float* inputMono, float* outputStereo, int32_t numFrames) noexcept {
        if (mFiltersDirty.exchange(false, std::memory_order_acquire)) {
            VocalParams p;
            p.hpfFreqHz = mHpfFreq.load(std::memory_order_relaxed);
            p.eqLowDb = mEqLowDb.load(std::memory_order_relaxed);
            p.eqMidDb = mEqMidDb.load(std::memory_order_relaxed);
            p.eqHighDb = mEqHighDb.load(std::memory_order_relaxed);
            syncFilters(p);
        }

        const float micGain = mMicGain.load(std::memory_order_relaxed);
        const float dryLevel = mDryLevel.load(std::memory_order_relaxed);
        const float echoLevel = mEchoLevel.load(std::memory_order_relaxed);
        const float reverbLevel = mReverbLevel.load(std::memory_order_relaxed);
        const float masterGain = mMasterGain.load(std::memory_order_relaxed);
        const bool bypass = mBypass.load(std::memory_order_relaxed);

        mComp.setParams(mCompThreshDb.load(std::memory_order_relaxed),
                        mCompRatio.load(std::memory_order_relaxed),
                        mLimiterOn.load(std::memory_order_relaxed));
        mEcho.setParams(mEchoTimeMs.load(std::memory_order_relaxed),
                        mEchoFeedback.load(std::memory_order_relaxed),
                        mEchoLowCut.load(std::memory_order_relaxed),
                        mEchoHighCut.load(std::memory_order_relaxed));
        mReverb.setParams(mReverbPreDelay.load(std::memory_order_relaxed),
                          mReverbDecay.load(std::memory_order_relaxed),
                          mReverbDamp.load(std::memory_order_relaxed));

        float inPeak = 0.0f;
        float outPeakL = 0.0f;
        float outPeakR = 0.0f;

        for (int32_t i = 0; i < numFrames; ++i) {
            const float mic = inputMono[i] * micGain;
            inPeak = std::max(inPeak, std::fabs(mic));

            if (bypass) {
                const float clean = std::clamp(mic * masterGain, -1.0f, 1.0f);
                outPeakL = std::max(outPeakL, std::fabs(clean));
                outPeakR = std::max(outPeakR, std::fabs(clean));
                outputStereo[i * 2] = clean;
                outputStereo[i * 2 + 1] = clean;
                continue;
            }

            // 1) HPF -> 3-Band EQ -> Compressor / Safety Limiter
            float vocal = mHpf.process(mic);
            vocal = mEqLow.process(vocal);
            vocal = mEqMid.process(vocal);
            vocal = mEqHigh.process(vocal);
            vocal = mComp.process(vocal);

            // 2) Parallel Send/Return: Dry + Echo + Reverb
            float echoL = 0.0f, echoR = 0.0f;
            mEcho.process(vocal, echoL, echoR);

            float revL = 0.0f, revR = 0.0f;
            mReverb.process(vocal, revL, revR);

            // 3) Sum to Master Output
            float sumL = (vocal * dryLevel + echoL * echoLevel + revL * reverbLevel) * masterGain;
            float sumR = (vocal * dryLevel + echoR * echoLevel + revR * reverbLevel) * masterGain;

            sumL = std::clamp(sumL, -1.0f, 1.0f);
            sumR = std::clamp(sumR, -1.0f, 1.0f);

            outPeakL = std::max(outPeakL, std::fabs(sumL));
            outPeakR = std::max(outPeakR, std::fabs(sumR));

            outputStereo[i * 2] = sumL;
            outputStereo[i * 2 + 1] = sumR;
        }

        mPeakIn.store(inPeak, std::memory_order_relaxed);
        mPeakOutL.store(outPeakL, std::memory_order_relaxed);
        mPeakOutR.store(outPeakR, std::memory_order_relaxed);
        if (outPeakL >= 0.96f || outPeakR >= 0.96f) {
            mClipped.store(true, std::memory_order_relaxed);
        }
    }

    float getPeakIn() const noexcept { return mPeakIn.load(std::memory_order_relaxed); }
    float getPeakOutL() const noexcept { return mPeakOutL.load(std::memory_order_relaxed); }
    float getPeakOutR() const noexcept { return mPeakOutR.load(std::memory_order_relaxed); }
    bool isClipped() const noexcept { return mClipped.load(std::memory_order_relaxed); }
    void clearClip() noexcept { mClipped.store(false, std::memory_order_relaxed); }

private:
    void syncFilters(const VocalParams& p) noexcept {
        mHpf.configure(FilterType::HighPass, mSampleRate, p.hpfFreqHz, 0.7071f);
        mEqLow.configure(FilterType::LowShelf, mSampleRate, 120.0f, 0.7071f, p.eqLowDb);
        mEqMid.configure(FilterType::Peaking, mSampleRate, 1600.0f, 1.1f, p.eqMidDb);
        mEqHigh.configure(FilterType::HighShelf, mSampleRate, 8500.0f, 0.7071f, p.eqHighDb);
    }

    float mSampleRate = 48000.0f;
    VocalParams mActiveParams{};

    BiquadFilter mHpf;
    BiquadFilter mEqLow;
    BiquadFilter mEqMid;
    BiquadFilter mEqHigh;
    CompressorLimiter mComp;
    StereoEcho mEcho;
    KaraokeReverb mReverb;

    std::atomic<bool> mFiltersDirty{true};
    std::atomic<bool> mBypass{false};
    std::atomic<float> mMicGain{1.0f};
    std::atomic<float> mDryLevel{0.95f};
    std::atomic<float> mEchoLevel{0.34f};
    std::atomic<float> mReverbLevel{0.30f};
    std::atomic<float> mMasterGain{1.0f};

    std::atomic<float> mHpfFreq{95.0f};
    std::atomic<float> mEqLowDb{0.0f};
    std::atomic<float> mEqMidDb{1.5f};
    std::atomic<float> mEqHighDb{2.0f};

    std::atomic<float> mCompThreshDb{-20.0f};
    std::atomic<float> mCompRatio{4.0f};
    std::atomic<bool> mLimiterOn{true};

    std::atomic<float> mEchoTimeMs{220.0f};
    std::atomic<float> mEchoFeedback{0.36f};
    std::atomic<float> mEchoLowCut{260.0f};
    std::atomic<float> mEchoHighCut{3600.0f};

    std::atomic<float> mReverbPreDelay{28.0f};
    std::atomic<float> mReverbDecay{2.0f};
    std::atomic<float> mReverbDamp{4800.0f};

    std::atomic<float> mPeakIn{0.0f};
    std::atomic<float> mPeakOutL{0.0f};
    std::atomic<float> mPeakOutR{0.0f};
    std::atomic<bool> mClipped{false};
};

} // namespace tkdsp
`,
  },
  {
    path: 'app/src/main/cpp/AudioEngine.h',
    phase: 2,
    language: 'cpp',
    summaryTh: 'เฟส 2+: Engine เต็มที่รวม VocalDspChain และรองรับการรับส่งพารามิเตอร์/มิเตอร์แบบ Lock-Free',
    content: `#pragma once

#include "dsp/VocalDspChain.h"
#include <atomic>
#include <cstdint>
#include <memory>
#include <oboe/Oboe.h>

class AudioEngine : public oboe::AudioStreamDataCallback,
                    public oboe::AudioStreamErrorCallback {
public:
    AudioEngine() = default;
    ~AudioEngine() override;

    bool start(int32_t inputDeviceId,
               int32_t outputDeviceId,
               int32_t sampleRate,
               int32_t framesPerBurst);
    void stop();

    void updateParams(const tkdsp::VocalParams& params) noexcept { mDsp.setParams(params); }
    void clearClip() noexcept { mDsp.clearClip(); }

    bool isRunning() const noexcept { return mRunning.load(std::memory_order_relaxed); }
    int32_t getSampleRate() const noexcept { return mSampleRate.load(std::memory_order_relaxed); }
    int32_t getXRunCount() const noexcept { return mXRunCount.load(std::memory_order_relaxed); }
    double getEstimatedLatencyMs() const noexcept { return mEstimatedLatencyMs.load(std::memory_order_relaxed); }
    float getPeakIn() const noexcept { return mDsp.getPeakIn(); }
    float getPeakOutL() const noexcept { return mDsp.getPeakOutL(); }
    float getPeakOutR() const noexcept { return mDsp.getPeakOutR(); }
    bool isClipped() const noexcept { return mDsp.isClipped(); }

    oboe::DataCallbackResult onAudioReady(oboe::AudioStream* outputStream,
                                          void* audioData,
                                          int32_t numFrames) override;
    void onErrorAfterClose(oboe::AudioStream* stream, oboe::Result error) override;

private:
    static constexpr int32_t kMaxFrames = 2048;

    oboe::Result openInputStream(int32_t deviceId, int32_t sampleRate, int32_t framesPerBurst);
    oboe::Result openOutputStream(int32_t deviceId, int32_t sampleRate, int32_t framesPerBurst);
    void updateLatencyEstimate();

    std::shared_ptr<oboe::AudioStream> mInputStream;
    std::shared_ptr<oboe::AudioStream> mOutputStream;
    tkdsp::VocalDspChain mDsp;
    float mInputBuffer[kMaxFrames]{};

    std::atomic<bool> mRunning{false};
    std::atomic<int32_t> mSampleRate{48000};
    std::atomic<int32_t> mXRunCount{0};
    std::atomic<double> mEstimatedLatencyMs{0.0};
};
`,
  },
  {
    path: 'app/src/main/cpp/AudioEngine.cpp',
    phase: 2,
    language: 'cpp',
    summaryTh: 'เฟส 2+: เชื่อม Oboe Input/Output เข้ากับ VocalDspChain::processBlock แบบ Low-Latency',
    content: `#include "AudioEngine.h"

#include <algorithm>
#include <android/log.h>

#define LOG_TAG "TKVocalFX"
#define LOGI(...) __android_log_print(ANDROID_LOG_INFO, LOG_TAG, __VA_ARGS__)
#define LOGE(...) __android_log_print(ANDROID_LOG_ERROR, LOG_TAG, __VA_ARGS__)

AudioEngine::~AudioEngine() {
    stop();
}

bool AudioEngine::start(int32_t inputDeviceId,
                        int32_t outputDeviceId,
                        int32_t sampleRate,
                        int32_t framesPerBurst) {
    stop();

    const int32_t targetRate = (sampleRate > 0) ? sampleRate : 48000;
    const int32_t targetBurst = (framesPerBurst > 0) ? framesPerBurst : 192;

    if (openInputStream(inputDeviceId, targetRate, targetBurst) != oboe::Result::OK) {
        LOGE("Cannot open input stream");
        return false;
    }

    const int32_t actualRate = mInputStream->getSampleRate();
    if (openOutputStream(outputDeviceId, actualRate, targetBurst) != oboe::Result::OK) {
        LOGE("Cannot open output stream");
        stop();
        return false;
    }

    // Prepare DSP buffers BEFORE starting callbacks
    mDsp.prepare(static_cast<float>(mOutputStream->getSampleRate()));

    if (mInputStream->requestStart() != oboe::Result::OK ||
        mOutputStream->requestStart() != oboe::Result::OK) {
        LOGE("Cannot start streams");
        stop();
        return false;
    }

    mSampleRate.store(mOutputStream->getSampleRate(), std::memory_order_relaxed);
    mRunning.store(true, std::memory_order_relaxed);
    updateLatencyEstimate();
    LOGI("DSP engine active @ %d Hz (latency %.2f ms)",
         mSampleRate.load(), mEstimatedLatencyMs.load());
    return true;
}

void AudioEngine::stop() {
    mRunning.store(false, std::memory_order_relaxed);
    if (mOutputStream) {
        mOutputStream->requestStop();
        mOutputStream->close();
        mOutputStream.reset();
    }
    if (mInputStream) {
        mInputStream->requestStop();
        mInputStream->close();
        mInputStream.reset();
    }
}

oboe::Result AudioEngine::openInputStream(int32_t deviceId, int32_t sampleRate, int32_t framesPerBurst) {
    oboe::AudioStreamBuilder builder;
    builder.setDirection(oboe::Direction::Input)
        ->setPerformanceMode(oboe::PerformanceMode::LowLatency)
        ->setSharingMode(oboe::SharingMode::Exclusive)
        ->setFormat(oboe::AudioFormat::Float)
        ->setChannelCount(oboe::ChannelCount::Mono)
        ->setSampleRate(sampleRate)
        ->setInputPreset(oboe::InputPreset::Unprocessed)
        ->setFramesPerDataCallback(framesPerBurst);
    if (deviceId > 0) builder.setDeviceId(deviceId);

    oboe::Result res = builder.openStream(mInputStream);
    if (res == oboe::Result::OK) {
        mInputStream->setBufferSizeInFrames(mInputStream->getFramesPerBurst() * 2);
    }
    return res;
}

oboe::Result AudioEngine::openOutputStream(int32_t deviceId, int32_t sampleRate, int32_t framesPerBurst) {
    oboe::AudioStreamBuilder builder;
    builder.setDirection(oboe::Direction::Output)
        ->setPerformanceMode(oboe::PerformanceMode::LowLatency)
        ->setSharingMode(oboe::SharingMode::Exclusive)
        ->setFormat(oboe::AudioFormat::Float)
        ->setChannelCount(oboe::ChannelCount::Stereo)
        ->setSampleRate(sampleRate)
        ->setFramesPerDataCallback(framesPerBurst)
        ->setDataCallback(this)
        ->setErrorCallback(this);
    if (deviceId > 0) builder.setDeviceId(deviceId);

    oboe::Result res = builder.openStream(mOutputStream);
    if (res == oboe::Result::OK) {
        mOutputStream->setBufferSizeInFrames(mOutputStream->getFramesPerBurst() * 2);
    }
    return res;
}

void AudioEngine::updateLatencyEstimate() {
    if (!mInputStream || !mOutputStream) return;
    auto inLat = mInputStream->calculateLatencyMillis();
    auto outLat = mOutputStream->calculateLatencyMillis();
    if (inLat && outLat) {
        mEstimatedLatencyMs.store(inLat.value() + outLat.value(), std::memory_order_relaxed);
    }
}

oboe::DataCallbackResult AudioEngine::onAudioReady(oboe::AudioStream* outputStream,
                                                   void* audioData,
                                                   int32_t numFrames) {
    auto* out = static_cast<float*>(audioData);
    const int32_t frames = std::min(numFrames, kMaxFrames);

    if (!mInputStream) {
        std::fill_n(out, numFrames * 2, 0.0f);
        return oboe::DataCallbackResult::Continue;
    }

    auto readRes = mInputStream->read(mInputBuffer, frames, 0);
    const int32_t readFrames = readRes ? readRes.value() : 0;
    if (readFrames < frames) {
        std::fill(mInputBuffer + readFrames, mInputBuffer + frames, 0.0f);
    }

    mDsp.processBlock(mInputBuffer, out, frames);

    if (frames < numFrames) {
        std::fill(out + frames * 2, out + numFrames * 2, 0.0f);
    }

    mXRunCount.store(outputStream->getXRunCount().value(), std::memory_order_relaxed);
    return oboe::DataCallbackResult::Continue;
}

void AudioEngine::onErrorAfterClose(oboe::AudioStream*, oboe::Result error) {
    if (error == oboe::Result::ErrorDisconnected) {
        mRunning.store(false, std::memory_order_relaxed);
    }
}
`,
  },
  {
    path: 'app/src/main/cpp/native-lib.cpp',
    phase: 2,
    language: 'cpp',
    summaryTh: 'JNI Bridge เชื่อมระหว่าง Kotlin (VocalFxNative) กับ C++ AudioEngine',
    content: `#include "AudioEngine.h"
#include <jni.h>
#include <memory>

namespace {
std::unique_ptr<AudioEngine> gEngine;

AudioEngine* ensureEngine() {
    if (!gEngine) {
        gEngine = std::make_unique<AudioEngine>();
    }
    return gEngine.get();
}
} // namespace

extern "C" {

JNIEXPORT jboolean JNICALL
Java_com_tkvocalfx_app_audio_VocalFxNative_nativeStart(
        JNIEnv*, jobject,
        jint inputDeviceId,
        jint outputDeviceId,
        jint sampleRate,
        jint framesPerBurst) {
    return ensureEngine()->start(inputDeviceId, outputDeviceId, sampleRate, framesPerBurst);
}

JNIEXPORT void JNICALL
Java_com_tkvocalfx_app_audio_VocalFxNative_nativeStop(JNIEnv*, jobject) {
    if (gEngine) gEngine->stop();
}

JNIEXPORT void JNICALL
Java_com_tkvocalfx_app_audio_VocalFxNative_nativeUpdateParams(
        JNIEnv*, jobject,
        jfloat micGain, jfloat dryLevel, jfloat echoLevel, jfloat reverbLevel, jfloat masterGain,
        jboolean bypass,
        jfloat hpfFreqHz, jfloat eqLowDb, jfloat eqMidDb, jfloat eqHighDb,
        jfloat compThresholdDb, jfloat compRatio, jboolean limiterEnabled,
        jfloat echoTimeMs, jfloat echoFeedback, jfloat echoLowCutHz, jfloat echoHighCutHz,
        jfloat reverbPreDelayMs, jfloat reverbDecaySec, jfloat reverbDampingHz) {
    tkdsp::VocalParams p;
    p.micGain = micGain;
    p.dryLevel = dryLevel;
    p.echoLevel = echoLevel;
    p.reverbLevel = reverbLevel;
    p.masterGain = masterGain;
    p.bypass = bypass;
    p.hpfFreqHz = hpfFreqHz;
    p.eqLowDb = eqLowDb;
    p.eqMidDb = eqMidDb;
    p.eqHighDb = eqHighDb;
    p.compThresholdDb = compThresholdDb;
    p.compRatio = compRatio;
    p.limiterEnabled = limiterEnabled;
    p.echoTimeMs = echoTimeMs;
    p.echoFeedback = echoFeedback;
    p.echoLowCutHz = echoLowCutHz;
    p.echoHighCutHz = echoHighCutHz;
    p.reverbPreDelayMs = reverbPreDelayMs;
    p.reverbDecaySec = reverbDecaySec;
    p.reverbDampingHz = reverbDampingHz;
    ensureEngine()->updateParams(p);
}

JNIEXPORT jfloatArray JNICALL
Java_com_tkvocalfx_app_audio_VocalFxNative_nativeGetTelemetry(JNIEnv* env, jobject) {
    jfloat values[7] = { 0.f, 0.f, 0.f, 0.f, 0.f, 0.f, 0.f };
    if (gEngine) {
        values[0] = gEngine->getPeakIn();
        values[1] = gEngine->getPeakOutL();
        values[2] = gEngine->getPeakOutR();
        values[3] = gEngine->isClipped() ? 1.f : 0.f;
        values[4] = static_cast<float>(gEngine->getEstimatedLatencyMs());
        values[5] = static_cast<float>(gEngine->getXRunCount());
        values[6] = static_cast<float>(gEngine->getSampleRate());
    }
    jfloatArray out = env->NewFloatArray(7);
    env->SetFloatArrayRegion(out, 0, 7, values);
    return out;
}

JNIEXPORT void JNICALL
Java_com_tkvocalfx_app_audio_VocalFxNative_nativeClearClip(JNIEnv*, jobject) {
    if (gEngine) gEngine->clearClip();
}

} // extern "C"
`,
  },
];
