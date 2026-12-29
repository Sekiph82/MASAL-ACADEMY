Add-Type -AssemblyName System.Speech
$ErrorActionPreference = 'Stop'
$audioPath = [System.IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..\..\game\assets\audio\class-leader-duty-model.wav'))
$text = 'A class leader helps their group line up for assembly.'
$synth = [System.Speech.Synthesis.SpeechSynthesizer]::new()
try { $synth.SelectVoice('Microsoft David Desktop'); $synth.Rate = -1; $synth.Volume = 88; $synth.SetOutputToWaveFile($audioPath); $synth.Speak($text) }
finally { $synth.Dispose() }
Get-FileHash -Algorithm SHA256 -LiteralPath $audioPath
