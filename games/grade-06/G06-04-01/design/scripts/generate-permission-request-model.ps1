Add-Type -AssemblyName System.Speech
$ErrorActionPreference = 'Stop'
$audioPath = [System.IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..\..\game\assets\audio\permission-request-model.wav'))
$text = 'May I work in pairs for this activity, please?'
$synth = [System.Speech.Synthesis.SpeechSynthesizer]::new()
try { $synth.SelectVoice('Microsoft David Desktop'); $synth.Rate = -1; $synth.Volume = 88; $synth.SetOutputToWaveFile($audioPath); $synth.Speak($text) }
finally { $synth.Dispose() }
Get-FileHash -Algorithm SHA256 -LiteralPath $audioPath
