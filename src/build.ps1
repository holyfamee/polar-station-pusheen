param([switch]$StageOnly,[switch]$Release)
$ErrorActionPreference='Stop'
Set-Location $PSScriptRoot
$root=Split-Path -Parent $PSScriptRoot
$folder=Join-Path $root 'Предрелиз'
[void][IO.Directory]::CreateDirectory($folder)
$lib=Join-Path $PSScriptRoot 'lib'
$logic=Get-Content logic.js -Raw -Encoding UTF8
if(!$StageOnly){$logic=$logic -replace '(?s)// TEST-BEGIN.*?// TEST-END',''}
$license=[System.Net.WebUtility]::HtmlEncode((Get-Content 'lib/LICENSE.txt' -Raw -Encoding UTF8))
$html=(Get-Content ui.html -Raw -Encoding UTF8).Replace('<!--scene-->',(Get-Content scene.html -Raw -Encoding UTF8)).Replace('<!--house-->',(Get-Content outpost.html -Raw -Encoding UTF8)).Replace('<!--license-->',$license).Replace('/*weather*/',((Get-Content ions.js -Raw -Encoding UTF8)+(Get-Content weather.js -Raw -Encoding UTF8))).Replace('/*logic*/',((Get-Content zorich.js -Raw -Encoding UTF8)+(Get-Content calculus.js -Raw -Encoding UTF8)+(Get-Content expedition.js -Raw -Encoding UTF8)+$logic))
if(!$StageOnly -and $html.Contains('async function test()')){throw 'Test code in release'}
$html | Set-Content combined.html -Encoding UTF8
$next=Join-Path $folder 'PolarStation.next.exe'
$flags=@('/nologo','/target:winexe','/win32icon:Pusheen.ico','/platform:x64','/codepage:65001','/optimize+',"/out:$next",'/reference:System.Net.Http.dll','/reference:System.Web.Extensions.dll','/resource:combined.html,ui')
if($StageOnly){$flags+='/define:SELFTEST'}
foreach($asset in 'facade.svg','space.mp3','ambient.wav','meow.wav','purr.wav','snow.wav','beep.wav'){$flags+="/resource:$asset,$asset"}
foreach($dll in 'Microsoft.Web.WebView2.Core.dll','Microsoft.Web.WebView2.WinForms.dll','WebView2Loader.dll'){
 if($dll -ne 'WebView2Loader.dll'){$flags+="/reference:$lib\$dll"}
 $flags+="/resource:$lib\$dll,$dll"
}
& "$env:WINDIR\Microsoft.NET\Framework64\v4.0.30319\csc.exe" @flags Station.cs Updater.cs
if($LASTEXITCODE -ne 0){throw 'Compilation failed'}
if($StageOnly){return}
if($Release){
 $dest=Join-Path $root 'Релиз'
 [void][IO.Directory]::CreateDirectory($dest)
 $target=Join-Path $dest 'Полярная станция Пушина.exe'
}else{$target=Join-Path $folder 'PolarStation.exe'}
if(Test-Path -LiteralPath $target){[IO.File]::Replace($next,$target,(Join-Path $root ('previous-'+$Release+'.old')))}else{Move-Item -LiteralPath $next -Destination $target}
if(!$Release){
 Add-Type -AssemblyName System.IO.Compression.FileSystem
 $archive="$folder.next.zip"
 $zip=[IO.Compression.ZipFile]::Open($archive,'Create')
 try{[void][IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip,$target,'Полярная станция Пушина.exe')}finally{$zip.Dispose()}
 Move-Item -LiteralPath $archive -Destination "$folder.zip" -Force
}



