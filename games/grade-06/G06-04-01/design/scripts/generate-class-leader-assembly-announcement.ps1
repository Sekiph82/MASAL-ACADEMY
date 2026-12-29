Add-Type -AssemblyName System.Speech
$ErrorActionPreference = 'Stop'

$audioPath = Join-Path $PSScriptRoot '..\..\game\assets\audio\class-leader-assembly-announcement.wav'
$audioPath = [System.IO.Path]::GetFullPath($audioPath)
$text = 'Good morning, class. We are getting ready for the school assembly. I will check our class list, take the school flag, and help everyone line up. We will leave the classroom only when every student is ready.'

$synth = [System.Speech.Synthesis.SpeechSynthesizer]::new()
try {
    $synth.SelectVoice('Microsoft David Desktop')
    $synth.Rate = -1
    $synth.Volume = 88
    $synth.SetOutputToWaveFile($audioPath)
    $synth.Speak($text)
}
finally {
    $synth.Dispose()
}

Get-FileHash -Algorithm SHA256 -LiteralPath $audioPath
