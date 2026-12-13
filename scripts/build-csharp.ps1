$ErrorActionPreference = 'Stop'
Set-Location (Split-Path $PSScriptRoot -Parent)
. "$PSScriptRoot/csharp-env.ps1"
$dotnetExe = Join-Path $env:DOTNET_ROOT 'dotnet.exe'
if (-not (Test-Path -LiteralPath $dotnetExe -PathType Leaf)) {
  throw 'Pinned portable .NET SDK 10.0.401 not found in .tools/dotnet/dotnet.exe.'
}
if ((& $dotnetExe --version) -ne '10.0.401') { throw 'Use the pinned portable .NET SDK 10.0.401 in .tools/dotnet.' }
& $dotnetExe publish runtime/csharp/ForMethods.CSharp.csproj -c Release --nologo
if ($LASTEXITCODE -ne 0) { throw 'C# runtime build failed.' }
node scripts/package-csharp.cjs
if ($LASTEXITCODE -ne 0) { throw 'C# runtime packaging failed.' }
