param(
  [string]$Bundle = "$PSScriptRoot\..\android\app\build\outputs\bundle\release\app-release.aab",
  [string]$Sdk = "$env:LOCALAPPDATA\Android\Sdk",
  [string]$NdkVersion = '27.1.12297006'
)

$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.IO.Compression.FileSystem
$readelf = Join-Path $Sdk "ndk\$NdkVersion\toolchains\llvm\prebuilt\windows-x86_64\bin\llvm-readelf.exe"
$abis = @('arm64-v8a', 'armeabi-v7a')
$archive = [IO.Compression.ZipFile]::OpenRead((Resolve-Path $Bundle).Path)
$scratch = [IO.Path]::GetTempFileName()
try {
  $rows = foreach ($entry in $archive.Entries) {
    if ($entry.FullName -notlike '*.so') { continue }
    if ($entry.FullName -notmatch '^base/lib/([^/]+)/([^/]+)$' -or $Matches[1] -notin $abis) {
      throw "Unexpected native entry: $($entry.FullName)"
    }
    $abi = $Matches[1]
    [IO.Compression.ZipFileExtensions]::ExtractToFile($entry, $scratch, $true)
    $elf = & $readelf -W -h -l -d $scratch
    if ($LASTEXITCODE) { throw "Cannot inspect $($entry.FullName)" }
    $machine = if ($abi -eq 'arm64-v8a') { 'AArch64' } else { 'ARM' }
    if (!($elf -match "^\s*Machine:\s+$machine\s*$")) { throw "Wrong machine: $($entry.FullName)" }
    $alignments = foreach ($line in ($elf -match '^\s*LOAD\s')) {
      $fields = $line.Trim() -split '\s+'
      [Convert]::ToInt64($fields[-1], 16)
    }
    if (!$alignments) { throw "Missing LOAD headers: $($entry.FullName)" }
    $needed = foreach ($line in $elf) {
      if ($line -match '\(NEEDED\).*\[(.+)\]') { $Matches[1] }
    }
    [pscustomobject]@{
      ABI = $abi
      Library = $entry.Name
      MinAlignment = ($alignments | Measure-Object -Minimum).Minimum
      SHA256 = (Get-FileHash $scratch).Hash
      Needed = $needed -join ','
    }
  }
  $rows
  foreach ($abi in $abis) {
    $libs = @($rows | Where-Object ABI -eq $abi)
    if (!$libs -or $libs.Library -notcontains 'libmunimffmpeg.so') { throw "Missing engine for $abi" }
    if (Compare-Object $libs.Library ($rows.Library | Sort-Object -Unique)) { throw "Incomplete library set for $abi" }
    $triple = if ($abi -eq 'arm64-v8a') { 'aarch64-linux-android' } else { 'arm-linux-androideabi' }
    $platform = Join-Path $Sdk "ndk\$NdkVersion\toolchains\llvm\prebuilt\windows-x86_64\sysroot\usr\lib\$triple\24"
    foreach ($lib in $libs) {
      foreach ($dependency in ($lib.Needed -split ',')) {
        if (!$dependency -or $dependency -cin $libs.Library) { continue }
        if (!(Test-Path -LiteralPath (Join-Path $platform $dependency))) {
          throw "$abi $($lib.Library) needs $dependency outside the bundle and API 24 NDK"
        }
      }
    }
    # ARMv7 runs in 32-bit processes on 4 KB systems. Keep its alignment in the report.
    if ($abi -eq 'arm64-v8a' -and ($libs | Where-Object MinAlignment -lt 16384)) {
      throw 'ARM64 LOAD alignment below 16 KB. Inspect MinAlignment in the report.'
    }
  }
} finally {
  $archive.Dispose()
  Remove-Item -LiteralPath $scratch
}
