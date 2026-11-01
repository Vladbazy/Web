# Упаковывает картинки из img/memes в js/memes.js (как data URL).
# Нужно, чтобы сайт работал при открытии index.html прямо с диска:
# браузер не даёт сохранить canvas, если на нём нарисована картинка из file://.
# Запуск из корня проекта:  powershell -ExecutionPolicy Bypass -File tools\build-memes.ps1

$root = Split-Path $PSScriptRoot -Parent
$src  = Join-Path $root 'img\memes'
$out  = Join-Path $root 'js\memes.js'

$entries = Get-ChildItem $src -File | Where-Object { $_.Extension -match '^\.(jpe?g|png)$' } | Sort-Object Name | ForEach-Object {
  $mime = if ($_.Extension -eq '.png') { 'image/png' } else { 'image/jpeg' }
  $b64  = [Convert]::ToBase64String([IO.File]::ReadAllBytes($_.FullName))
  '  "{0}": "data:{1};base64,{2}"' -f $_.BaseName, $mime, $b64
}

$js = "// Сгенерировано tools/build-memes.ps1 из папки img/memes — не редактировать вручную`nwindow.MEME_IMAGES = {`n" + ($entries -join ",`n") + "`n};`n"
[IO.File]::WriteAllText($out, $js, (New-Object Text.UTF8Encoding $false))
Write-Host "Готово: $($entries.Count) картинок -> js\memes.js"
