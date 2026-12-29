Add-Type -AssemblyName System.Speech
$ErrorActionPreference = 'Stop'
$audioPath = [System.IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..\..\game\assets\audio\positive-statement-model.wav'))
$text = 'Students listen while the teacher is speaking.'
$synth = [System.Speech.Synthesis.SpeechSynthesizer]::new()
try { $synth.SelectVoice('Microsoft David Desktop'); $synth.Rate = -1; $synth.Volume = 88; $synth.SetOutputToWaveFile($audioPath); $synth.Speak($text) }
finally { $synth.Dispose() }
Get-FileHash -Algorithm SHA256 -LiteralPath $audioPath
