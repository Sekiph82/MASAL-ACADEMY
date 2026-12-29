Add-Type -AssemblyName System.Speech
$ErrorActionPreference = 'Stop'
$audioPath = [System.IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..\..\game\assets\audio\visitor-guide-announcement.wav'))
$text = 'Hello, students. A new student is at the front door. The assembly meeting place is now the school garden. Please show the visitor the way. Look at the school map before you leave.'
$synth = [System.Speech.Synthesis.SpeechSynthesizer]::new()
try {
    $synth.SelectVoice('Microsoft David Desktop')
    $synth.Rate = -1
    $synth.Volume = 88
    $synth.SetOutputToWaveFile($audioPath)
    $synth.Speak($text)
}
finally { $synth.Dispose() }
Get-FileHash -Algorithm SHA256 -LiteralPath $audioPath
