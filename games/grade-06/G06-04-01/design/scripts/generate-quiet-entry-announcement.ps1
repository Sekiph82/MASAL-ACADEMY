Add-Type -AssemblyName System.Speech
$ErrorActionPreference = 'Stop'
$audioPath = [System.IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..\..\game\assets\audio\quiet-entry-announcement.wav'))
$text = 'Good morning, students. Please enter quietly. The assembly begins in the main hall. Check the class list before you take your place.'
$synth = [System.Speech.Synthesis.SpeechSynthesizer]::new()
try { $synth.SelectVoice('Microsoft David Desktop'); $synth.Rate = -1; $synth.Volume = 88; $synth.SetOutputToWaveFile($audioPath); $synth.Speak($text) }
finally { $synth.Dispose() }
Get-FileHash -Algorithm SHA256 -LiteralPath $audioPath
