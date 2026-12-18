# Giriş/hesap ekranlarını üretir: python tools/screens/gen-giris.py apps/academy/public/giris
import sys, pathlib
OUT = pathlib.Path(sys.argv[1])
HEAD = '''<!doctype html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#12237a">
<title>ERA Academy — {title}</title>
<link rel="stylesheet" href="giris-sayfa.css">
</head>
<!-- Sahne: sahibin Öğrenci Girişi görseli; başlık hapı ve panel görseldeki çizimin üstünde HTML. {note} -->
<body>
<main class="stage" aria-label="ERA Academy — {title}">
  <button class="back" type="button" id="back">Geri</button>
  <h1 class="pill"><span aria-hidden="true">{icon}</span><b id="pt" style="font-weight:900">{title}</b></h1>
  <section class="lp">
{body}
  </section>
</main>
<p class="toast" id="toast" role="status" hidden></p>
<script type="module">
import './durum.js';
const $ = (id) => document.getElementById(id);
const toast = $('toast'); let tm;
const say = (t, ms = 3600) => {{ toast.textContent = t; toast.hidden = false; clearTimeout(tm); tm = setTimeout(() => (toast.hidden = true), ms); }};
const digits = (i) => i && i.addEventListener('input', () => {{ i.value = i.value.replace(/\\D+/g, ''); }});
const next = (() => {{ const n = new URLSearchParams(location.search).get('next') || ''; return /^ogretmen-[a-z]+\\.html(\\?[\\w=&%-]*)?$/.test(n) ? n : 'ogretmen-genel.html'; }})();
{js}
</script>
</body>
</html>
'''
P = {}

P['ogretmen-giris'] = ('Öğretmen Girişi', '🧑‍🏫', 'Öğretmen paneli bu cihazda 6 haneli PIN ile açılır; PIN açık saklanmaz.', '''
    <form id="f" class="scroll" novalidate>
      <p id="hi">Hoş geldin.</p>
      <label class="f" id="crow" hidden><i aria-hidden="true">🏫</i><span class="sr">Sınıf kodu</span><input id="ccode" maxlength="7" autocomplete="off" autocapitalize="characters" placeholder="Sınıf kodu (6 karakter)"></label>
      <label class="f"><i aria-hidden="true">🔒</i><span class="sr">PIN</span><input id="pin" type="password" inputmode="numeric" maxlength="6" autocomplete="off" placeholder="6 haneli PIN"></label>
      <div class="err" id="err" role="alert"></div>
      <button class="go" type="submit">➜ Giriş Yap</button>
      <button class="alt" type="button" id="forgot">PIN'imi unuttum</button>
      <button class="alt" type="button" id="newc" hidden>Yeni sınıf kur</button>
    </form>''', r'''
import { teacher, teacherLogin, adoptTeacher } from './ogretmen.js';
import { cloudOn, cloudClass, cloudTeacherLogin, hasToken } from './bulut.js';
const on = await cloudOn(), cc = cloudClass(), t = teacher();
// Bulut varsa öğretmen her cihazdan sınıf kodu + PIN ile girer; yoksa panel bu cihazda kurulur.
if (!t && !on) location.replace(`ogretmen-kurulum.html?next=${encodeURIComponent(next)}`);
else if (sessionStorage.getItem('era.teacher.ok') === '1' && (!on || !cc || hasToken('teacher'))) location.replace(next);
if (on && !cc) { $('crow').hidden = false; $('newc').hidden = false; $('hi').textContent = 'Sınıf kodun ve PIN\'inle gir. İlk kez kullanıyorsan "Yeni sınıf kur".'; }
else $('hi').textContent = `Hoş geldin, ${t?.name || ''}. Öğretmen panelini açmak için PIN'ini yaz.`;
$('newc').onclick = () => (location.href = `ogretmen-kurulum.html?yeni=1&next=${encodeURIComponent(next)}`);
digits($('pin')); (on && !cc ? $('ccode') : $('pin')).focus();
$('back').onclick = () => (location.href = 'index.html');
$('forgot').onclick = () => (location.href = `ogretmen-sifre.html?next=${encodeURIComponent(next)}`);
$('f').onsubmit = async (e) => {
  e.preventDefault();
  const pin = $('pin').value;
  if (on && (cc || $('ccode').value)) {
    try {
      const c = await cloudTeacherLogin(cc?.code || $('ccode').value, pin);
      adoptTeacher(c.name, pin); $('pin').value = ''; location.href = next; return;
    } catch (x) {
      $('pin').value = '';
      if (x.why === 'locked') { $('err').textContent = `Çok sayıda hatalı deneme. ${x.wait} dakika sonra yeniden dene.`; return; }
      if (x.why === 'wrong') { $('err').textContent = `PIN yanlış.${x.left > 0 && x.left < 5 ? ` ${x.left} deneme hakkın kaldı.` : ''}`; $('pin').focus(); return; }
      if (x.why === 'no-class' || x.why === 'bad-code') { $('err').textContent = 'Bu sınıf kodu bulunamadı.'; return; }
      if (!t) { $('err').textContent = 'Sunucuya ulaşılamadı. İnternet bağlantını kontrol et.'; return; }
      // bağlantı yok: cihazdaki kayıtla devam
    }
  }
  const r = teacherLogin(pin);
  $('pin').value = '';
  if (r.ok) { location.href = next; return; }
  $('err').textContent = r.why === 'locked' ? `Çok sayıda hatalı deneme. ${r.wait} dakika sonra yeniden dene.` : `PIN yanlış.${r.left > 0 && r.left < 5 ? ` ${r.left} deneme hakkın kaldı.` : ''}`;
  $('pin').focus();
};
''')

P['ogretmen-kurulum'] = ('İlk Kurulum', '🛠️', 'Bu cihazda öğretmen paneli ilk kez kurulur; bir kez gösterilen kurtarma kodu verilir.', '''
    <form id="f1" class="scroll" novalidate>
      <p><b>Öğretmen paneli kurulumu.</b> Bu tablette paneli yalnız sen açabilmelisin. Adını ve 6 haneli bir PIN belirle.</p>
      <label class="f"><i aria-hidden="true">👤</i><span class="sr">Görünen adın</span><input id="name" maxlength="40" autocomplete="off" placeholder="Görünen adın (ör. Sınıf öğretmeni)"></label>
      <label class="f" id="lrow" hidden><i aria-hidden="true">🏫</i><span class="sr">Sınıf</span><input id="label" maxlength="12" autocomplete="off" value="6-C" placeholder="Sınıf (ör. 6-C)"></label>
      <label class="f"><i aria-hidden="true">🔒</i><span class="sr">PIN</span><input id="p1" type="password" inputmode="numeric" maxlength="6" autocomplete="off" placeholder="PIN (6 hane)"></label>
      <label class="f"><i aria-hidden="true">🔁</i><span class="sr">PIN tekrar</span><input id="p2" type="password" inputmode="numeric" maxlength="6" autocomplete="off" placeholder="PIN tekrar"></label>
      <label class="chk"><input type="checkbox" id="ok1"><span id="ok1t">Öğrenci kayıtlarının yalnız bu cihazda tutulduğunu, hiçbir sunucuya gönderilmediğini ve paneli başkasıyla paylaşmayacağımı biliyorum.</span></label>
      <div class="err" id="e1" role="alert"></div>
      <button class="go" type="submit">Kurulumu Tamamla</button>
    </form>
    <div id="f2" class="scroll" hidden>
      <p><b>Kurtarma kodun:</b> PIN'ini unutursan paneli bu kodla açarsın. Kâğıda yaz ve güvenli yerde sakla. <b>Bir kez gösterilir.</b></p>
      <div class="code" id="code" aria-live="polite"></div>
      <p id="ccp" hidden><b>Sınıf kodun:</b> <span class="code" id="ccode"></span> Başka bir cihazdan (laptop, telefon) öğretmen girişinde bu kod ve PIN'in gerekir.</p>
      <label class="chk"><input type="checkbox" id="ok2"><span>Kurtarma kodunu yazdım.</span></label>
      <div class="err" id="e2" role="alert"></div>
      <button class="go" type="button" id="done">Panele Geç</button>
    </div>''', r'''
import { teacher, setupTeacher, teacherLogin } from './ogretmen.js';
import { cloudOn, cloudClass, cloudCreateClass } from './bulut.js';
const on = await cloudOn();
if (teacher() && !sessionStorage.getItem('era.setup') && !(on && !cloudClass() && new URLSearchParams(location.search).has('yeni'))) location.replace(`ogretmen-giris.html?next=${encodeURIComponent(next)}`);
if (on) { $('lrow').hidden = false; $('ok1t').textContent = 'Sınıf kaydının ERA Academy Cloudflare sunucusunda tutulacağını (öğrenci adları cihazda şifrelenir, TC gönderilmez) ve paneli başkasıyla paylaşmayacağımı biliyorum.'; }
digits($('p1')); digits($('p2')); $('name').focus();
$('back').onclick = () => (location.href = 'index.html');
$('f1').onsubmit = async (e) => {
  e.preventDefault();
  const n = $('name').value.trim(), a = $('p1').value, b = $('p2').value;
  const err = !n ? 'Adını yaz.' : !/^\d{6}$/.test(a) ? 'PIN 6 haneli olmalı.' : /^(\d)\1{5}$|^(012345|123456|234567|345678|456789|987654|876543|765432|654321|543210)$/.test(a) ? 'Tahmini kolay bir PIN seçme (ör. 111111, 123456).' : a !== b ? 'PIN\'ler aynı değil.' : !$('ok1').checked ? 'Onay kutusunu işaretle.' : null;
  if (err) { $('e1').textContent = err; return; }
  if (on && teacher()) localStorage.removeItem('era.teacher'); // bulutta yeni sınıf: eski yerel kurulumun yerine geçer
  const code = setupTeacher(n, a);
  if (!code) { $('e1').textContent = 'Bu cihazda öğretmen paneli zaten kurulu.'; return; }
  if (on) {
    try { $('ccode').textContent = await cloudCreateClass(n, a, code, ($('label').value.trim() || '6-C').slice(0, 12)); $('ccp').hidden = false; }
    catch { localStorage.removeItem('era.teacher'); $('e1').textContent = 'Sınıf sunucuda açılamadı. İnternet bağlantını kontrol edip yeniden dene.'; return; }
  }
  sessionStorage.setItem('era.setup', '1'); teacherLogin(a); $('p1').value = $('p2').value = '';
  $('code').textContent = code; $('f1').hidden = true; $('f2').hidden = false; $('ok2').focus();
};
$('done').onclick = () => { if (!$('ok2').checked) { $('e2').textContent = 'Kodu yazdığını onayla.'; return; } sessionStorage.removeItem('era.setup'); location.href = next; };
''')

P['ogretmen-sifre'] = ('PIN Kurtarma', '🔑', 'Kurulumda verilen kurtarma koduyla yeni PIN belirlenir; yeni bir kurtarma kodu verilir.', '''
    <form id="f1" class="scroll" novalidate>
      <p id="info">Kurulumda verilen <b>kurtarma kodunu</b> ve yeni PIN'ini yaz.</p>
      <label class="f" id="crow" hidden><i aria-hidden="true">🏫</i><span class="sr">Sınıf kodu</span><input id="ccode" maxlength="7" autocomplete="off" autocapitalize="characters" placeholder="Sınıf kodu (6 karakter)"></label>
      <label class="f"><i aria-hidden="true">🔑</i><span class="sr">Kurtarma kodu</span><input id="code" maxlength="14" autocomplete="off" autocapitalize="characters" placeholder="Kurtarma kodu (XXXX-XXXX-XXXX)"></label>
      <label class="f"><i aria-hidden="true">🔒</i><span class="sr">Yeni PIN</span><input id="p1" type="password" inputmode="numeric" maxlength="6" autocomplete="off" placeholder="Yeni PIN (6 hane)"></label>
      <label class="f"><i aria-hidden="true">🔁</i><span class="sr">Yeni PIN tekrar</span><input id="p2" type="password" inputmode="numeric" maxlength="6" autocomplete="off" placeholder="Yeni PIN tekrar"></label>
      <div class="err" id="e1" role="alert"></div>
      <button class="go" type="submit">PIN'i Yenile</button>
    </form>
    <div id="none" class="scroll" hidden>
      <p><b>Bu cihazda kurtarma kodu yok.</b> Panel eski bir sürümle kurulmuş. Güvenlik gereği PIN'siz açılamaz.</p>
      <ul><li>PIN'i hatırlamaya çalış; 5 hatalı denemeden sonra 5 dakika beklemen gerekir.</li>
      <li>Hatırlamıyorsan okulun bilgi işlem sorumlusu bu tarayıcının site verisini sıfırlar. <b>Bu, bu cihazdaki sınıf listesini ve öğrenci kayıtlarını da siler.</b></li></ul>
      <button class="go" type="button" id="tologin">Girişe Dön</button>
    </div>
    <div id="f2" class="scroll" hidden>
      <p><b>PIN yenilendi.</b> Eski kurtarma kodun artık çalışmaz. Yeni kurtarma kodunu yaz ve sakla; <b>bir kez gösterilir.</b></p>
      <div class="code" id="fresh"></div>
      <button class="go" type="button" id="done">Panele Geç</button>
    </div>''', r'''
import { teacher, hasRecovery, recoverTeacher, teacherLogin, adoptTeacher, freshRecoveryCode } from './ogretmen.js';
import { cloudOn, cloudClass, cloudRecover } from './bulut.js';
const on = await cloudOn(), cc = cloudClass();
if (!teacher() && !on) location.replace('ogretmen-kurulum.html');
if (on && !cc) $('crow').hidden = false;
$('back').onclick = () => (location.href = `ogretmen-giris.html?next=${encodeURIComponent(next)}`);
$('tologin').onclick = $('back').onclick;
if (!on && !hasRecovery()) { $('f1').hidden = true; $('none').hidden = false; }
digits($('p1')); digits($('p2'));
$('f1').onsubmit = async (e) => {
  e.preventDefault();
  const a = $('p1').value, b = $('p2').value;
  if (!/^\d{6}$/.test(a)) { $('e1').textContent = 'Yeni PIN 6 haneli olmalı.'; return; }
  if (a !== b) { $('e1').textContent = 'PIN\'ler aynı değil.'; return; }
  if (on) {
    const fresh = freshRecoveryCode();
    try { const r = await cloudRecover(cc?.code || $('ccode').value, $('code').value, a, fresh); adoptTeacher(r.name, a, fresh); }
    catch (x) { $('e1').textContent = x.why === 'locked' ? `Çok sayıda hatalı deneme. ${x.wait} dakika sonra yeniden dene.` : x.why === 'wrong' ? 'Kurtarma kodu yanlış.' : x.why === 'no-class' ? 'Bu sınıf kodu bulunamadı.' : 'Sunucuya ulaşılamadı.'; return; }
    $('code').value = $('p1').value = $('p2').value = '';
    $('fresh').textContent = fresh; $('f1').hidden = true; $('f2').hidden = false; return;
  }
  const fresh = recoverTeacher($('code').value, a);
  if (!fresh) { $('e1').textContent = (teacher().until || 0) > Date.now() ? 'Çok sayıda hatalı deneme. 5 dakika sonra yeniden dene.' : 'Kurtarma kodu yanlış.'; return; }
  teacherLogin(a); $('code').value = $('p1').value = $('p2').value = '';
  $('fresh').textContent = fresh; $('f1').hidden = true; $('f2').hidden = false;
};
$('done').onclick = () => (location.href = next);
''')

P['ogrenci-sifre'] = ('Şifremi Unuttum', '🔐', 'Öğrenci şifresi TC kimlik numarasının son 6 hanesidir; burada yalnız numaranın biçimi denetlenir, hiçbir şey kaydedilmez.', '''
    <form id="f" class="scroll" novalidate>
      <p><b>Şifren, TC kimlik numaranın son 6 hanesidir.</b> Örnek: numaran …<b>123456</b> ile bitiyorsa şifren <b>123456</b>.</p>
      <p>Numaranı doğru yazdığından emin olmak için buraya yaz; yalnız numaranın geçerli olup olmadığını söyleriz. Hiçbir yere kaydedilmez.</p>
      <label class="f"><i aria-hidden="true">👤</i><span class="sr">TC kimlik numarası</span><input id="tc" inputmode="numeric" maxlength="11" autocomplete="off" placeholder="TC kimlik numarası"></label>
      <div class="err" id="err" role="status"></div>
      <button class="go" type="submit">Numaramı Kontrol Et</button>
      <p>Hâlâ giremiyorsan <b>öğretmenine söyle</b>: seni sınıf listesine eklemesi ya da numaranı düzeltmesi gerekir.</p>
      <button class="alt" type="button" id="tologin">Giriş ekranına dön</button>
    </form>''', r'''
import { tcValid } from './kimlik.js';
$('back').onclick = $('tologin').onclick = () => (location.href = 'ogrenci.html');
digits($('tc')); $('tc').focus();
$('f').onsubmit = (e) => {
  e.preventDefault();
  const v = $('tc').value; $('tc').value = '';
  const ok = tcValid(v);
  $('err').style.color = ok ? '#1c8a2c' : '#c0392b';
  $('err').textContent = ok ? `Numara geçerli. Şifren: son 6 hane (${v.slice(5).replace(/\d/g, '•')}). Girişte numaranı ve bu 6 haneyi yaz.` : v.length !== 11 ? 'TC kimlik numarası 11 hanedir.' : 'Bu numara geçerli değil; hanelerden biri yanlış yazılmış olabilir.';
};
''')

P['veli-giris'] = ('Veli Girişi', '👪', 'Öğrenciden ayrı yetki: ilk giriş çocuğun TC + öğretmenin verdiği veli kodu → veli onayı (açık rıza) → veli PIN. Sonra TC + veli PIN. TC saklanmaz.', '''
    <form id="f1" class="scroll" novalidate>
      <p>Çocuğunuzun TC kimlik numarası ve öğretmenin verdiği <b>veli kodu</b> (ilk giriş) ya da kendi <b>veli PIN</b>'inizle girin.</p>
      <label class="f"><i aria-hidden="true">👤</i><span class="sr">Çocuğun TC kimlik numarası</span><input id="tc" inputmode="numeric" maxlength="11" autocomplete="off" placeholder="Çocuğun TC kimlik numarası"></label>
      <label class="f"><i aria-hidden="true">🔒</i><span class="sr">Veli kodu veya veli PIN'i</span><input id="sec" type="password" maxlength="8" autocomplete="off" autocapitalize="characters" placeholder="Veli kodu veya veli PIN'i"></label>
      <div class="err" id="e1" role="alert"></div>
      <button class="go" type="submit">➜ Giriş Yap</button>
      <button class="alt" type="button" id="help">Veli kodum yok / PIN'imi unuttum</button>
    </form>
    <form id="f2" class="scroll" novalidate hidden>
      <p><b>Veli PIN'inizi belirleyin.</b> Bundan sonra çocuğunuzun TC'si ve bu 6 haneli PIN ile gireceksiniz. Veli kodu artık çalışmaz. Çocuğunuzun şifresinden farklı olsun.</p>
      <label class="f"><i aria-hidden="true">🔒</i><span class="sr">Yeni PIN</span><input id="p1" inputmode="numeric" maxlength="6" type="password" autocomplete="off" placeholder="Yeni PIN (6 hane)"></label>
      <label class="f"><i aria-hidden="true">🔁</i><span class="sr">PIN tekrar</span><input id="p2" inputmode="numeric" maxlength="6" type="password" autocomplete="off" placeholder="PIN tekrar"></label>
      <div class="err" id="e2" role="alert"></div>
      <button class="go" type="submit">Kaydet ve Gir</button>
    </form>
    <form id="f3" class="scroll" novalidate hidden>
      <p><b>Veli paneline geçmeden önce lütfen okuyun.</b></p>
      <ul>
        <li>ERA Academy, çocuğunuzun oyun ilerlemesini ve çözüm adımlarını <b>yalnız bu cihazda</b> tutar. Hiçbir sunucuya, reklam ya da yapay zekâ servisine gönderilmez.</li>
        <li>Adı, öğretmenin sınıf listesinden gelir. TC kimlik numarası saklanmaz; yalnız ondan türetilen geri çevrilemez bir kimlik tutulur.</li>
        <li>Uygulamada reklam, satın alma, açık sohbet ve sınıf sıralaması yoktur.</li>
        <li>Veli paneli salt okunurdur: ilerlemeyi görürsünüz, oyun kaydını değiştiremezsiniz.</li>
        <li>Kaydın silinmesi ya da onayın geri alınması için öğretmene başvurursunuz; öğretmen yeni veli kodu verirse bu onay yeniden istenir.</li>
      </ul>
      <label class="chk"><input type="checkbox" id="c1"><span>Yukarıdakileri okudum; çocuğumun öğrenme verisinin bu cihazda bu amaçla tutulmasına onay veriyorum.</span></label>
      <div class="err" id="e3" role="alert"></div>
      <button class="go" type="submit">Onaylıyorum</button>
      <button class="alt" type="button" id="no">Onaylamıyorum</button>
    </form>''', r'''
import { parentLogin, setParentPin, parentConsent, setParentConsent, issueParentCode, checkParentPin } from './kimlik.js';
import { cloudOn, cloudParentLogin } from './bulut.js';
const on = await cloudOn();
if (on) { // bulut: kayıt sunucuda tutulur; onay metni buna göre
  document.querySelector('#f3 li').innerHTML = 'ERA Academy, çocuğunuzun oyun ilerlemesini ve çözüm adımlarını okulun <b>ERA Academy (Cloudflare) sunucusunda</b> saklar; öğretmen ve siz farklı cihazlardan görebilirsiniz. Adı cihazda şifrelenir. Reklam ya da yapay zekâ servisine gönderilmez.';
  document.querySelector('#f3 .chk span').textContent = 'Yukarıdakileri okudum; çocuğumun öğrenme verisinin bu amaçla ERA Academy sunucusunda tutulmasına onay veriyorum.';
}
let cloudTc = '', cloudCode = '';
// yerel ekranların çalışması için bulut girişinin cihazdaki karşılığı
const mirror = (pid, pin) => { if (!checkParentPin(pid, pin)) { issueParentCode(pid); setParentPin(pid, pin); } if (!parentConsent(pid)) setParentConsent(pid); };
digits($('tc')); digits($('p1')); digits($('p2')); $('tc').focus();
$('back').onclick = () => (location.href = 'index.html');
$('help').onclick = () => say('Veli kodu öğretmen tarafından verilir. PIN\'inizi unuttuysanız öğretmenden yeni veli kodu isteyin; yeni kodla yeniden PIN belirlersiniz.', 6000);
const WHY = { 'tc-invalid': 'TC kimlik numarası geçerli değil.', 'not-in-roster': 'Bu öğrenci bu cihazdaki sınıf listesinde yok.',
  'no-access': 'Bu öğrenci için veli kodu verilmemiş. Öğretmenden veli kodu isteyin.', wrong: 'Veli kodu ya da PIN yanlış.' };
let id = null, tc6 = '', needPin = false;
const show = (f) => { for (const x of ['f1', 'f2', 'f3']) $(x).hidden = x !== f; $('pt').textContent = f === 'f3' ? 'Veli Onayı' : f === 'f2' ? 'Veli PIN\'i' : 'Veli Girişi'; };
const enter = () => { tc6 = ''; sessionStorage.setItem('era.parent', id); location.href = 'veli-genel.html'; };
const after = () => (!parentConsent(id) ? (show('f3'), $('c1').focus()) : needPin ? (show('f2'), $('p1').focus()) : enter());
$('f1').onsubmit = async (e) => {
  e.preventDefault();
  if (on) {
    const tc = $('tc').value.trim(), sec = $('sec').value.trim();
    try {
      const r = await cloudParentLogin(tc, sec);
      $('sec').value = '';
      if (r.needPin) { id = r.id; cloudTc = tc; cloudCode = sec; needPin = true; tc6 = tc.slice(5); $('tc').value = ''; show('f3'); $('c1').focus(); return; }
      id = r.id; mirror(id, sec); $('tc').value = ''; enter(); return;
    } catch (x) {
      $('sec').value = '';
      if (x.why === 'locked') { $('e1').textContent = `Çok sayıda hatalı deneme. ${x.wait} dakika sonra yeniden deneyin.`; return; }
      if (WHY[x.why]) { $('e1').textContent = x.why === 'not-in-roster' ? 'Bu öğrenci sınıf listesinde yok.' : WHY[x.why]; return; }
      // bağlantı yok: cihazdaki kayıtla dene
    }
  }
  const r = parentLogin($('tc').value, $('sec').value);
  $('sec').value = '';
  if (!r.ok) { $('e1').textContent = r.why === 'locked' ? `Çok sayıda hatalı deneme. ${r.wait} dakika sonra yeniden deneyin.` : WHY[r.why]; return; }
  id = r.id; needPin = r.needPin; tc6 = $('tc').value.slice(5); $('tc').value = '';
  after();
};
// Veli onayı (açık rıza): okunup işaretlenmeden panel açılmaz
$('f3').onsubmit = (e) => { e.preventDefault(); if (!$('c1').checked) { $('e3').textContent = 'Devam etmek için onay kutusunu işaretleyin.'; return; } if (cloudTc) { show('f2'); $('p1').focus(); return; } setParentConsent(id); after(); };
$('no').onclick = () => { id = null; tc6 = ''; say('Onay verilmeden veli paneli açılmaz. Sorunuz için öğretmene başvurabilirsiniz.'); show('f1'); };
$('f2').onsubmit = async (e) => {
  e.preventDefault();
  const a = $('p1').value, b = $('p2').value;
  if (!/^\d{6}$/.test(a)) { $('e2').textContent = 'PIN 6 haneli olmalı.'; return; }
  if (a !== b) { $('e2').textContent = 'PIN\'ler aynı değil.'; return; }
  if (a === tc6) { $('e2').textContent = 'Çocuğunuzun şifresiyle aynı olamaz.'; return; }
  if (/^(\d)\1{5}$|^(012345|123456|234567|345678|456789|987654|876543|765432|654321|543210)$/.test(a)) { $('e2').textContent = 'Tahmini kolay bir PIN seçmeyin (ör. 111111, 123456).'; return; }
  if (cloudTc) {
    try { await cloudParentLogin(cloudTc, cloudCode, a, true); } catch (x) { $('e2').textContent = x.why === 'wrong' ? 'Veli kodu artık geçerli değil; öğretmenden yeni kod isteyin.' : 'Sunucuya ulaşılamadı; yeniden deneyin.'; return; }
    cloudTc = cloudCode = ''; mirror(id, a); enter(); return;
  }
  setParentPin(id, a); enter();
};
''')

for name, (title, icon, note, body, js) in P.items():
    (OUT / f'{name}.html').write_text(HEAD.format(title=title, icon=icon, note=note, body=body.strip('\n'), js=js.strip()), encoding='utf8')
    print('wrote', name)
