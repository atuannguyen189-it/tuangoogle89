$ErrorActionPreference='Stop'
$env:JAVA_HOME=if ($env:JAVA_HOME) {$env:JAVA_HOME} else {"C:\Program Files\Android\Android Studio\jbr"}
$sdk=if ($env:ANDROID_HOME) {$env:ANDROID_HOME} else {"$env:LOCALAPPDATA\Android\Sdk"}
$tools="$sdk\build-tools\36.0.0"
$jar="$sdk\platforms\android-34\android.jar"
$dest=Join-Path $PSScriptRoot '../downloads/TuanGoogle-2.3.apk'
$build=Join-Path $PSScriptRoot ('build/'+[guid]::NewGuid())
$null=New-Item -ItemType Directory -Force "$build/src","$build/bin","$build/dex",(Split-Path $dest)
function Invoke-BuildTool($exe) {
    & $exe @args
    if ($LASTEXITCODE -ne 0) {throw "$exe failed"}
}
Push-Location $PSScriptRoot
try {
    Invoke-BuildTool "$tools\aapt2.exe" compile --dir res -o "$build/res.zip"
    Invoke-BuildTool "$tools\aapt2.exe" link --manifest AndroidManifest.xml -I $jar --java "$build/src" -o "$build/app.apk" "$build/res.zip"
    Invoke-BuildTool "$env:JAVA_HOME\bin\javac.exe" -encoding UTF-8 -source 8 -target 8 -classpath $jar -d "$build/bin" src/Main.java src/Widget.java src/Capture.java "$build/src/vn/tuan/glass/R.java"
    Invoke-BuildTool "$env:JAVA_HOME\bin\jar.exe" cf "$build/classes.jar" -C "$build/bin" .
    Invoke-BuildTool "$tools\d8.bat" --min-api 29 --lib $jar --output "$build/dex" "$build/classes.jar"
    Invoke-BuildTool "$env:JAVA_HOME\bin\jar.exe" uf "$build/app.apk" -C "$build/dex" classes.dex
    $null=New-Item -ItemType Directory "$build/assets"
    Copy-Item -Recurse -LiteralPath "$PSScriptRoot/../docs/vision" -Destination "$build/assets/vision"
    Invoke-BuildTool "$env:JAVA_HOME\bin\jar.exe" uf "$build/app.apk" -C "$build" assets
    Invoke-BuildTool "$tools\zipalign.exe" -f 4 "$build/app.apk" "$build/aligned.apk"
    Invoke-BuildTool "$tools\apksigner.bat" sign --ks "$env:USERPROFILE\.android\debug.keystore" --ks-key-alias androiddebugkey --ks-pass pass:android --key-pass pass:android --v4-signing-enabled false --out $dest "$build/aligned.apk"
    Invoke-BuildTool "$tools\apksigner.bat" verify $dest
    Get-FileHash $dest
} finally { Pop-Location }
