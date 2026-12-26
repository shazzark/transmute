# Android code 5 source distribution

The archive transmute-android-5-<revision>-sources.tar.gz accompanies both the ARM64 and
ARMv7 APK and Play AAB. REVISION.txt identifies the application commit. The application/
directory includes the MIT-licensed source, lockfile, assets, native module and build scripts.
Signing keys and generated Android projects are excluded.

Run `sha256sum -c NATIVE_SOURCES.sha256` from the extracted archive. The 14 source archives
cover FFmpeg and linked codec, font and TLS dependencies. The wrapper ZIP includes the
munim-ffmpeg v0.9.2 Android build scripts at 82c828fcd51bbda0f5752da78a714ee9c7e0cde6.
See THIRD_PARTY_NOTICES.md, LICENSES/README.md and ffmpeg-build.md for attribution,
source URLs, build instructions and the relinking procedure. Use your own signing key and
a disposable device or separate application ID. Uninstalling an app removes private data.

The upstream build-info header says 0.8.0. The archive hash matches the 0.9.2 package's
scripts/binaries.json. Both ARM copies of libmunimffmpeg.so match that archive directly.
The tagged build scripts pin the same dependency versions as upstream-build-info.txt.
This identifies the distributed binaries. Rebuilding a modified engine remains unverified.

## Maintainer checks

Run scripts/prepare-native-source-bundle.ps1 at the release commit with the pinned inputs
listed in that script. It exports committed files only. Verify a fresh extraction and compare
the production source map to the corresponding files. Keep the APK and AAB together with
the matching archive, checksum, notices and revision.

When distribution is authorized, provide the matching source archive free of charge next
to the binary download. For Play, place a clear source link in the listing and on the
release page. Test the links without signing in and maintain the source for each version.
Preserve users' rights to modify the libraries and debug those modifications.
