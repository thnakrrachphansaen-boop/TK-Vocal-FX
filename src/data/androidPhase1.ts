export interface AndroidProjectFile {
  path: string;
  phase: 1 | 2 | 3;
  language: 'kotlin' | 'cpp' | 'xml' | 'cmake' | 'toml' | 'markdown';
  summaryTh: string;
  /** Optional note if a newer phase supersedes this file in full project export */
  replaces?: string;
  /** Whether included in the final combined ZIP export */
  includeInFinalZip?: boolean;
  content: string;
}

export const PHASE1_FILES: AndroidProjectFile[] = [
  {
    path: 'settings.gradle.kts',
    phase: 1,
    language: 'kotlin',
    summaryTh: 'ตั้งค่าชื่อโปรเจกต์ TK Vocal FX และ repository สำหรับดึงไลบรารี Oboe / Jetpack Compose',
    content: `pluginManagement {
    repositories {
        google {
            content {
                includeGroupByRegex("com\\\\.android.*")
                includeGroupByRegex("com\\\\.google.*")
                includeGroupByRegex("androidx.*")
            }
        }
        mavenCentral()
        gradlePluginPortal()
    }
}

dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
    }
}

rootProject.name = "TKVocalFX"
include(":app")
`,
  },
  {
    path: 'gradle/libs.versions.toml',
    phase: 1,
    language: 'toml',
    summaryTh: 'จัดการเวอร์ชันของ AGP, Kotlin, Compose BOM, Coroutines และ Oboe 1.9.0',
    content: `[versions]
agp = "8.7.3"
kotlin = "2.0.21"
coreKtx = "1.15.0"
lifecycleRuntimeKtx = "2.8.7"
activityCompose = "1.9.3"
composeBom = "2024.12.01"
datastore = "1.1.1"
oboe = "1.9.0"

[libraries]
androidx-core-ktx = { group = "androidx.core", name = "core-ktx", version.ref = "coreKtx" }
androidx-lifecycle-runtime-ktx = { group = "androidx.lifecycle", name = "lifecycle-runtime-ktx", version.ref = "lifecycleRuntimeKtx" }
androidx-lifecycle-viewmodel-compose = { group = "androidx.lifecycle", name = "lifecycle-viewmodel-compose", version.ref = "lifecycleRuntimeKtx" }
androidx-activity-compose = { group = "androidx.activity", name = "activity-compose", version.ref = "activityCompose" }
androidx-compose-bom = { group = "androidx.compose", name = "compose-bom", version.ref = "composeBom" }
androidx-ui = { group = "androidx.compose.ui", name = "ui" }
androidx-ui-graphics = { group = "androidx.compose.ui", name = "ui-graphics" }
androidx-ui-tooling-preview = { group = "androidx.compose.ui", name = "ui-tooling-preview" }
androidx-material3 = { group = "androidx.compose.material3", name = "material3" }
androidx-material-icons-extended = { group = "androidx.compose.material", name = "material-icons-extended" }
androidx-datastore-preferences = { group = "androidx.datastore", name = "datastore-preferences", version.ref = "datastore" }
google-oboe = { group = "com.google.oboe", name = "oboe", version.ref = "oboe" }

[plugins]
android-application = { id = "com.android.application", version.ref = "agp" }
kotlin-android = { id = "org.jetbrains.kotlin.android", version.ref = "kotlin" }
kotlin-compose = { id = "org.jetbrains.kotlin.plugin.compose", version.ref = "kotlin" }
`,
  },
  {
    path: 'build.gradle.kts',
    phase: 1,
    language: 'kotlin',
    summaryTh: 'Gradle root config ประกาศ plugins ของ Android และ Compose Compiler',
    content: `plugins {
    alias(libs.plugins.android.application) apply false
    alias(libs.plugins.kotlin.android) apply false
    alias(libs.plugins.kotlin.compose) apply false
}
`,
  },
  {
    path: 'app/build.gradle.kts',
    phase: 1,
    language: 'kotlin',
    summaryTh: 'เปิด Prefab สำหรับ Oboe, ตั้งค่า CMake C++17 และคอมไพล์แบบ -O3 เพื่อลดความหน่วงเสียง',
    content: `plugins {
    alias(libs.plugins.android.application)
    alias(libs.plugins.kotlin.android)
    alias(libs.plugins.kotlin.compose)
}

android {
    namespace = "com.tkvocalfx.app"
    compileSdk = 35
    ndkVersion = "27.1.12297006"

    defaultConfig {
        applicationId = "com.tkvocalfx.app"
        minSdk = 26
        targetSdk = 35
        versionCode = 1
        versionName = "1.0.0"

        ndk {
            // รองรับเครื่องมือถือและแท็บเล็ตหลักที่ใช้หน้างานสด
            abiFilters += listOf("arm64-v8a", "armeabi-v7a")
        }

        externalNativeBuild {
            cmake {
                cppFlags += listOf("-std=c++17", "-O3", "-fno-exceptions", "-fno-rtti", "-ffast-math")
                arguments += listOf("-DANDROID_STL=c++_shared")
            }
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = true
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
        debug {
            // เปิด optimize DSP แม้ในโหมด debug เพื่อให้ทดสอบความหน่วงจริงได้
            externalNativeBuild {
                cmake {
                    cppFlags += listOf("-O2")
                }
            }
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }

    buildFeatures {
        compose = true
        prefab = true
    }

    externalNativeBuild {
        cmake {
            path = file("src/main/cpp/CMakeLists.txt")
            version = "3.22.1"
        }
    }
}

dependencies {
    implementation(libs.androidx.core.ktx)
    implementation(libs.androidx.lifecycle.runtime.ktx)
    implementation(libs.androidx.lifecycle.viewmodel.compose)
    implementation(libs.androidx.activity.compose)
    implementation(platform(libs.androidx.compose.bom))
    implementation(libs.androidx.ui)
    implementation(libs.androidx.ui.graphics)
    implementation(libs.androidx.ui.tooling.preview)
    implementation(libs.androidx.material3)
    implementation(libs.androidx.material.icons.extended)
    implementation(libs.androidx.datastore.preferences)
    implementation(libs.google.oboe)
}
`,
  },
  {
    path: 'app/src/main/AndroidManifest.xml',
    phase: 1,
    language: 'xml',
    summaryTh: 'ขอสิทธิ์ RECORD_AUDIO, MODIFY_AUDIO_SETTINGS และระบุฟีเจอร์ USB Host / Low-Latency Audio',
    content: `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">

    <uses-permission android:name="android.permission.RECORD_AUDIO" />
    <uses-permission android:name="android.permission.MODIFY_AUDIO_SETTINGS" />

    <!-- ไม่บังคับ required="true" เพื่อให้ติดตั้งบนเครื่องทดสอบได้ แต่แจ้งระบบว่ารองรับ USB Audio -->
    <uses-feature android:name="android.hardware.usb.host" android:required="false" />
    <uses-feature android:name="android.hardware.audio.low_latency" android:required="false" />
    <uses-feature android:name="android.hardware.audio.pro" android:required="false" />
    <uses-feature android:name="android.hardware.microphone" android:required="true" />

    <application
        android:allowBackup="true"
        android:label="@string/app_name"
        android:supportsRtl="true"
        android:theme="@android:style/Theme.Material.NoActionBar">

        <activity
            android:name=".MainActivity"
            android:exported="true"
            android:configChanges="orientation|screenSize|keyboardHidden"
            android:launchMode="singleTop"
            android:screenOrientation="portrait">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>
    </application>
</manifest>
`,
  },
  {
    path: 'app/src/main/res/values/strings.xml',
    phase: 1,
    language: 'xml',
    summaryTh: 'ตั้งชื่อแอพ TK Vocal FX สำหรับแสดงบน Launcher',
    content: `<resources>
    <string name="app_name">TK Vocal FX</string>
</resources>
`,
  },
  {
    path: 'app/src/main/cpp/CMakeLists.txt',
    phase: 1,
    language: 'cmake',
    summaryTh: 'ผูกไลบรารี Oboe ผ่าน Prefab และสร้าง shared library tkvocalfx_native',
    content: `cmake_minimum_required(VERSION 3.22.1)
project("tkvocalfx_native" LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

find_package(oboe REQUIRED CONFIG)

add_library(
    tkvocalfx_native
    SHARED
    native-lib.cpp
    AudioEngine.cpp
)

target_include_directories(
    tkvocalfx_native
    PRIVATE
    \${CMAKE_CURRENT_SOURCE_DIR}
    \${CMAKE_CURRENT_SOURCE_DIR}/dsp
)

target_compile_options(
    tkvocalfx_native
    PRIVATE
    -Wall
    -Wextra
    -Wno-unused-parameter
    -ffast-math
)

target_link_libraries(
    tkvocalfx_native
    oboe::oboe
    log
    android
)
`,
  },
  {
    path: 'app/src/main/cpp/AudioEngine_phase1.h',
    phase: 1,
    language: 'cpp',
    includeInFinalZip: false,
    summaryTh: 'เฟส 1: Header สำหรับ Loopback ขั้นต่ำผ่าน Oboe แบบไม่ล็อก mutex ใน callback และวัด Latency / XRuns',
    content: `#pragma once

#include <atomic>
#include <cstdint>
#include <memory>
#include <oboe/Oboe.h>

/**
 * TK Vocal FX — Phase 1 Minimal Full-Duplex USB Loopback Engine
 *
 * Design rules for real-time safety:
 *  - ZERO heap allocations inside onAudioReady()
 *  - ZERO mutex locks inside onAudioReady()
 *  - All cross-thread state uses lock-free std::atomic
 *  - Non-blocking read from mInputStream inside output callback
 */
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

    void setInputGain(float gain) noexcept { mInputGain.store(gain, std::memory_order_relaxed); }
    void setBypass(bool bypass) noexcept { mBypass.store(bypass, std::memory_order_relaxed); }

    bool isRunning() const noexcept { return mRunning.load(std::memory_order_relaxed); }
    int32_t getSampleRate() const noexcept { return mSampleRate.load(std::memory_order_relaxed); }
    int32_t getFramesPerBurst() const noexcept { return mFramesPerBurst.load(std::memory_order_relaxed); }
    int32_t getXRunCount() const noexcept { return mXRunCount.load(std::memory_order_relaxed); }
    double getEstimatedLatencyMs() const noexcept { return mEstimatedLatencyMs.load(std::memory_order_relaxed); }
    float getPeakOutputLinear() const noexcept { return mPeakOutput.load(std::memory_order_relaxed); }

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

    // Pre-allocated scratch buffer (mono mic read) — NEVER allocated in callback
    float mInputBuffer[kMaxFrames]{};

    std::atomic<bool> mRunning{false};
    std::atomic<bool> mBypass{false};
    std::atomic<float> mInputGain{1.0f};
    std::atomic<int32_t> mSampleRate{48000};
    std::atomic<int32_t> mFramesPerBurst{192};
    std::atomic<int32_t> mXRunCount{0};
    std::atomic<double> mEstimatedLatencyMs{0.0};
    std::atomic<float> mPeakOutput{0.0f};

    int32_t mCurrentInputDeviceId = oboe::kUnspecified;
    int32_t mCurrentOutputDeviceId = oboe::kUnspecified;
};
`,
  },
  {
    path: 'app/src/main/cpp/AudioEngine_phase1.cpp',
    phase: 1,
    language: 'cpp',
    includeInFinalZip: false,
    summaryTh: 'เฟส 1: Full-duplex Loopback แบบความหน่วงต่ำ (Exclusive + LowLatency) พร้อมดัก XRun และเช็ก Round-Trip Latency',
    content: `#include "AudioEngine.h"

#include <algorithm>
#include <android/log.h>
#include <cmath>

#define LOG_TAG "TKVocalFX-Phase1"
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

    mCurrentInputDeviceId = inputDeviceId;
    mCurrentOutputDeviceId = outputDeviceId;
    const int32_t targetRate = (sampleRate > 0) ? sampleRate : 48000;
    const int32_t targetBurst = (framesPerBurst > 0) ? framesPerBurst : 192;

    if (openInputStream(inputDeviceId, targetRate, targetBurst) != oboe::Result::OK) {
        LOGE("Failed to open input stream");
        return false;
    }

    const int32_t actualRate = mInputStream->getSampleRate();
    if (openOutputStream(outputDeviceId, actualRate, targetBurst) != oboe::Result::OK) {
        LOGE("Failed to open output stream");
        stop();
        return false;
    }

    // Start input before output so the first callback already has buffered samples
    if (mInputStream->requestStart() != oboe::Result::OK) {
        LOGE("Failed to start input stream");
        stop();
        return false;
    }
    if (mOutputStream->requestStart() != oboe::Result::OK) {
        LOGE("Failed to start output stream");
        stop();
        return false;
    }

    mSampleRate.store(mOutputStream->getSampleRate(), std::memory_order_relaxed);
    mFramesPerBurst.store(mOutputStream->getFramesPerBurst(), std::memory_order_relaxed);
    mRunning.store(true, std::memory_order_relaxed);
    updateLatencyEstimate();

    LOGI("Loopback started: rate=%d Hz, burst=%d, latency=%.2f ms",
         mSampleRate.load(),
         mFramesPerBurst.load(),
         mEstimatedLatencyMs.load());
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
        ->setSampleRateConversionQuality(oboe::SampleRateConversionQuality::Fastest)
        ->setInputPreset(oboe::InputPreset::Unprocessed)
        ->setFramesPerDataCallback(framesPerBurst)
        ->setUsage(oboe::Usage::Media);

    if (deviceId > 0) {
        builder.setDeviceId(deviceId);
    }

    oboe::Result result = builder.openStream(mInputStream);
    if (result == oboe::Result::OK) {
        // Double burst keeps USB iso transfers rock solid against dropouts
        mInputStream->setBufferSizeInFrames(mInputStream->getFramesPerBurst() * 2);
    }
    return result;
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

    if (deviceId > 0) {
        builder.setDeviceId(deviceId);
    }

    oboe::Result result = builder.openStream(mOutputStream);
    if (result == oboe::Result::OK) {
        mOutputStream->setBufferSizeInFrames(mOutputStream->getFramesPerBurst() * 2);
    }
    return result;
}

void AudioEngine::updateLatencyEstimate() {
    if (!mInputStream || !mOutputStream) return;
    const double rate = static_cast<double>(mOutputStream->getSampleRate());
    if (rate <= 0.0) return;

    auto inLat = mInputStream->calculateLatencyMillis();
    auto outLat = mOutputStream->calculateLatencyMillis();
    if (inLat && outLat) {
        mEstimatedLatencyMs.store(inLat.value() + outLat.value(), std::memory_order_relaxed);
    } else {
        const double totalFrames = static_cast<double>(
            mInputStream->getBufferSizeInFrames() + mOutputStream->getBufferSizeInFrames()
        );
        mEstimatedLatencyMs.store((totalFrames / rate) * 1000.0, std::memory_order_relaxed);
    }
}

oboe::DataCallbackResult AudioEngine::onAudioReady(oboe::AudioStream* outputStream,
                                                   void* audioData,
                                                   int32_t numFrames) {
    auto* out = static_cast<float*>(audioData);
    const int32_t framesToProcess = std::min(numFrames, kMaxFrames);

    // Zero output if input stream isn't ready
    if (!mInputStream) {
        std::fill_n(out, numFrames * 2, 0.0f);
        return oboe::DataCallbackResult::Continue;
    }

    // Non-blocking read (timeout = 0 ns) so the audio thread NEVER stalls
    auto readResult = mInputStream->read(mInputBuffer, framesToProcess, 0);
    const int32_t framesRead = readResult ? readResult.value() : 0;

    if (framesRead < framesToProcess) {
        std::fill(mInputBuffer + framesRead, mInputBuffer + framesToProcess, 0.0f);
    }

    const float gain = mInputGain.load(std::memory_order_relaxed);
    float peak = 0.0f;

    for (int32_t i = 0; i < framesToProcess; ++i) {
        const float s = std::clamp(mInputBuffer[i] * gain, -1.0f, 1.0f);
        const float absS = std::fabs(s);
        if (absS > peak) peak = absS;

        // Dual-mono stereo loopback out to mixer
        out[i * 2] = s;
        out[i * 2 + 1] = s;
    }

    if (framesToProcess < numFrames) {
        std::fill(out + framesToProcess * 2, out + numFrames * 2, 0.0f);
    }

    mPeakOutput.store(peak, std::memory_order_relaxed);
    mXRunCount.store(outputStream->getXRunCount().value(), std::memory_order_relaxed);
    return oboe::DataCallbackResult::Continue;
}

void AudioEngine::onErrorAfterClose(oboe::AudioStream* stream, oboe::Result error) {
    if (error == oboe::Result::ErrorDisconnected) {
        LOGE("USB audio stream disconnected — Kotlin AudioDeviceCallback will reopen safely.");
        mRunning.store(false, std::memory_order_relaxed);
    }
}
`,
  },
];
