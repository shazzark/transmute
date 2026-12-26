$ErrorActionPreference = 'Stop'
$root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$recovery = Join-Path $root '.local-recovery'
$sourceDir = Join-Path $recovery 'native-sources'
$tagZip = Join-Path $recovery 'munim-ffmpeg-source-v0.9.2.zip'
$buildInfo = Join-Path $recovery 'munim-build-info.txt'
$nativeArchive = Join-Path $recovery 'munim-ffmpeg-binaries-0.9.2.tar.gz'
$code = (Get-Content (Join-Path $root 'app.json') -Raw | ConvertFrom-Json).expo.android.versionCode
$revision = git -C $root rev-parse --verify HEAD
if ($LASTEXITCODE) { throw 'Cannot identify the application source revision.' }
$folder = "transmute-android-$code-$($revision.Substring(0,12))-sources"
$bundleRoot = Join-Path $recovery $folder
$bundleName = "$folder.tar.gz"
$bundlePath = Join-Path $recovery $bundleName

$expectedNativeArchiveHash = '8628d2382e73768bbd760a6db7dd555c475daef3183790df19bb78da640dcaf4'
$expectedSourceArchives = @(
  'dav1d-1.5.4.tar.xz', 'expat-2.8.5.tar.xz', 'ffmpeg-9.0.2.tar.xz',
  'fontconfig-2.18.3.tar.xz', 'freetype-2.14.3.tar.xz', 'fribidi-1.0.17.tar.xz',
  'harfbuzz-14.5.1.tar.xz', 'lame-3.100.tar.gz', 'libaom-3.15.1.tar.gz',
  'libass-0.17.5.tar.xz', 'libvpx-1.17.0.tar.gz', 'mbedtls-3.6.7.tar.bz2',
  'openh264-2.6.0.tar.gz', 'opus-1.6.1.tar.gz'
)
if (!(Test-Path $sourceDir -PathType Container)) { throw "Missing pinned source archives: $sourceDir" }
foreach ($sourceName in $expectedSourceArchives) {
  if (!(Test-Path (Join-Path $sourceDir $sourceName) -PathType Leaf)) {
    throw "Missing version-pinned source archive: $sourceName"
  }
}
if (!(Test-Path $tagZip -PathType Leaf)) { throw "Missing munim-ffmpeg v0.9.2 source tag: $tagZip" }
if (!(Test-Path $buildInfo -PathType Leaf)) { throw "Missing upstream build-info file: $buildInfo" }
$nativeHash = (Get-FileHash $nativeArchive -Algorithm SHA256 -ErrorAction Stop).Hash.ToLowerInvariant()
if ($nativeHash -ne $expectedNativeArchiveHash) { throw "Upstream native archive hash mismatch: $nativeHash" }
foreach ($path in @($bundleRoot, $bundlePath, "$bundlePath.sha256")) {
  if (Test-Path -LiteralPath $path) { throw "Preserve existing evidence. Archive this output first: $path" }
}
$pins = Get-Content (Join-Path $root 'release/NATIVE_SOURCES.sha256')
if ($pins.Count -ne ($expectedSourceArchives.Count + 1)) { throw 'Unexpected number of source hashes.' }
foreach ($name in @($expectedSourceArchives) + 'munim-ffmpeg-v0.9.2-source.zip') {
  $isTag = $name -eq 'munim-ffmpeg-v0.9.2-source.zip'
  $source = if ($isTag) { $tagZip } else { Join-Path $sourceDir $name }
  $relative = if ($isTag) { $name } else { "native-sources/$name" }
  $digest = (Get-FileHash -LiteralPath $source).Hash.ToLowerInvariant()
  if ($pins -notcontains "$digest  $relative") { throw "Source hash mismatch: $name" }
}
New-Item -ItemType Directory -Path $bundleRoot | Out-Null
$sources = New-Item -ItemType Directory -Path (Join-Path $bundleRoot 'native-sources')
foreach ($name in $expectedSourceArchives) {
  Copy-Item -LiteralPath (Join-Path $sourceDir $name) -Destination $sources.FullName
}
Copy-Item $tagZip (Join-Path $bundleRoot 'munim-ffmpeg-v0.9.2-source.zip')
Copy-Item $buildInfo (Join-Path $bundleRoot 'upstream-build-info.txt')
# Export reviewed Git objects only. Generated Android projects can contain signing keys.
$appArchive = Join-Path $bundleRoot 'application.tar'
& git -C $root archive --format=tar "--output=$appArchive" $revision -- app assets modules plugins scripts src App.tsx index.ts app.json package.json package-lock.json react-native.config.js tsconfig.json vitest.config.mts LICENSE LICENSES THIRD_PARTY_NOTICES.md PRIVACY.md release/ANDROID_RUNTIME.tsv release/NATIVE_SOURCES.sha256 release/NATIVE_SOURCE_BUNDLE.md
if ($LASTEXITCODE) { throw 'Application source export failed.' }
$app = New-Item -ItemType Directory -Path (Join-Path $bundleRoot 'application')
& tar.exe -xf $appArchive -C $app.FullName
if ($LASTEXITCODE) { throw 'Application source extraction failed.' }
Remove-Item -LiteralPath $appArchive
foreach ($file in @('LICENSES','THIRD_PARTY_NOTICES.md','LICENSE','src/content/metroNotices.json','release/ANDROID_RUNTIME.tsv','release/NATIVE_SOURCES.sha256','scripts/ffmpeg-build.md')) {
  Copy-Item -LiteralPath (Join-Path $app.FullName $file) -Destination $bundleRoot -Recurse
}
Copy-Item (Join-Path $app.FullName 'release/NATIVE_SOURCE_BUNDLE.md') (Join-Path $bundleRoot 'README.md')
if (Compare-Object $pins (Get-Content (Join-Path $bundleRoot 'NATIVE_SOURCES.sha256'))) { throw 'Source pins differ from the commit.' }
if ((Get-Content (Join-Path $app.FullName 'app.json') -Raw | ConvertFrom-Json).expo.android.versionCode -ne $code) { throw 'Version differs from the commit.' }
Set-Content (Join-Path $bundleRoot 'REVISION.txt') -Value $revision -Encoding ascii

$manifest = @(
  "Transmute Android code $code, ARM64 and ARMv7. Source SHA256 values below."
  "Verified upstream binary archive SHA256: $nativeHash"
  'Source URLs and pinned versions are documented in LICENSES/README.md and the v0.9.2 build scripts.'
  'NOTE: upstream-build-info.txt labels itself 0.8.0; the v0.9.2 build script and release asset hash provide the version mapping.'
)
Get-ChildItem (Join-Path $bundleRoot 'native-sources') -File | Sort-Object Name | ForEach-Object {
  $hash = (Get-FileHash $_.FullName -Algorithm SHA256).Hash.ToLowerInvariant()
  $manifest += "$hash  native-sources/$($_.Name)"
}
$manifest += "$( (Get-FileHash (Join-Path $bundleRoot 'munim-ffmpeg-v0.9.2-source.zip') -Algorithm SHA256).Hash.ToLowerInvariant() )  munim-ffmpeg-v0.9.2-source.zip"
Set-Content (Join-Path $bundleRoot 'SHA256SUMS.txt') -Value $manifest -Encoding utf8
& tar.exe -czf $bundlePath -C $recovery $folder
if ($LASTEXITCODE -ne 0) { throw "Could not create source bundle (tar exit $LASTEXITCODE)." }
$hash = (Get-FileHash $bundlePath -Algorithm SHA256).Hash.ToLowerInvariant()
Set-Content -LiteralPath "$bundlePath.sha256" -Value "$hash  $bundleName" -Encoding ascii
Write-Output "$hash  $bundleName"
Get-Item $bundlePath | Select-Object Name,Length

