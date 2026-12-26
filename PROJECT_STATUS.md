# Current handoff state � 26 December 2026

## Source and Git state

Reviewed local release source is based on `e6587508604344cd135051a15ff846f17cf4844e` plus release fixes pending review and commit. `git fetch origin` completed. `origin/main` is `bd4037d81f0fb5f65e994ad4799ee10197a5c0c8`. Local `main` is two commits ahead and no fetched remote changes need integration. The source/release commit and this status refresh remain pending, followed by a normal push. This section supersedes earlier status below where candidate, device availability or checklist state differs.

## Fresh signed artifacts

The APK and Play AAB were built together in one Gradle invocation with `scripts/build-android.ps1 -PlayBundle -IncludeApk -SkipPrebuild`. Gradle succeeded in 9m 41s with 933 tasks. Both use the same source inputs and upload certificate. Package `dev.transmute.app`, version `0.2.0-beta.1` (versionCode 5), minimum API 24 and target API 36.

- AAB `android/app/build/outputs/bundle/release/app-release.aab`, 74,041,919 bytes, SHA-256 `03B52383E1DBA896C39BE26D848CD50844BBE30B2164E1B61C44264A7AB3CF42`.
- APK `android/app/build/outputs/apk/release/app-release.apk`, 57,975,000 bytes, SHA-256 `0FFB1DC19285BD12494AB46CB7C43C65BAF7589B2EC6F191546F86E79AF7A32`. It contains 29 native libraries for each of `arm64-v8a` and `armeabi-v7a`.
- Android `apksigner verify` passed with APK V2. `jarsigner -verify` passed for the AAB. Both show upload certificate SHA-256 `1499d8f46061bcd589aac34bad7987c48bc3109dd923f9b128011ea2d965d662`. The certificate is self-signed and the AAB has no timestamp, expected for local app signing.
- Bundletool 1.18.3 validation and base manifest dump passed against these exact files. The manifest reports the package/version/SDK values above. Native inventory checks showed all 29 ARM64 libraries are 16 KB aligned. ARMv7 has 20 libraries aligned to 4 KB and nine aligned to 16 KB. Production source map comparison was completed before packaging.

## Checks and functional evidence

TypeScript passed, all 455 tests across 37 files passed, and `node scripts/metro-notices.cjs --check` passed for 61 packages and 35 texts. On the A13, disposable-fixture checks covered SRT/VTT extraction and cue readback, embedded caption selection/playback, Save to Phone, Save to Documents, opening and dismissing the Share chooser, active cancellation, process-kill recovery, repeat-launch recovery, and disposable output/history deletion safety. Existing Results, source media and exported copies were preserved. Final-source regression tests cover one-time interrupted warnings and cleanup directory URI handling.

Design approval is separately recorded in `release/USER_APPROVAL.md`. It is product approval only. The final signed artifacts were not installed on-device because the A13 disconnected and `adb devices` now returns no devices. Do not claim a fresh run of these exact signed bytes on the A13.

## Relevant changes pending commit

The intended release-related commit contains `LICENSES/README.md`, `LICENSES/runtime/README.md`, this status, `THIRD_PARTY_NOTICES.md`, `release/NATIVE_SOURCE_BUNDLE.md`, `release/USER_APPROVAL.md`, `scripts/build-android.ps1`, `scripts/ffmpeg-build.md`, `scripts/prepare-native-source-bundle.ps1`, the recovery and layout fixes in `src/application/`, `src/native/`, `src/ui/components/`, and `src/ui/screens/`, plus four runtime license/notice files under `LICENSES/runtime/`. Unrelated working-tree edits in `Readme.md`, `release/ANDROID_BETA.md`, `tasks.md`, `website/index.html` and untracked `design/` are preserved and excluded. Never add keystores, passwords, `.env` files, generated outputs, APK/AAB files or `.local-recovery/`.

## Cloud-compatible next work

After push, cloud can review the release commit and source-bundle script, verify source-only CI and tests, and refine source/documentation. The final source archive is pending because the pinned native archives and munim wrapper source are under ignored `.local-recovery/`. It must be generated from the final pushed commit and checked for its revision, source hashes and contents before any distribution.

## Windows laptop, signing and A13 work

The laptop is required to assemble that source archive from local recovery inputs, run any rebuild or signing task requiring the local secure password prompt, and compare generated artifact hashes with retained local outputs. Revalidate if any packaging/source change affects the app.

A13 work requires reconnection before installing the exact final APK and rechecking captions, Save/Share, active cancellation, interrupted recovery, deletion safety, and the approved design/startup animation. Physical ARM64 runtime conversion, accessibility/TalkBack and Play Console account, testing, listing and policy tasks remain. Do not upload, publish or deploy without a later explicit request.

---
# Transmute redesign · 26 December 2026

## Signed Play candidate · code 5

- Built with `scripts/build-android.ps1 -PlayBundle -SkipPrebuild` from e658750 plus the working-tree fixes to PresetSelector and QueuePanel. Gradle completed 926 tasks. The signed file is `android/app/build/outputs/bundle/release/app-release.aab`. Identical retained copy and checksum in `.local-recovery/transmute-play-5.aab` and `.sha256`. 74,041,916 bytes, SHA-256 `95e78a812fc09773386278c62c29ec5074689f6e75bc8069ea307fd13e68dcad`. Nothing uploaded or published.
- Bundletool validate passed. dev.transmute.app 0.2.0-beta.1 (5), minimum API 24, target 36, backup disabled, no debug flag, extracted native libraries. Same 26 permission names as code 4, including notifications and foreground services, without INTERNET or broad storage access.
- Jarsigner verified the archive with warnings about the self-signed chain, absent timestamp, POSIX metadata and streaming manifest order. An independent Java JarFile read verified all 1,699 non-META-INF payloads against upload certificate SHA-256 `1499d8f46061bcd589aac34bad7987c48bc3109dd923f9b128011ea2d965d662` and found no duplicate names. Native dependency and architecture checks passed. All 58 library hashes matched code 4. All 29 ARM64 libraries meet 16 KB alignment. ARMv7 has 20 at 4 KB and nine at 16 KB.
- The production source map matched ConversionScreen, PresetSelector and QueuePanel on disk. Packaged JS matched generated JS, SHA-256 `dcb5e24e5f5b8dc058c6b2b9bf2777631bb177f811226491181e8dc65d994389`. Local reports include report26.log, manifest26.xml, native26.csv and validate26.txt.
- In-place QA rebuild fbd36a6d… confirmed WEBM fits at 200% (fix26 and fix26bottom). GIF conversion showed active progress and completion, then distinct animated frames (gifqueue26, gifdone26, gifplay26 and gifplay26b). Queue paired the 784 kB source size with the 1.1 MB GIF name. Completed rows now omit source size. Details retains output size. TypeScript and all 450 tests passed again.
- Bundletool generated device-specific APKs from the final AAB with the project QA certificate for an in-place A13 update. Base, ARMv7, English and xxhdpi splits installed. Home opened with saved results. MP4 conversion completed 1/1 with notification, corrected Queue status and Ready 808 kB video playing at 00:01 of 00:05 (splitHome26, splitselected26, splitdone26, splitplay26). This is local split testing. Actual Play delivery and physical ARM64 remain open.
- Before distribution, complete the account, testing, licensing, corresponding-source, public policy and listing work below. Use sanitized code 5 screenshots. Further QA includes TalkBack, deep links, cancellation and recovery, failure handling, Save/Share and broader subtitle cases. Earlier acceptance lists below describe their respective builds.

## A13 follow-up

- Compared Home, Convert, Queue, Results and Settings with design/reference on SM-A135F using the corrected code 5 QA APK (`ef4f84c6…` below). At 0.8 and 2.0 the bottom labels remained readable. Home kept Subtitles together at 2.0. Scrolled Convert, Results and Settings through the version footer. The references show sample thumbnails and populated queues. Actual video and audio rows use type icons, OGG explains its disabled state, and the empty queue offers Choose videos. Subtitle preservation remains automatic.
- A force-stop followed by a launcher start showed the native logo, moving pieces, assembled wordmark and Home. With Android transition_animation_scale at 0.0 the custom sequence was skipped. Animator duration alone did not trigger React Native reduced motion. Both animation settings restored to 1.0 and font scale to 0.8.
- Picked the synthetic five-second TMPlay5QA.mp4 in Downloads. MP4 conversion completed 1/1. Open result showed Ready, 808 kB and moving test bars with playback advancing to 00:01. This short job finished before the Queue capture. No existing result was deleted. Private local evidence under .local-recovery includes 26normal0–4, big26home, big261–4, scroll26*, d5launch26.mp4, motion26.mp4, selected26, active26, ready26 and playing26. Keep device images out of public listing assets.
- WEBM split after WEB at 200%. PresetSelector now gives formats two columns above 1.25 font scale while keeping unavailable formats and GIF full width. TypeScript and 450 tests across 36 files passed.
- Prepared local native source archive `.local-recovery/transmute-play-5-sources.tar.gz` (130,324,364 bytes, SHA-256 `73df6bba180408567f1027f752ca69a37bcdb84269a8a767b4a75a18ddff75ac`) using the pinned archive checks. No publication.

## Historical QA checkpoint · 23 December 2026

**Code 5 is a local QA build. No signed Play bundle for this redesign has been accepted.** Code 4 below predates these screens. Do not use its screenshots or binary as evidence for code 5. No upload, push, release or deployment.

## Implementation and automated checks

- Source ea565ed, based on bd4037d. All five approved PNGs reviewed from design/reference/. Home reads persistent Results and opens individual records. Queue retains the bounded FlatList and controller across tab changes. Results opens the existing player, GIF or text preview, with export and management in details. Settings exposes system notification settings, privacy, notices, support and installed version. Convert retains format restrictions and GIF controls. Compatible text tracks are still preserved automatically. No pretend toggle. GIF files can supply previews. Video and audio cards use type icons where no thumbnail is available.
- Startup had a race. A discarded effect could consume the process-wide intro flag before notification and reduced-motion checks returned. Wait for navigation readiness and consume the flag only on a live launch decision. Preserve animated pieces, timing and destination handling. A Strict Mode regression exercises restart and tab return. This verifies that race, not every possible cause of skipped animation on a phone.
- TypeScript passed. Vitest passed 450 tests in 36 files, including startup, persistent Home results and GIF selection across tabs. Production Metro notices matched (61 packages, 35 license texts). Source and asset diff checked. To render the icons again, make @resvg/resvg-js 2.6.2 available on NODE_PATH and run node scripts/render-brand.cjs. No new runtime dependency.
- Expo Android regeneration produced code 5, with unchanged generated signing configuration. Inspected launcher activity and adaptive background, foreground and monochrome resources with aapt. Launcher visibility on the Samsung home screen remains a separate check.

## A13 evidence

Samsung SM-A135F, armeabi-v7a, 1080 × 2408, density 420. Existing dev.transmute.app code 1 matched the project QA certificate SHA-256 `fac61745dc0903786fb9ede62a962b399f7348f0bb6f899b8332667591033b9c`. Both updates used adb install -r. No uninstall or storage reset. Use only for QA. These APKs use release JS with minification of Android bytecode and resource shrinking disabled, and the local debug signing identity. They cannot be uploaded to Play.

1. First code 5 APK SHA-256 `403d5ba8c538ed826348deddb133289db6e9e63fa1035af694cf8270488e107c`. Installation passed. Opened all five tabs on the A13 and compared captures with the references. Existing private Results remained visible. Observed an empty queue, format availability, notifications status and version footer. Warm start succeeded. At 200% Home wrapped Subtitles poorly. Navigation was interrupted during the scale change. Restored the original 0.8 scale.
2. Corrected code 5 APK SHA-256 `ef4f84c67d95ed41395772ccd74c6ceef07979005f0add0672a3776eef9068ae`, android/app/build/outputs/apk/release/app-release.apk. Package dev.transmute.app, version 0.2.0-beta.1, target 36. Matching signature verified and in-place installation passed. Changes address font sizes, Settings chevrons, responsive shortcut widths and compact Results actions.

## Acceptance still required

The A13 was in concurrent use and focus left Transmute. Stop automated touches outside the app. Repeat the corrected screenshots and 200% flow with a dedicated idle window. Check launcher appearance, cold versus warm and deep-link launches, animation and reduced motion, safe areas, scrolling, touch targets, disposable conversion, queue state and cancellation, playback, Save, Share, subtitle and GIF tools, settings, error and missing-file handling. Never use personal Results for destructive tests. Physical ARM64 remains pending.

After device acceptance run scripts/build-android.ps1 -PlayBundle -SkipPrebuild with local secure entry and existing upload key. Validate signature, package, code, permissions, ARMv7 and ARM64 libraries, 16 KB alignment and hashes. Refresh matching store and source distribution materials. Keep publication pending. Original code 4 bundle backed up outside Git.

---

## Historical Play readiness ? 23 December 2026

**Code 4 checkpoint.** New personal account registration and payment remain incomplete. No Play upload, website deployment or GitHub beta publication. The [Console checklist and proposed Data safety answers](release/PLAY_CONSOLE.md), [listing](release/PLAY_LISTING.md), [policy](PRIVACY.md) and [notices](THIRD_PARTY_NOTICES.md) supersede earlier release plans.

## Verified build

- Source 79e23d4, including 00d566a and 169d92c. Built with scripts/build-android.ps1 -PlayBundle -SkipPrebuild against the existing generated Android project with versionCode aligned to app.json. Gradle passed in 22m 27s. This was incremental, with release lint analysis skipped. Recheck a fresh prebuild before replacing this candidate.
- android/app/build/outputs/bundle/release/app-release.aab SHA-256 `31accd0570abcb56c33a0d1d2dca89372b45298a780f98159271f801c0c06b5d`. Jarsigner and bundletool validation passed. Upload certificate SHA-256 `1499d8f46061bcd589aac34bad7987c48bc3109dd923f9b128011ea2d965d662`. dev.transmute.app 0.2.0-beta.1 (4), target API 36.
- All 58 native library hashes, alignments and dependencies match code 3. All 29 ARM64 ELF files align to 16 KB. ARMv7 has 20 at 4 KB and nine at 16 KB. The 32-bit results do not represent 64-bit page-size failures.
- Manifest has backup disabled, no Internet or broad media permission. Conversion service is private, mask 0x2001. Uses mediaProcessing on API 35+, dataSync on 29?34. Also declares foreground service, notifications, vibration, boot, network state, wake lock, receiver protection, install referrer and launcher badges. Check Play declarations for both service types. Test timeout, cancellation and background completion on both OS paths.
- TypeScript and Vitest passed (447 tests, 36 files). Production notice comparison passed (61 Metro packages, 35 distinct texts including Android supplements). See release/ANDROID_RUNTIME.tsv for Gradle metadata. This does not certify every upstream notice or SDK term.

## Remaining distribution gates

1. Before distributing binaries, review exact upstream notices and redistribution terms including Android SDK components and any required NOTICE attribution. Confirm FFmpeg LGPLv3, LAME and FriBidi obligations, static relinking, wrapper Apache terms, font and codec notices, and AVC/OpenH264 patent and territory rights. Do not assume Cisco covers a separately packaged binary. No modified-source rebuild has been proven. Verify the documented replacement path and resolve the upstream build-info version discrepancy against the pinned package. Retain modification and debugging rights.
2. Publish the corresponding app commit and offer the free matching source download with clear directions alongside binary distribution. Ignored .local-recovery/transmute-play-4-sources.tar.gz (130324366 bytes) SHA-256 `2055d236664915da8fd1fbb00bfcf7cb542781057fa45795f961059ca8f24f90` and sidecar prepared locally. Fresh extraction matched all 14 source archives and wrapper ZIP against release/NATIVE_SOURCES.sha256. Keep available while distributing. Verify public downloads before release. No release asset uploaded.
3. Confirm support and retention practices, public policy accessibility, Data safety for all SDKs and active versions, pricing, age groups, countries, service videos and dashboard declarations. Complete registration, internal test, closed test and production access per owner checklist.
4. Repeat conversion and playback on the actual Play delivery. A13 acceptance below is for code 3 only. **Physical ARM64 pending a tester.** Record model, ABI, page size, Play version, streams, decoded frames, audio sync, captions, GIF animation, background behavior, save/share and recovery. A translated emulator is insufficient.

## Emulator investigation

Code 3 exit history includes an input focus timeout (5001 ms) after update. A cold relaunch reached the UI in 9393 ms. Skipped frames and system UI stalls accompanied this. No repeatable app-specific ANR cause or definitive main-thread trace. Separately, opening the system picker under memory pressure repeatedly resulted in LOW_MEMORY exits while backgrounded (importance 400, about 392 MB RSS on a 2 GB emulator). Returning can lose the pending selection. Retry works. Expo DocumentPicker holds pendingPromise in memory and the JS caller awaits the copy before recording a job. Process death loses that request. Persisted Results are separate. Next regression test should kill only the background app on a disposable emulator while the picker is open, then confirm a retry prompt or restored selection and intact prior Results.

## Code 4 emulator smoke test

Bundletool universal APK (local debug signer) SHA-256 `ed79803b57000b8bfd25aaf4539ef32f02cdf7852a69827818fbf6f6e8b1d5c7`. Disposable read-only Pixel_5, API 37 x86_64, 16384-byte pages using ARM translation. Install passed. Boot took 381435 ms. First launch timed out at 22068 ms and Android recorded LOW_MEMORY at foreground importance 100, RSS 330 MB. System UI was unresponsive and phone and Google services also timed out. A retry reached Home. This confirms memory pressure and a startup risk. It does not isolate a Transmute crash or prove reliable startup. No code 4 conversion or playback acceptance inferred.

The retry reached Convert. Home and Convert store captures are in release/store. A subsequent picker attempt was interrupted by another System UI timeout, with the Transmute process still present. Controlled picker process-death testing remains open. The emulator was stopped. The public GitHub policy opened signed out (HTTP 200 with policy heading). Source through 79e23d4 was confirmed on origin/main.

---

## Historical evidence through code 3


**Conversion integrity update, 23 December 2026.** The missing-video reproduction passes on the A13 and 16 KB emulator. Publication remains pending. No Play Console upload, GitHub release, push or deployment was performed. The earlier builds below are historical.

## Code 3 signed build

Built from 00d566a plus the conversion fixes in this commit via scripts/build-android.ps1 -PlayBundle -SkipPrebuild. No native configuration change. The final Gradle run succeeded in 5m 38s. TypeScript passed. Vitest passed 446 tests in 36 files, including false success, missing frames, cover art, lost audio, GIF, malformed subtitles, repeated native inspections and scratch cleanup.

- `android/app/build/outputs/bundle/release/app-release.aab`, also retained as ignored `.local-recovery/integrity2-signed.aab`. SHA-256 `43f157b024b8c9cbd2000293c33e99c806c51793139075d53e7cb1b584753119`. Jarsigner and bundletool validate passed. Upload certificate `1499d8f46061bcd589aac34bad7987c48bc3109dd923f9b128011ea2d965d662`.
- dev.transmute.app 0.2.0-beta.1 (3), min 24, target 36. Manifest and all 58 library inspection rows including hashes match the previous signed candidate. All 29 ARM64 libraries still have 16 KB alignment. The universal APK passed zipalign -c -P 16 4 and apksigner verification. Local device packages use the QA signer, not Play App Signing.

## Missing MP4 video — reproduction and fix

The 137,570-byte fixture Transmute-QA-source-176x144.mp4 (SHA-256 `0bfb846aa5726b64404a94aec6e13cd79ce5b1246024e30f66a7c9dc76417dad`) has 42 Constrained Baseline H.264 yuv420p frames at 15 fps, AAC and mov_text. Reinstalled the archived universal APK f37bd1e0… on a disposable API 37 Pixel 5 emulator. Picked the fixture as QAold.mp4, converted to MP4, opened Results and pulled the auto-export. Ready was reproduced with exactly the old 43,337-byte SHA-256 `13971f50c726c96fa2d0812a773c6e04190934e5310df17f38ea99c07fe3328e`. FFprobe found AAC and mov_text only. Explicit video decode failed with no matching stream. The old app required engine success, which HybridMunimFfmpeg.kt defines as returnCode == 0. This establishes exit zero by control flow. No raw historic FFmpeg session transcript was available.

Reconstructed the original arguments from the builder and fixture. The explicit mappings were correct.

```
-y -hide_banner -i INPUT -map 0:v:0 -map 0:a:0? -map 0:s:0 -c:v h264_mediacodec -b:v 2M -pix_fmt nv12 -c:a aac -b:a 128k -c:s:0 mov_text -metadata:s:s:0 language=und -disposition:s:0 default -movflags +faststart OUTPUT.mp4
```

The emulator configured c2.android.avc.encoder and logged discarded buffers. No usable video reached the MP4. The old pipeline treated a file and successful exit as sufficient. For compatible H.264 yuv420p inputs headed to the Android H.264 encoder, use -c:v copy without bitrate or pixel conversion. This preserves source quality and bitrate. Audio and subtitle handling stay active. Other inputs still transcode. The exact cause inside the emulator codec or FFmpeg drain path remains unproven.

Before success, probe the job-local output and decode one actual video frame to a 2×2 YUV sample and one audio frame to PCM when present. Require a non-cover video frame with dimensions and source audio when expected, decoded audio alone for extraction, silent GIF frames for GIF, and valid timed text with nonblank content for SRT/VTT. Reject failed or empty samples and remove only the current job's scratch output. Durable copy also checks byte length. This is a bounded sample, not a full-file corruption scan. Old Results remain untouched, including the deliberately retained failed reproduction.

An initial test build b1755d0f… passed MP4 but the next picker triggered SIGSEGV in libmunimffmpeg.so on the A13. The upstream reset hook does not clear custom FFprobe interval state. The final build avoids that API and uses ordinary metadata probes plus one-frame FFmpeg outputs. The same A13 process (28318) then completed WebM, MP3, GIF, SRT, VTT and a two-job MP4 queue without the repeat crash.

## Device acceptance

| Target and exact QA artifact | Result |
|---|---|
| Samsung SM-A135F, Android 14/API 34, armeabi-v7a, 4 KB. Bundletool split archive SHA-256 `90e94c5daedd4ab1c9971067dd41cd2bff99446b3a9325de0304056303974147`. Isolated dev.transmute.app.integrity23 with package, authorities and private permission renamed to protect the original and QA installations. | TI2343F1.mp4, 145,232 bytes, SHA-256 `41b42af81cd3ca445fc08a41c91a527992f4f5bf2354da5e4afcee24dd9d74da`. 42 H.264 frames, 120 decoded AAC frames, one subtitle cue. Playback frames 13 → 41 after relaunch. |
| API 37 x86_64 emulator, ARM64 translation, 16,384-byte pages, primary ABI arm64-v8a. Universal APK SHA-256 `fb679d1cb29b2eedc2134e4b440fd7082f492004d8c62768c5bc26d63da002fd`. Updated over the failing APK. | QAnew.mp4, 145,085 bytes, SHA-256 `ab0b5c02f8088d341cf2e53b077616c8041572cd578cbf6fa6473d23dfc086a9`. Same frame and cue counts. Playback frames 26 → 41. Earlier Result retained. |

Both MP4s fully decoded with exit 0 and decoded-video SHA-256 `e43b7c042b341b56985d6ec7ea4b7adcf3443c9d0d13c8036614e1bcd0ff4884`, identical to the source. Additional physical A13 checks passed.

- VP9 WebM → MP4 using OMX.Exynos.AVC.Encoder produced 42 H.264 frames, 131 AAC frames and a mov_text cue. Playback advanced from frame 12 to 41. Export SHA-256 `bfce815e9776a6e7fe149a8edda125d26cf980c776207177c72fc8b722ad8284`.
- MP3 had 108 decoded audio frames. GIF had 34 frames at 480×393 and no audio. SRT and VTT extracted successfully. VTT preview showed the expected 0–2.800 s cue. No independent SRT export comparison.
- WebM export SHA-256 `85b11ced710ce3ad9b4cc649930f0577863ea059be3b9ef2d93fb66c55ca4da4` had 42 VP9 frames, 140 Opus frames and one WebVTT cue. Playback advanced from frame 12 to 41 and Android initialized c2.android.opus.decoder. FFmpeg 8.0 printed an Opus header warning at the end of the packet listing, also reproduced with a fresh desktop sine-wave WebM control. Decoding with libopus normally and with -fflags +noparse+nofillin both exited 0 with identical PCM SHA-256 `5e16d95bb0ea5306b0fd10ac470ca2ccf155eb052f4880313bf8838333163900`. Bypassing the parser eliminated the warning. No audio corruption demonstrated, so no WebM encoding change. Listening quality was not independently assessed.

Ignored evidence includes integrity2-*.aab, integrity2-*.apks, integrity2-libs.csv, integrity2-tests.log, integrity2-a13.*, integrity2-emu.mp4, integrity2-transcode-a13.mp4, ti23-screen11–16.png, final-frame21–22.png, ti23-oldready2.xml and ti23-afterready.xml. The isolated phone app and disposable QA files were retained.

**Remaining gates.** Physical ARM64 is pending. The emulator recorded one app-not-responding exit after update and low-memory process deaths while picking files. Relaunch and retry succeeded. Investigate picker recovery and startup on native hardware. Confirm non-H.264 inputs on 16 KB ARM64, then complete the outstanding release and Console checks below. No public version code reservation was verified.

## Historical production build readiness · 23 December 2026

### Final artifact and acceptance

- **Signed AAB built and validated.** `android/app/build/outputs/bundle/release/app-release.aab`, 74,039,605 bytes, SHA-256 `10c7499c6b7c02cca7bc4d83f7e9ae28dea532a0e640adcce3c2100619b53fe0`. Local backup under .local-recovery/transmute-code3-10c7499c.aab. Built from 6b6612b plus this implementation, synced Expo prebuild and scripts/build-android.ps1 -PlayBundle -SkipPrebuild. Final Gradle invocation passed, 926 tasks, 57 executed. No signing secrets committed.
- **Identity verified.** dev.transmute.app, 0.2.0-beta.1 (3), min 24, target 36, compile 37. Jarsigner verified the signature, with expected self-signed chain and absent timestamp warnings. Keytool upload certificate SHA-256 `1499d8f46061bcd589aac34bad7987c48bc3109dd923f9b128011ea2d965d662`. Bundletool validate passed. Final manifest has 25 permission declarations, backup off, extractNativeLibs true, no debug flag. Exported entries are MainActivity and the DUMP-protected AndroidX ProfileInstallReceiver.
- **Native checks passed.** All 58 files inspected with NDK llvm-readelf. Both ABI sets contain the same 29 names, correct ELF machines and resolved direct dependencies against bundled libraries or NDK API 24 stubs. No x86 payload. All 29 arm64-v8a libraries have minimum LOAD alignment 16,384. On armeabi-v7a, nine have 16,384 and twenty have 4,096. The latter are 32-bit builds, outside [Android's 64-bit alignment gate](https://developer.android.com/guide/practices/page-sizes). See ignored final-libs.csv for every hash, dependency and alignment. Bundle config retains PAGE_ALIGNMENT_16K with uncompressed native delivery disabled. Universal and all four device splits passed zipalign -c -P 16 4.
- **Exact test delivery.** Bundletool universal APK hash matched the diagnostic APK below. Verified QA signer SHA-256 `6553d205b4ec66ccfbe92480a5ad52fe743b91563d56a9d54ad96d8109d15c9e`. Installed the final AAB's local debug-key-signed split archive SHA-256 `477465eaa95069dc2dec3f19170082a91d52372839ef78b268c53047cbb3f780` (master, ARM64, en, xxhdpi) on read-only emulator-5582, API 37, x86_64 with ARM64 translation, getconf PAGE_SIZE 16384, installed primaryCpuAbi arm64-v8a. No Play signing or native ARM performance claim. Initial launch timed out during System UI stalls but reached Home. Android recorded LOW_MEMORY kills during document picking, losing selection. Retrying succeeded. Emulator closed without saving changes.
- **Release blocker 1 — missing MP4 video.** Input Transmute-QA-source-176x144.mp4 (SHA-256 `0bfb846aa5726b64404a94aec6e13cd79ce5b1246024e30f66a7c9dc76417dad`) has 42 H.264 frames, AAC and mov_text. Select it, convert to MP4, open Ready Result, play and inspect saved copy. The emulator's c2.android.avc.encoder was configured, but the 43,337-byte output showed black playback. ffprobe found only AAC and mov_text. The app accepted a file without the requested video stream. Root cause of missing frames remains open. Reproduce on physical ARM, inspect encoder drain and muxing, and require post-conversion stream validation before Ready. Add a regression test for audio-only output from a video request.
- **WebM video passed, audio requires review.** Same input to WebM yielded 238,642 bytes. Screenshots final-frame7.png and final-frame8.png show the moving pattern at 1.533 and 2.733 seconds. ffprobe counted 42 VP9 frames at 176×144, 140 Opus frames and WebVTT. Both ffprobe and ffmpeg emitted an Opus packet header error despite audio decode exit 0. Investigate packet integrity and listen on hardware before acceptance. Ignored evidence includes final-output.mp4, final-output.webm, final-player.log, final-exits.txt, play-finalready.xml and play-webmready.xml.
- **Next gate.** Resolve media integrity failures first, repeat on physical ARM64 with 16 KB pages and ARMv7 A13, and verify low-memory picker recovery. Rebuild, re-sign and rerun artifact checks after changes. Complete licensing, privacy and Console items in the historical checklist. Keep the original GitHub beta separate.

### Rebuild and inspect locally

1. Use C:\t, the locked npm dependencies, Temurin 17, Android SDK 37, NDK 27.1.12297006 and the pinned Munim FFmpeg binaries. The generated project uses Gradle 9.4.1. Keep private key material outside the checkout. Run `powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\build-android.ps1 -PlayBundle`. The helper backs up generated Android sources and outputs, runs Expo prebuild, checks versions and prompts locally for signing. Use -SkipPrebuild only after syncing native configuration. Existing APK modes retain their defaults. The signing plugin rejects missing credentials and disallows debug fallback.
2. Inspect `android/app/build/outputs/bundle/release/app-release.aab` with JDK jarsigner -verify, keytool -printcert -jarfile, Get-FileHash and bundletool 1.18.3 validate, dump manifest and dump config. Run `.\scripts\check-play-native.ps1 | Export-Csv .local-recovery\native-report.csv -NoTypeInformation`. Check device APKs using zipalign -c -P 16 -v 4 and apksigner verify --print-certs. Keep reports, fixtures, logs, keys and binaries ignored. This is a repeatable build procedure. Byte-identical clean builds have not been demonstrated.
3. Confirm code 3 is unused in Play Console before upload. The display version stays 0.2.0-beta.1. Preserve the upload certificate and decide Play signing continuity separately. The three original edits listed below remain outside the implementation commit.

### Release review

- ConversionScreen uses notification channels, permission checks, local scheduling and tap routing. TransmuteProgressService uses dataSync, cancellation and transmute:// navigation. No app caller requests overlay access or push tokens. The release overlay removes INTERNET, SYSTEM_ALERT_WINDOW, C2DM receive, the Firebase push receiver and both messaging services. It leaves debug Metro access intact. Backup is disabled and Android 12+ extraction rules exclude cloud and device transfer for files, databases, preferences and app external storage. This does not delete user exports.
- Retained Expo local notification handling, vibration, boot handling, OEM badge permissions, wake lock, network state and install-referrer declarations from dependencies. Firebase infrastructure remains linked. Network state permission does not permit internet access. No broad media/storage read grant. The media library still requests legacy storage behavior in the manifest. Save uses Asset.create or a user-picked directory. Review legacy Android Save on hardware. Expo's developer menu and launcher use disabled release source sets. The generated exp+transmute scheme still routes to MainActivity alongside transmute, with no dev launcher activity. Review before broad distribution.
- npm run typecheck and npm test -- --maxWorkers=2 passed (34 files, 433 tests). Native compile and manifest merge passed. Nonfatal Gradle deprecations, Expo FileSystem provider merge warning and memory pressure observed. No physical A13 on host or sandbox ADB. No native ARM64 phone or ARMv7 runtime test. Keep both physical checks open, including background and notification behavior, interruption, Save/Share, backup/restore and deletion isolation.

### Packaging investigation

The original code 3 signed AAB SHA-256 `fc3931b989518ecfda318b47c01328f7fb158eaf532fb78d6c1bdb149d2904d7` passed static validation and requested PAGE_ALIGNMENT_16K. Both the QA universal APK (`c93bbcf963d2ef7794faca1b11c8e9a71101dabee67ff0d2bbce230a0fa95889`) and device split archive (`15d3667a04ac6b8c91bac05364c06f2e5108bec2429e506c6cb933c0f2b01c1a`) crashed before launch on a disposable Pixel 5 API 37 x86_64 emulator with 16,384-byte pages and libndk_translation. Android chose arm64-v8a but SoLoader looked inside lib/x86_64 for libreactnative.so. A diagnostic APK with install-time extraction (`f37bd1e05875548e6df04d0c665048d919248a23be7cb0118f82c557004d363b`) launched and converted a disposable 176×144 H.264/AAC clip to a Ready 43.3 kB MP4. This isolated a translated-loader problem. The Play script sets expo.useLegacyPackaging=true to trade extra installed storage for a usable native library directory. An intermediate local wrapper omitted the flag and produced the identical original hash. Do not distribute that build.

## Historical audit · 22 December 2026

**Decision — hold Play upload.** A signed sideload beta exists locally. There is no production Android App Bundle (AAB) in this checkout, no ARM64 delivery proof and no acceptance run tied to the signed candidate. The independent GitHub download is unfinished. It is not a prerequisite for Play if equivalent source distribution is provided.

## Baseline and distribution

- C:\t, main, https://github.com/shazzark/transmute.git, HEAD 6b6612b51f251e15661086aa5faf4b5ef95d755e. HEAD...origin/main 0 ahead, 0 behind. Live git ls-remote confirmed the same main tip after sandbox connectivity failed. Three pre-existing unstaged edits in LICENSES/GPL-3.0.txt, release/ANDROID_BETA.md and website/index.html. No staged changes. Preserve them and all ignored recovery, signing, Results and export data.
- Android Build Tools 36.0.0 aapt dump badging and apksigner verify --print-certs confirmed dev.transmute.app 0.2.0-beta.1 (2), minimum 24, target 36, compile 37, armeabi-v7a only. Verification used cached Gradle JDK 17 after the Android Studio Java runtime failed to load jvm.cfg.
- android/app/build/outputs/apk/release/app-release.apk and .local-recovery/transmute-v0.2.0-beta.1-armv7.apk match, 60,400,513 bytes. APK SHA-256 `e9358ee6dd99323fba5aad0c3aff22cc84a3acc657862c6a77e85f7eb9c772cc`. Signer SHA-256 `1499d8f46061bcd589aac34bad7987c48bc3109dd923f9b128011ea2d965d662`. The Nov 24 release-build-result.txt success supersedes the Nov 19 failed-build note. HEAD predates this build and is the likely baseline. The result has no Git tree or generated-project digest, so exact source attribution remains unproven. Older recovery APKs are historical copies.
- Authenticated gh release list/view confirmed **draft**, prerelease flag true, v0.2.0-beta.1 targeting main. Only uploaded assets are the APK and native-sources.tar.gz **.sha256 files**. GitHub digests match local sidecar bytes respectively (`91086da356c7937b1fcf4fc6f1a263e8e9beacdf412a86e18d959283533adf8d`, `7875b618690eb9d1c5e7708a3335358e04ef20808a06bd39cd90575525290586`). Both local payloads match their sidecars, including native sources SHA-256 `b2cd0c2dc315548cfde807e780b895329249bcaecb15e8aa084141e99a3b2543`. No remote payload to verify. Earlier upload/DNS interruptions do not establish current absence by themselves. The authenticated inventory does.
- [Live site](https://transmute-seven.vercel.app) returned 200, “coming soon” and a source link, no APK. The [local edit's intended download](https://github.com/shazzark/transmute/releases/download/v0.2.0-beta.1/transmute-v0.2.0-beta.1-armv7.apk) returned public HTTP 404. If retaining sideload distribution, finish both payload uploads, validate downloaded bytes and signatures, publish only with approval, then deploy and retest links.

## Product and phase evidence

Read Readme.md, tasks.md, implementation-plan.md, architecture.md, release/ANDROID_BETA.md, release/NATIVE_SOURCE_BUNDLE.md and THIRD_PARTY_NOTICES.md against the implementation. Follow src/ui/screens/ConversionScreen.tsx into src/application, src/domain and src/native. The older session-only description does not cover today's persistent Results.

| Phase | Present in source | Verification boundary |
|---|---|---|
| 1 Core | Document picker accepts video/audio. Probe and encoder checks gate presets. convertJob/runConversion stage input, invoke native FFmpeg and report progress. | Older A13 MP4 success. A13 hardware rejected 160×144 MP4 encoding, 176×144 worked. Do not generalize this threshold to other devices. |
| 2 Files | Space checks, chunked copies, cleanup, Save through media library or Android folder picker, text MIME handling and system Share via shareAsync. | Earlier GIF save/share evidence. Retest picker refusal, collisions, low storage, failures and active cancellation at copy and encode stages. Opening Share alone cannot prove recipient success. |
| 3 Background | Kotlin TransmuteProgressService uses dataSync, progress notification, cancellation and timeout events. recoverInterrupted clears marked partial work. | Test permission denial, lock/background, notification actions, timeout, process death and cold start. Recovery marks interrupted jobs, without resuming encoding. |
| 4 Queue and Results | runQueue executes FIFO, with individual/all cancellation and notification routing. resultStorage uses SQLite. resultHistory copies outputs to app documents before completion, reconciles interrupted/missing files on launch. Confirmed actions delete output while keeping row, remove row plus owned file, or clear owned history/files. | Session queue differs from durable Results. Verify mixed success/failure, next job, tap routing, restart and deletion isolation from originals and exported copies. |
| 5 Formats | MP4/MKV/MOV/WebM, MP3, AAC in M4A, WAV, FLAC and Opus depend on available streams/encoders. Silent Video to GIF uses trim, width and frame rate with aspect preserved. | Historical GIF animation and offline reopen. OGG/Vorbis gated off because libvorbis is absent. Verify actual streams, dimensions, duration and audio on delivered ABIs. |
| 6 Captions | ffmpegCommand maps supported embedded text or sidecars. ASS styling limited to MKV. ResultPlayer offers tracks exposed by playback. extractSubtitles writes SRT/VTT Results and SubtitleResultPreview displays timed cues. | A13 SRT → MP4 cue and Off worked, MKV selection observed. MOV/WebM player exposed no tracks even when a stream can exist. Extraction is separate. Retest VTT, ASS, unsupported bitmap tracks and sync. No speech recognition or caption generation from audio. |
| 7 Release | Offline notices, signing plugin, release Internet removal, local APK. | Partial. Play artifact, accessibility, second device and distribution outstanding. |

### Checks and evidence limits

- git diff --check flagged CRLF in the existing release/ANDROID_BETA.md edit. The CR-at-EOL-aware check passed. No trailing whitespace found in this report.

- npm run typecheck exited 0. npm test exited 0, 34 files and 433 tests passed. These exercise logic and UI with test substitutes, not Android codecs, storage providers or native service lifecycles.
- adb devices returned an empty list both inside and outside the sandbox. No installation, reset, deletion or fresh device test. Use disposable fixtures and an isolated device/profile for release tests. Never uninstall the existing A13 app to resolve a signer mismatch.
- Nov 7–12 tasks and plan entries describe earlier A13 Android 14 debug/test builds (Nov 9 identifies 0.1.0). Caption, GIF, extraction, format and Save/Share observations span builds. No reliable per-run commit/APK hash binding found. Do not assign them to HEAD.
- Nov 19 notes identify separate dev.transmute.app.qa native base addf458 with modified Metro JavaScript. Local qa-final/results-current.xml shows source-176.mp4 Ready and playback/share controls. Notes record advancing playback, decoder completion and notices navigation. Local final-qa-debug APK SHA-256 `7f836a120c7e23f7fbcd4276efa961974a6995edecee44eac94bd627ff3ddeb7` identifies a file, not proof of the installed bytes. No corresponding Nov 24 signed APK run established.
- No fresh native build, Play upload, pre-launch report or runtime privacy test. No new app crash reproduced. Missing acceptance evidence is distinct from the historical codec/player limitations above.

## Ordered engineering checklist

1. [ ] Produce a signed production AAB with arm64-v8a and retain armeabi-v7a for A13 coverage. The APK's 29 native libraries are 32-bit only despite broader generated Gradle defaults. For each delivered ABI inventory all .so files and required dependencies, including Munim FFmpeg/Nitro, Hermes/React Native, Expo/SQLite, C++, Worklets/Reanimated, image codecs and generated modules. Compare features and load every native path. Pair x86 with x86_64 if shipping x86.
2. [ ] Verify 16 KB support, mandatory for this native app since Nov 1 2025. The cached munim-ffmpeg 0.9.2 archive contains AArch64 libmunimffmpeg.so with all four ELF LOAD alignments 16384 (Node binary inspection). This does not certify the packaged bridge or any other library. Inspect every delivered 64-bit ELF LOAD alignment (at least 2**14), bundletool dump config for PAGE_ALIGNMENT_16K, zipalign -c -P 16 -v 4 on generated APKs, then run conversions on a 16 KB ARM64 system with getconf PAGE_SIZE = 16384. Replace/rebuild incompatible prebuilts. Prefer AGP 8.5.1+ and NDK r28+.
3. [ ] Keep target ≥36 for new phone submissions since Aug 31 2026. Recheck final merged manifest and release signing. Current APK shows no debuggable flag, INTERNET or broad storage/media reads. It does include SYSTEM_ALERT_WINDOW, boot, network state, wake lock, FCM receive, install referrer and badge permissions. Trace merged SDK origins, remove unused overlay/development/push entries, inspect exported components, URI grants, logs and release dependencies. allowBackup is true. Decide backup/device-transfer exclusions for private media and SQLite before claiming device-only retention. Verify no Metro/dev launcher dependency at runtime.
4. [ ] Validate dataSync foreground use for user-started local processing, timely stop, cancellation and timeout. Evaluate mediaProcessing for long transcoding on API 35+. Prepare declaration rationale, interruption impact and demo video for the actual types. Retest phases 1–6 on ARM64 and A13 with disposable data, including denied notifications, failure cleanup, offline operation, TalkBack and large text. Bind logs to commit, artifact hash, signer, device, OS and ABI.
5. [ ] Reconcile each packaged dependency with its license and build flags. Notices report FFmpeg 9.0.2 LGPLv3 without GPL encoders, plus separately licensed codecs/fonts/TLS and GIFLIB COPYING. Verify per ABI against pinned sources despite stale upstream build-info header. Check Expo/RN and transitive notices too. Retain offline texts, attribution, corresponding source, changes, build scripts and usable relinking/reinstallation instructions or required objects. Test the relink route under signing constraints. Provide durable public access alongside distribution before release. The current ARMv7 archive alone cannot establish compliance for a new AAB.
6. [ ] Publish an accessible public privacy policy and link it in-app and in Play. Cover media, filenames/history, local retention, deletion, backup, user-directed sharing, SDKs and contact. Audit actual SDK collection before declaring no collection/sharing. Prepare accurate listing copy, support email, 512×512 icon, 1024×500 feature graphic and at least two genuine phone screenshots. Avoid speech-caption and universal playback claims.

## Owner and Play Console checklist

1. [ ] Confirm personal account creation date or organization status, verification including any device check, package ownership, highest used version code and existing signing enrollment. Keep dev.transmute.app if available and use a fresh higher code. Never send private keys or passwords.
2. [ ] Enroll new app in Play App Signing or follow existing registration. Compare public upload and app-signing fingerprints separately. Decide whether sideload installs must update in place before selecting the Play signing key. A different Play signer prevents normal updates over this APK. Securely back up keys and authorize local upload signing.
3. [ ] Start with optional internal testing and inspect Play-generated splits, warnings and device coverage. Internal-only distribution is exempt from Data safety. Before closed/public tracks complete Data safety even if nothing is collected, privacy URL, foreground-service declaration, IARC rating, target audience, ads and app access (apparently no ads or login, confirm), listing, category, territories and pricing.
4. [ ] Personal accounts created after Nov 13 2023 require at least 12 testers continuously opted into a closed test for the preceding 14 days when applying for production access. Collect feedback and document fixes, then apply and await approval. Internal testing does not count. Older personal and organization accounts should follow their dashboard without assuming this specific gate. Review pre-launch issues before production rollout.

## Smallest next implementation phase

Build and verify one local Play candidate. Limit edits to reproducible release configuration, native compatibility and manifest cleanup. Accept when a clean documented build produces a signed, bundletool-validated AAB with confirmed package, unused code, target, upload fingerprint and SHA-256, both ARM variants, complete dependency/alignment results and no unintended debug permissions. Require offline launch, conversion and playback on 16 KB ARM64 and ARMv7 with recorded evidence. Keep any unavailable device gate open. No publication or feature expansion in this phase.

### Official references checked

[Play target API](https://support.google.com/googleplay/android-developer/answer/11926878) · [Android 64-bit](https://developer.android.com/google/play/requirements/64-bit) · [16 KB checks](https://developer.android.com/guide/practices/page-sizes) · [Expo build formats](https://docs.expo.dev/build-reference/apk/) · [Android signing](https://developer.android.com/studio/publish/app-signing) · [Foreground services](https://support.google.com/googleplay/android-developer/answer/13392821) · [Data safety](https://support.google.com/googleplay/android-developer/answer/10787469) · [App content](https://support.google.com/googleplay/android-developer/answer/9859455) · [Listing assets](https://support.google.com/googleplay/android-developer/answer/9866151) · [Personal account testing](https://support.google.com/googleplay/android-developer/answer/14151465)
