// Kaynak motorun beklediği eski düğmeler. Bizim arayüzümüz ../../game/main.js'te; bunlar yalnız bağlantı noktasıdır.
// Yalnız #stick (parmak altında beliren yön halkası) görünür.
export function iskele() {
  if (document.getElementById('stick')) return
  const box=document.createElement('div')
  box.innerHTML=`<div id="stick" hidden><span></span></div><div hidden inert>
    <i id="slide"><span></span></i><i id="mouse-look"><kbd></kbd><span></span></i><i id="jump"></i>
    <i id="studio"></i><i id="hint"></i><input id="width" type="range" min="0" max="100" value="50" tabindex="-1">
    <i id="shape"></i><i id="finish"></i><i id="undo"></i><i id="redo"></i>
    <i id="channel-marks"></i><i id="channel-start"></i><i id="channel-end"></i><i id="storage"></i></div>`
  document.body.append(box)
}
