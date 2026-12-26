# Transmute

Transmute is an offline Android media converter. Convert video, extract audio, make animated GIFs and work with existing subtitles on your phone. Local conversion needs no account or internet connection.

## Features

- Convert videos individually or in a batch queue, with progress and cancellation.
- Extract audio or turn a trimmed clip into a silent animated GIF.
- Keep compatible embedded captions, add supported subtitle files, or extract text tracks as SRT or WebVTT.
- Play media, preview GIFs and read extracted subtitles in the app.
- Reopen finished files in persistent **Results**, then **Save** to your phone or a folder, or **Share** with another app.

## Formats and limitations

| Output | Formats |
| --- | --- |
| Video | MP4, MKV, MOV, WebM |
| Audio | MP3, M4A (AAC), WAV, FLAC, Opus |
| Animation | GIF (silent) |
| Extracted text subtitles | SRT, WebVTT |

These outputs have existing device QA evidence; availability still depends on the input tracks, bundled encoders and device. OGG/Vorbis is unavailable. Large files over 1 GB are not verified.

Subtitle tools use existing text captions. **Speech-to-subtitle transcription and subtitle burn-in are not supported.** ASS styling can be preserved only in MKV. Caption playback varies: tested MP4/MKV captions work, while the current Android player does not expose tracks in tested MOV/WebM results.

This is a beta. Testing of the exact signed APK, physical ARM64/16 KB runtime support and accessibility remains incomplete. See the [release notes](https://github.com/shazzark/transmute/releases/tag/v0.2.0-beta.1) for current limitations.

## Screenshots

<p>
  <img src="release/store/home.png" alt="Transmute Home with shortcuts for video, audio and subtitle tools" width="240">
  <img src="release/store/convert.png" alt="Convert screen with file selection and output formats" width="240">
</p>

## Install

Requires Android 7.0 or later on an ARM64 or ARMv7 device.

1. Download the [v0.2.0-beta.1 APK](https://github.com/shazzark/transmute/releases/download/v0.2.0-beta.1/transmute-v0.2.0-beta.1.apk) and its `.sha256` checksum from the [release page](https://github.com/shazzark/transmute/releases/tag/v0.2.0-beta.1).
2. Compare the APK's SHA-256 with the checksum (for example, `Get-FileHash <apk-path> -Algorithm SHA256` in PowerShell).
3. Open the APK, allow installation from that browser or file manager if Android asks, and confirm installation.

If Android rejects an update because an older QA build uses a different signing certificate, do not uninstall or clear storage to force it: that deletes private Results. Save any files you need outside the app first, or use a separate device for testing.

Results survive app restarts, but not uninstalling or clearing app storage. A single media conversion also attempts to save a copy in shared media; batches and extracted subtitles stay in Results until you save or share them. External sharing and cloud file providers follow their own network and privacy rules.

## Development

Built with Expo, React Native, TypeScript and munim-ffmpeg. Use Node.js 22.13+ within the 22.x line (compatible with the lockfile), JDK 17 and the Android SDK. Set `JAVA_HOME` and `ANDROID_HOME`, and connect an Android development device with USB debugging enabled.

```sh
npm ci
npm run prebuild
npm run android
```

The first install/build needs internet access for dependencies and native libraries. Expo Go cannot load the native media engine; a development build is required. For later JavaScript work, use `npm start`. Run `npm run typecheck` and `npm test` for source checks. Use a separate development device to avoid conflicts with an installed release.

## Documentation and licenses

- [Privacy policy](PRIVACY.md)
- [Application license (MIT)](LICENSE), [third-party notices](THIRD_PARTY_NOTICES.md) and [native licenses](LICENSES/README.md)
- [Architecture](architecture.md), [implementation plan](implementation-plan.md) and [project status / test evidence](PROJECT_STATUS.md)
- [Android release guide](release/ANDROID_BETA.md), [build helper](scripts/build-android.ps1) and [native source / relinking guide](release/NATIVE_SOURCE_BUNDLE.md)

Native libraries have their own licenses, including LGPLv3 for FFmpeg. For this APK, use the corresponding-source bundle attached to the release. GitHub's automatic source ZIP/tar downloads refer to the older unchanged tag and do not replace that bundle. Historical release guides contain older-build records; consult the release notes and latest project checkpoint for current status.
