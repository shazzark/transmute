# FFmpeg build configuration (LGPLv3 compliance record)

Transmute ships a stock **FFmpeg 9.0.2** build and does not patch FFmpeg's source. This document
records the configuration that built the libraries inside the app, so anyone can reproduce the
build or produce a modified FFmpeg and relink it. That record is what the LGPLv3 asks for; the
licence texts and the relink statement live in [`../THIRD_PARTY_NOTICES.md`](../THIRD_PARTY_NOTICES.md).

## Who builds it

The libraries come from the [`munim-ffmpeg`](https://github.com/munimtechnologies/munim-ffmpeg)
package (Apache-2.0, version 0.9.2). Its published tarball contains prebuilt `libmunimffmpeg.so`
files for three ABIs; the build scripts that generate them are published in the same repository
under `scripts/ffmpeg/` at immutable tag `v0.9.2` (commit `82c828fcd51bbda0f5752da78a714ee9c7e0cde6`):

| Script | Job |
|---|---|
| `fetch-source.sh` | Downloads `ffmpeg-9.0.2.tar.xz` from `https://ffmpeg.org/releases/` into `~/.munim-ffmpeg-build`. |
| `build-android.sh <abi>` | Fetches and builds every dependency, then configures and builds FFmpeg for one ABI. |
| `build-android-fftools.sh <abi>` | Builds the CLI-style tool entry points (`ffmpeg`, `ffprobe`) as libraries rather than executables. |
| `build-all.sh` | Runs the Android ABIs (`arm64-v8a`, `armeabi-v7a`, `x86_64`), the iOS slices, then packaging. |
| `package.sh` | Copies the results into the package's `android/src/main/jniLibs/<abi>/`. |

`npm run binaries:build` (inside the package) runs `fetch-source.sh` then `build-all.sh`.

**Host requirement:** the scripts are bash and target a POSIX host with the Android NDK. On this
Windows development machine they need WSL or Git Bash; the search paths for the NDK differ from
the ones the script assumes, so `ANDROID_NDK` must be set explicitly.

## Toolchain and flags

- NDK `27.1.12297006` by default, overridable with `ANDROID_NDK` / `ANDROID_NDK_HOME`.
- `ANDROID_API` defaults to `24`; the project compiles against the API 26 floor of the app.
- `CFLAGS="-O2 -fPIC -DANDROID -ffunction-sections -fdata-sections"`, with `-mfpu=neon -mfloat-abi=softfp` added for `armeabi-v7a`.
- `LDFLAGS="-Wl,-z,max-page-size=16384 -Wl,-z,common-page-size=16384"` â€” 16 KB page alignment, required by newer Android kernels.
- `armeabi-v7a` builds libvpx with its `generic-gnu` target because NDK 27's clang rejects `-march=armv7-a` for that triple.

## The exact `configure` invocation

Copied verbatim from `scripts/ffmpeg/build-android.sh` at upstream tag `v0.9.2` (commit `82c828fcd51bbda0f5752da78a714ee9c7e0cde6`):

```bash
"$SOURCE/configure" \
  --prefix="$PREFIX" \
  --target-os=android \
  --arch="$FF_ARCH" \
  --cpu="$FF_CPU" \
  --enable-cross-compile \
  --sysroot="$TOOLCHAIN/sysroot" \
  --cc="$CC" --cxx="$CXX" --ar="$AR" --nm="$NM" --ranlib="$RANLIB" --strip="$STRIP" \
  --extra-cflags="$CFLAGS -I$PREFIX/include" \
  --extra-ldflags="$LDFLAGS -L$PREFIX/lib" \
  --extra-libs="-lc++_shared" \
  --pkg-config-flags=--static \
  --disable-autodetect \
  --enable-static --disable-shared --enable-pic \
  --enable-asm --enable-inline-asm \
  --enable-jni --enable-mediacodec \
  --enable-zlib --enable-libmp3lame --enable-libopus --enable-libvpx \
  --enable-libdav1d --enable-libaom --disable-decoder=libaom_av1 \
  --enable-libopenh264 --enable-mbedtls --enable-version3 \
  --enable-libass --enable-libfreetype --enable-libfribidi --enable-libharfbuzz \
  --enable-libfontconfig \
  --enable-pthreads --enable-swscale --enable-avfilter --enable-network \
  --enable-protocol=file,pipe,http,tcp,https,tls,crypto,data,concat,concatf \
  --disable-programs --disable-doc --disable-debug --disable-vulkan \
  --disable-v4l2-m2m --disable-indev=android_camera \
```

The script pins LAME 3.100, Opus 1.6.1, libvpx 1.17.0, dav1d 1.5.4, libaom 3.15.1,
OpenH264 2.6.0, FreeType 2.14.3, FriBidi 1.0.17, HarfBuzz 14.5.1, Expat 2.8.5,
fontconfig 2.18.3, libass 0.17.5 and mbedTLS 3.6.7. zlib is provided by Android.

## What the flags mean for Transmute

| Flag | Consequence |
|---|---|
| `--enable-version3`, no `--enable-gpl` | The result is **LGPLv3**, not LGPLv2.1, and contains no GPL-only component: no x264, no x265. That is why the app itself can be MIT-licensed. |
| `--enable-mediacodec --enable-jni` | Hardware H.264/HEVC encoding through Android's MediaCodec (`h264_mediacodec`, `hevc_mediacodec`). |
| `--enable-libopenh264` | Software H.264 fallback. There is **no** software HEVC encoder, so HEVC is unsupported on a device whose SoC exposes no hardware encoder. |
| `--enable-network` with `http`, `https`, `tls`, `crypto` protocols | The engine *can* open network URLs. The app's offline promise is therefore enforced by the absent `INTERNET` permission and by an argument policy that accepts local paths only â€” not by the engine lacking the capability. `trd.md` constraint 5 records this. |
| `--disable-programs` | No `ffmpeg`/`ffprobe` executables are shipped; the tool entry points are built as libraries by `build-android-fftools.sh`. |
| `--enable-static --disable-shared` | Everything is linked into `libmunimffmpeg.so` per ABI. This is the static-linking case the LGPL permits only when a relink route exists, so the route below is part of the notice. |

## Rebuilding and relinking a modified FFmpeg

Android route for code 4, reviewed against upstream scripts. A modified build has not been tested.

1. In the extracted distribution run `sha256sum -c NATIVE_SOURCES.sha256`. Unzip munim-ffmpeg-v0.9.2-source.zip and enter its project directory on a Unix build host with the upstream toolchain. Use a fresh absolute FFMPEG_WORKSPACE. Export ANDROID_NDK pointing to NDK 27.1.12297006, ANDROID_API=24 and FFMPEG_VERSION=9.0.2.
2. Copy native-sources/ffmpeg-9.0.2.tar.xz into the workspace and the other archives into its deps directory. Run `bash scripts/ffmpeg/fetch-source.sh`. Modify the extracted sources as desired. Check the wrapper's fftools patches if changing entry points.
3. Run `bash scripts/ffmpeg/build-android.sh arm64-v8a` and repeat for armeabi-v7a. These scripts compile and link the tools and codecs into the wrapper.
4. In a separate checkout of the matching Transmute commit run `npm ci` first. For each ABI copy `$FFMPEG_WORKSPACE/out/android-$abi/lib/libmunimffmpeg.so` over `node_modules/munim-ffmpeg/android/src/main/jniLibs/$abi/libmunimffmpeg.so`. Repeat after any dependency reinstall.
5. Run `npx expo prebuild --platform android --no-install` and build with your own test key (e.g. android/gradlew assembleDebug from android using ./gradlew). Verify the replaced libraries in the APK and run with Metro on a disposable device. Never remove a user's installation to resolve a signature conflict.
