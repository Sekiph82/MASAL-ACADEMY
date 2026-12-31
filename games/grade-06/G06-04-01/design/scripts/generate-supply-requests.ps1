Add-Type -AssemblyName System.Speech
$ErrorActionPreference = 'Stop'
$dir = [System.IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..\..\game\assets\audio'))
$lines = @{
    'classroom-supply-request' = 'Please bring two hundred and thirty-six books to the reading table by the window.'
    'art-club-supply-request' = 'Please bring three hundred and fourteen paper packs to the art table.'
}
foreach ($name in $lines.Keys) {
    $synth = [System.Speech.Synthesis.SpeechSynthesizer]::new()
    try {
        $synth.SelectVoice('Microsoft David Desktop')
        $synth.Rate = -1
        $synth.Volume = 88
        $synth.SetOutputToWaveFile((Join-Path $dir "$name.wav"))
        $synth.Speak($lines[$name])
    }
    finally { $synth.Dispose() }
}
