// Innox Koşu – akış, girdi, arayüz ve kayıt.
import { Oyun, Alistirma, GUC, ZORLUK, ESYA, MALZEME, rastgele, DOST_SURE, gunTohum } from './mantik.js';
import { gunYaz, kartCiz, paylas, paylasir, adTemiz, meydanOku, meydanYaz } from './kart.js';
import { Kombo } from './kombo.js';
import { BOLGE } from './konya.js';
import { KOSTUM } from './kostum.js';
import { Skor } from './skor.js';
import { Sahne, MEVSIM } from './sahne.js';
import { OZEL, ozelGun } from './ozel.js';
import { Gosteri } from './gosteri.js';
import { sesAc, sesKis, cal, muzik, muzikBolge, temaYaz } from './ses.js';

const $ = i => document.getElementById(i), sayi = n => Math.floor(n).toLocaleString('tr-TR'), ANAHTAR = 'innox-kosu-1';
const kayit = { rekor: 0, kese: 0, seviye: {}, carpan: 1, set: 0, ilerleme: [0, 0, 0], ses: true, kostum: [], giyilen: {}, zorluk: 'normal', hassas: 26, muzik: true, titresim: true, rumuz: '', rekorM: 0, kosular: [], goruntu: 'oto', mevsim: -1, album: {}, gun: null, seri: 0, anlatildi: false, uye: 0, etkinlik: 0, mod: 'klasik', rekorGoz: 0, ipucu: {}, gunKosu: null };
const VARSAYILAN = structuredClone(kayit);
try { Object.assign(kayit, JSON.parse(localStorage.getItem(ANAHTAR) || '{}')); } catch { /* kayıt yoksa sıfırdan başlar */ }
const sakla = () => { if (stant.acik) return; try { localStorage.setItem(ANAHTAR, JSON.stringify(kayit)); } catch { /* gizli pencere */ } };

// Stant: etkinlikte sırayla oynanan ekran. Tablo yalnız bu cihazda, ayrı bir anahtarda durur; oyuncunun kendi kaydına dokunulmaz.
const ST_ANAHTAR = 'innox-stant-1', stant = { acik: false, sure: 180, gun: '', liste: [] };
const stSakla = () => { try { localStorage.setItem(ST_ANAHTAR, JSON.stringify(stant)); } catch { /* gizli pencere */ } };

// ------------------------------------------------------------------ görevler
const GOREV = [['alev', 100, 'Toplam %s alev topla'], ['zipla', 30, 'Toplam %s kez zıpla'], ['mesafe', 1500, 'Toplam %s metre koş'], ['kay', 30, 'Toplam %s kez dört ayak koş'], ['guc', 5, 'Toplam %s güç topla'], ['cati', 200, 'Tram çatılarında %s metre koş']];
const gorevler = () => [0, 1, 2].map(i => { const [ad, n, yazi] = GOREV[(kayit.set * 3 + i) % 6], h = Math.round(n * (1 + .5 * (kayit.set >> 1))); return { ad, h, yazi: yazi.replace('%s', sayi(h)) }; });
// Günlük görevler: her gün aynı üç görev; hepsi bitince seri uzar.
const GUNLUK = [['kose', 12, 'Bugün %s köşe dön', 120], ['ip', 3, 'Bugün %s kez halattan kay', 150], ['esya', 4, 'Bugün %s koleksiyon eşyası bul', 150], ['alev', 250, 'Bugün %s alev topla', 100], ['mesafe', 3000, 'Bugün %s metre koş', 120], ['zipla', 60, 'Bugün %s kez zıpla', 100], ['kay', 50, 'Bugün %s kez dört ayak koş', 100], ['cati', 250, 'Bugün çatılarda %s metre koş', 150]];
const gunAdi = (k = 0) => { const t = new Date(); t.setDate(t.getDate() - k); return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`; };
function gunBak() {
  const g = gunAdi(); if (kayit.gun?.t !== g) { if (kayit.gun?.t !== gunAdi(1) || !kayit.gun.tam) kayit.seri = 0; kayit.gun = { t: g, il: [0, 0, 0], tam: false }; }
  const r = rastgele([...g].reduce((a, c) => a * 31 + c.charCodeAt(0) | 0, 7)), A = GUNLUK.slice(); return [0, 1, 2].map(() => { const [ad, h, y, odul] = A.splice(r() * A.length | 0, 1)[0]; return { ad, h, odul, yazi: y.replace('%s', sayi(h)) }; });
}
function gunlukIsle() {
  const G = gunBak(), K = kayit.gun; G.forEach((g, i) => { if (K.il[i] >= g.h) return; K.il[i] = Math.min(g.h, K.il[i] + O.say[g.ad] - (sayilan[g.ad] || 0)); if (K.il[i] >= g.h) { kayit.kese += g.odul; duyur(`Günlük görev tamam: +${g.odul} alev`); cal('gorev'); } });
  if (!K.tam && G.every((g, i) => K.il[i] >= g.h)) { K.tam = true; kayit.seri++; const o = 100 * Math.min(5, kayit.seri); kayit.kese += o; duyur(`Bugünün üç görevi de tamam: +${o} alev`, 2600); sakla(); }
}
// Koleksiyon: her eşyanın üç kademesi vardır.
const KADEME = [1, 5, 15], KODUL = [50, 150, 400], kademe = n => KADEME.filter(k => n >= k).length;
function esyaBul(tip) {
  const n = kayit.album[tip] = (kayit.album[tip] || 0) + 1, k = KADEME.indexOf(n), kart = $('esyaKart'); $('esyaResim').src = S.resim(tip); $('esyaAd').textContent = ESYA[tip].ad; $('esyaNot').textContent = k === 0 ? `Yeni! +${KODUL[0]} alev` : k > 0 ? `${k + 1}. kademe, +${KODUL[k]} alev` : `${n}. kez bulundu`;
  if (k >= 0) kayit.kese += KODUL[k]; kart.classList.add('gor'); clearTimeout(kart.z); kart.z = setTimeout(() => kart.classList.remove('gor'), 2200);
  if (k === 0 && Object.keys(ESYA).every(q => kayit.album[q])) { if (!kayit.kostum.includes('semazen')) kayit.kostum.push('semazen'); setTimeout(() => duyur('Albüm tamam! Semazen sikkesi artık senin', 3200), 1200); cal('gorev'); } sakla();
}
function albumCiz() {
  const A = Object.keys(ESYA), b = A.filter(k => kayit.album[k]).length; $('albumDurum').textContent = b === A.length ? 'Albüm tamam. Semazen sikkesini Kostümler’de bulabilirsin.' : `${b} / ${A.length} eşya bulundu. Hepsini bulunca Semazen sikkesi açılır.`;
  $('albumListe').replaceChildren(...A.map(k => { const n = kayit.album[k] || 0, l = document.createElement('li'), im = document.createElement('img'), ad = document.createElement('b'), no = document.createElement('small'), y = document.createElement('span'); im.src = S.resim(k); im.alt = ''; ad.textContent = n ? ESYA[k].ad : 'Bulunmadı'; no.textContent = n ? ESYA[k].not : 'Yeri: ' + ESYA[k].b.map(q => BOLGE[q]).join(', '); const m = kademe(n); y.textContent = '★'.repeat(m) + '☆'.repeat(3 - m) + (n ? `  ${n}` : ''); y.setAttribute('aria-label', `${m} / 3 kademe, ${n} adet`); if (!n) l.className = 'yok'; l.append(im, ad, y, no); return l; }));
}
// Topluluk: hazırlık tamamlanınca sıradaki etkinlik yapılır ve üye sayısı artar. Adlar topluluğun gerçek etkinliklerindendir.
const ETKINLIK = [['Tanışma Etkinliği', 10], ['Kariyer Günleri', 15], ['PixelArt Workshop', 12], ['Teknik Gezi', 15], ['Sıra Gecesi', 18], ['Oyun Geliştirme Eğitimi', 15], ['Ateş Başı Etkinliği', 15], ['MIS CONNECT ’27', 50]], siradaki = () => ETKINLIK[kayit.etkinlik % ETKINLIK.length];
const kartGoster = (resim, ad, not, ms) => { const k = $('esyaKart'); $('esyaResim').src = resim; $('esyaAd').textContent = ad; $('esyaNot').textContent = not; k.classList.add('gor'); clearTimeout(k.z); k.z = setTimeout(() => k.classList.remove('gor'), ms); };
function etkinlikYap() {
  const [ad, n] = siradaki(), once = kayit.uye; kayit.etkinlik++; kayit.uye += n; kayit.kese += n * 5; O.yeniUye = (O.yeniUye || 0) + n; kartGoster('innomis-siyah.png', `${ad} başladı!`, `+${n} üye (toplam ${sayi(kayit.uye)}), +${n * 5} alev`, 3600);
  for (const [k, q] of Object.entries(KOSTUM)) if (q.uye && once < q.uye && kayit.uye >= q.uye && !kayit.kostum.includes(k)) { kayit.kostum.push(k); setTimeout(() => duyur('Yeni kostüm: ' + q.ad, 2600), 2700); } sakla(); hazirlikCiz();
}
function hazirlikCiz() { $('etkAd').textContent = O.eksik.length ? siradaki()[0] : 'Hazır! Köşede başlıyor'; $('hazirlik').classList.toggle('tamam', !O.eksik.length); for (const i of $('etkMal').children) i.classList.toggle('var', !O.eksik.includes(i.dataset.m)); }
function toplulukCiz() { const [ad, n] = siradaki(), q = Object.values(KOSTUM).filter(k => k.uye > kayit.uye).sort((a, b) => a.uye - b.uye)[0]; $('topUye').textContent = `${sayi(kayit.uye)} üye`; $('topYazi').textContent = `Sıradaki: ${ad}, +${n} üye.` + (q ? ` ${q.uye} üyede ${q.ad} açılır.` : ' Topluluk kostümlerinin hepsi açıldı.'); }
let sayilan = {};
function gorevIsle() {
  gunlukIsle();
  const G = gorevler(); let bitti = 0;
  G.forEach((g, i) => { const v = O.say[g.ad] - (sayilan[g.ad] || 0), once = kayit.ilerleme[i]; if (once < g.h) { kayit.ilerleme[i] = Math.min(g.h, once + v); if (kayit.ilerleme[i] >= g.h) { duyur('Görev tamam: ' + g.yazi); cal('gorev'); } } if (kayit.ilerleme[i] >= g.h) bitti++; });
  sayilan = { ...O.say };
  if (bitti === 3) { kayit.set++; kayit.ilerleme = [0, 0, 0]; kayit.carpan++; if (!O.gun) O.carpan = kayit.carpan; duyur('Puan çarpanın artık ×' + kayit.carpan); cal('gorev'); sakla(); }
}
function gorevCiz() { toplulukCiz(); const D = gunBak(); $('gunlukListe').innerHTML = D.map((g, i) => `<li><span>${g.yazi}</span><b>${sayi(kayit.gun.il[i])} / ${sayi(g.h)}</b><div class="cubuk"><i style="width:${kayit.gun.il[i] / g.h * 100}%"></i></div></li>`).join(''); $('seri').textContent = kayit.seri > 0 ? `${kayit.seri} günlük seri` : 'Üçünü de bitir, serini başlat';
  $('gorevListe').innerHTML = gorevler().map((g, i) => `<li><span>${g.yazi}</span><b>${sayi(kayit.ilerleme[i])} / ${sayi(g.h)}</b><div class="cubuk"><i style="width:${kayit.ilerleme[i] / g.h * 100}%"></i></div></li>`).join(''); }
const fiyat = s => [100, 250, 500, 900, 1500][s];
function dukkanCiz() {
  $('kese').textContent = sayi(kayit.kese);
  $('dukkanListe').innerHTML = Object.entries(GUC).map(([k, g]) => { const s = kayit.seviye[k] || 0; return `<li><span>${g.ad} <span class="noktalar" aria-label="Seviye ${s} / 5">${'●'.repeat(s)}${'○'.repeat(5 - s)}</span></span><small>${g.acik}, ${(g.sure * (1 + .2 * s)).toLocaleString('tr-TR', { maximumFractionDigits: 1 })}&nbsp;sn</small><button data-al="${k}" ${s > 4 || kayit.kese < fiyat(s) ? 'disabled' : ''}>${s > 4 ? 'Tamam' : `<svg class="alev" viewBox="0 0 24 30"><use href="#alevSekil"/></svg>${sayi(fiyat(s))}`}</button></li>`; }).join('');
}

// ------------------------------------------------------------------ kostümler
function kostumCiz() {
  $('kese2').textContent = sayi(kayit.kese);
  $('kostumListe').innerHTML = Object.entries(KOSTUM).map(([k, q]) => { const kilit = q.kilit && !kayit.kostum.includes(k); const var_ = kayit.kostum.includes(k), giyik = kayit.giyilen[q.yuva] === k; return `<button data-k="${k}" aria-pressed="${giyik}" ${kilit || (!var_ && kayit.kese < q.fiyat) ? 'disabled' : ''}>${q.ad}<small>${kilit ? q.gun ? OZEL[q.gun].ne : q.uye ? q.uye + ' üyede açılır' : 'Albümü tamamla' : giyik ? 'Giyili' : var_ ? 'Giy' : `<svg class="alev" viewBox="0 0 24 30"><use href="#alevSekil"/></svg>${sayi(q.fiyat)}`}</small></button>`; }).join('');
}
function kostumSec(k) {
  const q = KOSTUM[k]; if (!q) return; if (!kayit.kostum.includes(k)) { if (q.kilit || kayit.kese < q.fiyat) return; kayit.kese -= q.fiyat; kayit.kostum.push(k); kayit.giyilen[q.yuva] = k; cal('guc'); S.oyna('Sevinme', .15); }
  else { kayit.giyilen[q.yuva] = kayit.giyilen[q.yuva] === k ? null : k; cal('tik'); } S.h.numaraYap('burgu', .7); sakla(); S.giydir(kayit.giyilen); kostumCiz(); $('kostumListe').querySelector(`[data-k=${k}]`)?.focus({ preventScroll: true });
}

// ------------------------------------------------------------------ skor tablosu
const skor = new Skor(() => skorCiz());
const satir = (sira, ad, p, ben) => { const l = document.createElement('li'), a = document.createElement('b'), b = document.createElement('span'), c = document.createElement('b'); a.textContent = sira; b.textContent = ad; c.textContent = sayi(p); if (ben) l.className = 'ben'; l.append(a, b, c); return l; };
function skorCiz() {
  if (!$('skorlar').open) return; const s = skor, bos = s.durum === 'hazir' && !s.liste.length;
  $('skorDurum').textContent = { yok: 'Ortak tablo burada açılamıyor. Koşuların bu cihazda saklanıyor.', bekle: 'Ortak tablo yükleniyor.', gec: 'Ortak tabloya henüz ulaşılamadı, denemeye devam ediyorum.', hata: 'Ortak tablo şu an açılamıyor. Koşuların bu cihazda saklanıyor.' }[s.durum] || (s.gonderilemedi ? 'Skorun gönderilemedi. Tabloyu görebilirsin ama yazma iznin olmayabilir.' : !s.yazar ? 'Tabloyu görebilirsin, skor göndermek için oyunun sahibinin sana katkı izni vermesi gerekiyor.' : bos ? 'Tablo boş. Rumuzunu kaydet ve ilk skoru sen bırak.' : kayit.rumuz ? 'Rekor kırdıkça satırın güncellenir.' : 'Rumuzunu kaydedersen rekorun tabloya eklenir ve oyunu açanlar görür.');
  $('katil').hidden = !(s.durum === 'hazir' && s.yazar); $('skorListe').replaceChildren(...(s.durum === 'hazir' ? s.liste.map((x, i) => satir(i + 1, x.ad, x.p, x.ben)) : []));
  $('yerelBaslik').hidden = !kayit.kosular.length; $('yerelListe').replaceChildren(...kayit.kosular.map((x, i) => satir(i + 1, `${sayi(x.m)} m, ${ZORLUK[x.z]?.ad || 'Normal'}${x.g ? ', Tilki Gözü' : ''}`, x.p)));
}
function skorAc() { $('rumuz').value = kayit.rumuz; gunCiz(); pencereAc('skorlar'); skorCiz(); }
$('katil').addEventListener('submit', e => { e.preventDefault(); const ad = $('rumuz').value.replace(/\s+/g, ' ').trim().slice(0, 16); if (!ad) { $('rumuz').focus(); return; } kayit.rumuz = ad; sakla(); cal('tik'); if (!kayit.rekor) $('skorDurum').textContent = 'Rumuzun kaydedildi. İlk koşunun skoru tabloya eklenecek.'; else skor.gonder(ad, kayit.rekor, kayit.rekorM).then(ok => ok && skorCiz()); });

// ------------------------------------------------------------------ ayarlar
function ayarCiz() { for (const r of $('ayarlar').querySelectorAll('[type=radio]')) r.checked = String(kayit[r.name]) === r.value; $('sesAcik').checked = kayit.ses; $('mevsimSec').value = kayit.mevsim; $('muzikAc').checked = kayit.muzik; $('titresim').checked = kayit.titresim; const z = ZORLUK[kayit.zorluk]; $('zorlukNot').textContent = (kayit.zorluk === 'normal' ? 'Standart hız ve puan.' : `Hız %${Math.round(z.hiz * 100)}, puan %${Math.round(z.puan * 100)}.`) + (ekran === 'dur' ? ' Sıradaki koşuda geçerli olur.' : ''); }
$('mod').addEventListener('change', e => { kayit.mod = e.target.value; sakla(); sesAc(); cal('tik'); modCiz(); S.oyna(kayit.mod === 'goz' ? 'El_Sallama' : 'Sevinme', .25); });
$('ayarlar').addEventListener('change', e => { const t = e.target; if (t.type === 'radio') kayit[t.name] = t.name === 'hassas' ? +t.value : t.value; else if (t.id === 'mevsimSec') S.mevsimSec = kayit.mevsim = +t.value; else if (t.id === 'sesAcik') { kayit.ses = t.checked; sesYaz(); } else if (t.id === 'muzikAc') kayit.muzik = t.checked; else { kayit.titresim = t.checked; titre(30); } if (t.name === 'goruntu') S.kaliteSec(kayit.goruntu); sesAc(); cal('tik'); sakla(); ayarCiz(); });
// Günün koşusu: herkese aynı parkur ve aynı şartlar (Normal zorluk, güçlendirme ve çarpan yok, devam hakkı yok). Bugünün en iyisi saklanır.
const bugun = () => kayit.gunKosu?.t === gunAdi() ? kayit.gunKosu : null;
function gunCiz() { meydanCiz(); const K = bugun(); $('gunNot').textContent = K ? `En iyin ${sayi(K.p)}` : gunYaz(gunAdi()); $('gunBolum').hidden = !K; if (K) $('gunOzet').textContent = `${gunYaz(K.t)}: ${sayi(K.p)} puan, ${sayi(K.m)} metre, ${K.n} deneme`; }
const gunBasla = M => { const g = M?.t || gunAdi(); basla(gunTohum(g), g, M || (meydan?.t === g ? meydan : null)); };
// Meydan okuma: arkadaşın bağlantısındaki skor, onun koştuğu günün parkurunda bayrak olur.
let meydan = null; const meydanAl = () => { meydan = meydanOku(location.hash, gunAdi()); if (ekran === 'menu') meydanCiz(); };
function meydanCiz() { const M = meydan; $('meydanOyna').hidden = !M; if (!M) return; $('meydanAd').textContent = `${M.ad} seni yarışa çağırıyor`; $('meydanNot').textContent = `${M.t === gunAdi() ? 'Bugünün' : gunYaz(M.t)} parkurunda ${sayi(M.m)} m, ${sayi(M.p)} puan`; }
function hedefCiz() { const M = O.meydan; if (!M) return; const k = Math.ceil(M.m - O.p.d); if (k > 0) yaz('hedef', `${M.ad}: ${sayi(k)} m kaldı`); else if (!O.gecti) { O.gecti = true; yaz('hedef', `${M.ad} geride`); $('hedef').className = 'gecti'; duyur(`${M.ad} geride kaldı!`, 2400); S.konfeti(O.p); cal('gorev'); titre(80); } }
function meydanSonuc(p) { const M = O.meydan, e = $('meydanSonuc'); e.hidden = !M; if (!M) return false; const f = p - M.p; e.textContent = f > 0 ? `${M.ad} geçildi: ${sayi(f)} puan öndesin` : f ? `${M.ad} ${sayi(-f)} puan önde` : `${M.ad} ile berabere`; return f > 0; }
let kartBlob = null, kartK = null, kartUrl = '';
async function kartAc() {
  const K = kartK = { ...(O.gun && kayit.gunKosu?.t === O.gun ? kayit.gunKosu : bugun()) }; if (!K.t) return; $('kartAd').value = kayit.rumuz; kartBlob = null; $('kartPaylas').disabled = true; $('kartPaylas').textContent = paylasir() ? 'Paylaş' : 'Kartı indir'; $('kartDurum').textContent = 'Kart hazırlanıyor'; $('kartResim').hidden = true; if (!$('kartPen').open) pencereAc('kartPen');
  try { await new Promise(r => setTimeout(r, 60)); const c = await kartCiz(K, S.portre(), kayit.rumuz); kartBlob = await new Promise(r => c.toBlob(r, 'image/png')); if (!kartBlob) throw new Error('kart'); URL.revokeObjectURL(kartUrl); $('kartResim').src = kartUrl = URL.createObjectURL(kartBlob); $('kartResim').alt = `Skor kartı: ${sayi(K.p)} puan, ${sayi(K.m)} metre`; $('kartResim').hidden = false; $('kartPaylas').disabled = false; $('kartDurum').textContent = 'Bağlantını açan, yolda bayrağını görür.'; }
  catch (e) { console.error(e); $('kartDurum').textContent = 'Kart hazırlanamadı. Kapatıp yeniden dene.'; }
}
const rekorAd = () => (O.goz ? 'rekorGoz' : 'rekor'), modCiz = () => { for (const r of document.querySelectorAll('[name=mod]')) r.checked = r.value === kayit.mod; $('rekor').textContent = sayi(kayit.mod === 'goz' ? kayit.rekorGoz : kayit.rekor); gunCiz(); };
const pencereAc = i => { $(i).showModal(); $(i).scrollTop = 0; };
const titre = n => { if (kayit.titresim) navigator.vibrate?.(n); };

// ------------------------------------------------------------------ akış
const az = matchMedia('(prefers-reduced-motion:reduce)').matches;
let eklenen = 0;                      // bu koşuda keseye aktarılmış alev
let yavas = 0, S, O = new Oyun(7), ekran = 'yukle', birikim = 0, son = 0, canlanma = 0, uyariT;
const git = e => { ekran = e; document.body.dataset.ekran = e; };
function duyur(y, sure = 1700) { const u = $('uyari'); u.textContent = y; u.classList.toggle('uzun', y.length > 24); u.classList.add('gor'); clearTimeout(uyariT); uyariT = setTimeout(() => u.classList.remove('gor'), sure); }
function menu() { ozelBak(); if (stant.acik) { stantEkran(); return; } muzik(false); dersKapat(); O = new Oyun(7); S.temizle(); dostHazir = false; S.dostMenu = false; $('dostNot').hidden = true; modCiz(); git('menu'); S.oyna('El_Sallama', .2); $('oyna').focus({ preventScroll: true }); }
// Özel gün: süsler o gün asılır, günün ilk biten koşusu kostümü açar.
let ozel = null;
function ozelBak(ad = ozelGun(gunAdi())) { ozel = ad; S.ozelKur(ad); const q = ad && OZEL[ad], e = $('ozelNot'); e.hidden = !q || kayit.kostum.includes(q.kostum); if (q) e.textContent = `${q.ad}: bir koşu bitir, ${KOSTUM[q.kostum].ad} senin`; }
function ozelOdul() { const q = ozel && OZEL[ozel]; if (!q || stant.acik || kayit.kostum.includes(q.kostum)) return ''; kayit.kostum.push(q.kostum); return `Yeni kostüm: ${KOSTUM[q.kostum].ad}`; }
function basla(tohum, gun, M) { sesAc(); muzikBolge(0, true); muzik(kayit.muzik); dersKapat(); document.activeElement?.blur?.(); O = new Oyun(Number.isInteger(tohum) ? tohum : Date.now(), gun ? {} : kayit.seviye, gun ? 'normal' : kayit.zorluk, { kapisma: !gun }); O.stant = null; O.gun = gun || null; O.gunluk = gun === gunAdi(); O.meydan = M || null; $('hedef').hidden = !M; $('hedef').className = ''; if (M) S.bayrakYaz(M.ad, `${sayi(M.m)} m`); document.body.removeAttribute('data-kapisma'); O.carpan = gun ? 1 : kayit.carpan; O.goz = S.gozMod = kayit.mod === 'goz'; document.body.toggleAttribute('data-goz', O.goz); sayilan = {}; eklenen = 0; canlanma = 0; birikim = 0; geri = 0; yavas = 0; $('geri').className = ''; S.temizle(); S.dostMenu = false; if (dostHazir && !gun) { dostHazir = false; const bu = O; setTimeout(() => O === bu && O.dostCagir(), 1300); } S.gecis = 1.1; S.oyna('Kosu', .3); $('uyari').classList.remove('gor'); git('kos'); bolge = 0; mevsim = S.mevsimAl(O); $('yonler').className = ''; $('esyaKart').classList.remove('gor'); hazirlikCiz(); { const bu = O; setTimeout(() => O === bu && ekran === 'kos' && duyur(M ? `${M.ad} ile yarış başladı` : gun ? 'Günün koşusu: bugün herkes bu parkurda' : BOLGE[0], gun ? 2600 : 1700), 900); } if (!kayit.anlatildi) { kayit.anlatildi = true; sakla(); } }
// ------------------------------------------------------------------ alıştırma koşusu
const DOKUN = matchMedia('(pointer:coarse)').matches, YAN = 'M15 15 6 24l9 9M33 15l9 9-9 9M7 24h34', YUK = 'M12 22 24 9l12 13M24 11v29', ASA = 'M12 26l12 13 12-13M24 37V8', SAG = 'M27 11l14 13-14 13M39 24H7';
const DERS = { yana: ['Yana geç', YAN, 'yan', 'Sola ya da sağa kaydır, tramın yanından geç.', 'Sol ya da sağ oka bas, tramın yanından geç.'], zipla: ['Zıpla', YUK, 'yukari', 'Engele yaklaşınca yukarı kaydır.', 'Engele yaklaşınca yukarı oka bas.'], egil: ['Dört ayak koş', ASA, 'asagi', 'Aşağı kaydır, tabelanın altından geç.', 'Aşağı oka bas, tabelanın altından geç.'], uc: ['Kuyruğunla uç', YUK, 'yukari', 'Zıpla, havadayken bir daha yukarı kaydır.', 'Zıpla, havadayken yukarı oka bir daha bas.'], don: ['Köşeyi dön', SAG, 'yan', 'Köşeye gelince sağa kaydır.', 'Köşeye gelince sağ oka bas.'], halat: ['Halata tutun', YUK, 'yukari', 'Yol biterken yukarı kaydır.', 'Yol biterken yukarı oka bas.'], atla: ['Halattan halata atla', YAN, 'yan', 'Halattayken yana kaydır.', 'Halattayken yan oklardan birine bas.'] };
let dersSonra = null;
function dersKapat() { document.body.removeAttribute('data-ders'); }
function dersCiz(oldu) { const L = O.dersler[O.ders], D = L && DERS[L.ad]; $('dersNokta').replaceChildren(...O.dersler.map((_, i) => { const e = document.createElement('i'); e.className = i < O.ders ? 'tamam' : i === O.ders ? 'simdi' : ''; return e; })); $('ders').className = oldu || !L ? 'oldu' : ''; if (oldu) setTimeout(() => $('ders').className = O.dersler && !O.dersler[O.ders] ? 'oldu' : '', 500);
  $('dersAd').textContent = D ? D[0] : 'Hazırsın!'; $('dersNot').textContent = D ? D[DOKUN ? 3 : 4] : 'Şimdi gerçek koşu başlıyor.'; $('dersOk').firstElementChild.setAttribute('d', D ? D[1] : 'M9 25l10 10 20-22'); $('dersOk').setAttribute('class', D ? D[2] : ''); }
/** Kısa alıştırma parkuru; bitince ya da geçilince sonra() çalışır. Puan, görev ve kayıt işlemez. */
function dersBasla(sonra) {
  basla(1); dersSonra = sonra; O = new Alistirma(); O.goz = S.gozMod; O.carpan = 1; kayit.anlatildi = true; sakla(); document.body.dataset.ders = ''; dersCiz();
}
function dersBitir() { const f = dersSonra; dersSonra = null; gecisle(f || menu); }
function dersOlay(ad) {
  if (ad === 'ders') dersCiz(true); else if (ad === 'dersbitti') { S.konfeti(O.p); titre(80); const bu = O; if (!dersSonra) $('dersNot').textContent = 'Bütün hareketleri yaptın.'; setTimeout(() => O === bu && ekran === 'kos' && dersBitir(), 1500); }
  else if (ad === 'derstekrar') { titre(60); $('dersNot').textContent = 'Olmadı, bir daha dene.'; const bu = O; gecisle(() => { if (O !== bu) return; O.geriAl(); S.temizle(); S.gecis = .4; dersCiz(); }); }
}
// ------------------------------------------------------------------ stant
// Gün sabah 5'te değişir, gece yarısını geçen etkinliğin tablosu silinmesin.
const stGun = () => { const t = new Date(Date.now() - 5 * 36e5); return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`; };
const stListe = () => { const g = stGun(); if (stant.gun !== g) { stant.gun = g; stant.liste = []; stSakla(); } return stant.liste; }, ayni = (a, b) => a.toLocaleLowerCase('tr') === b.toLocaleLowerCase('tr');
let yedek = null, gosteri = new Gosteri(), bosta = 0, kilitUyku = null;
/** Her oyuncu temiz bir kayıtla başlar; cihazın sahibinin görünüş ve ses ayarları kalır. */
const stSifirla = () => { const k = {}; for (const a of ['ses', 'muzik', 'titresim', 'hassas', 'goruntu', 'mevsim', 'giyilen']) k[a] = kayit[a]; Object.assign(kayit, structuredClone(VARSAYILAN), k, { anlatildi: true }); };
const uyanik = async () => { if (stant.acik && !document.hidden) try { kilitUyku = await navigator.wakeLock?.request('screen'); } catch { /* cihaz izin vermiyor */ } };
function stantYazi() { const s = stant.acik; document.body.toggleAttribute('data-stant', s); $('tekrar').textContent = s ? 'Bir daha koş' : 'Tekrar koş'; $('menuye').textContent = s ? 'Sıradaki oyuncu' : 'Ana menü'; $('birak').textContent = s ? 'Koşuyu bırak' : 'Ana menü'; $('stGeri').textContent = ''; }
function stantGir() { if (!stant.acik || !yedek) { yedek = structuredClone(kayit); stant.acik = true; stSakla(); } uyanik(); stantYazi(); stantEkran(); }
function stantCik() { stant.acik = false; stSakla(); if (yedek) Object.assign(kayit, yedek); yedek = null; kilitUyku?.release?.().catch(() => {}); kilitUyku = null; if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); stantYazi(); sesYaz(); menu(); }
function stantEkran() {
  muzik(false); dersKapat(); document.querySelectorAll('dialog[open]').forEach(p => p.close()); stSifirla(); $('stAd').value = ''; $('stNot').textContent = ''; $('stAd').blur(); bosta = 0;
  gosteriBasla(); stTabloCiz(); git('stant');
}
function gosteriBasla() { O = new Oyun(Date.now(), {}, 'normal', { kapisma: true }); O.stant = null; O.goz = S.gozMod = false; document.body.removeAttribute('data-goz'); gosteri = new Gosteri(); birikim = 0; S.temizle(); S.dostMenu = false; S.gecis = 1.1; S.oyna('Kosu', .3); }
function stTabloCiz() { const L = stListe(); $('stListe').replaceChildren(...L.slice(0, 8).map((x, i) => satir(i + 1, x.ad, x.p))); $('stBos').hidden = !!L.length; }
const stAdAl = () => { const ad = adTemiz($('stAd').value); if (!ad) { $('stNot').textContent = 'Önce adını yaz.'; $('stAd').focus(); } return ad; };
function stantBasla(ad) { stSifirla(); basla(gunTohum(stGun() + ' stant')); O.stant = ad; O.kalan = stant.sure || Infinity; $('hedef').hidden = !stant.sure; }
/** Aynı adın yalnız en iyi skoru kalır. Sırasını verir. */
function stantYaz(ad, p, m) { const L = stListe(), e = L.find(x => ayni(x.ad, ad)); if (!e) L.push({ ad, p, m }); else if (p > e.p) Object.assign(e, { p, m }); L.sort((a, b) => b.p - a.p); L.splice(200); stSakla(); return L.findIndex(x => ayni(x.ad, ad)) + 1; }
function stantHud(dt) { if (!O.stant || !stant.sure || O.bitti) return; O.kalan -= dt; const k = Math.max(0, Math.ceil(O.kalan)); yaz('hedef', `Kalan ${k / 60 | 0}:${String(k % 60).padStart(2, '0')}`); $('hedef').className = k <= 10 ? 'gecti' : ''; if (O.kalan <= 0 && O.p.yerde && !(O.p.kay > 0)) { O.bitti = 'sure'; cal('gorev'); bitir(); } }
/** Kimse dokunmazsa ekran sıradaki oyuncuya hazırlanır. */
function stantBosta() {
  if (!stant.acik) return; bosta++; const s = ekran === 'bitti' ? 25 : ekran === 'dur' || (ekran === 'kos' && O.dersler) ? 45 : ekran === 'stant' && ($('stAd').value || $('stantPen').open) ? 60 : 0; $('stGeri').textContent = ekran === 'bitti' && bosta >= 10 ? `${Math.max(1, s - bosta)} sn sonra sıradaki oyuncuya geçer` : '';
  if (s && bosta >= s) { bosta = 0; if (ekran === 'stant') { $('stantPen').close(); $('stAd').value = ''; $('stNot').textContent = ''; $('stAd').blur(); } else gecisle(stantEkran); }
}
for (const k of ['pointerdown', 'keydown', 'input']) addEventListener(k, () => bosta = 0, true); setInterval(stantBosta, 1000); document.addEventListener('visibilitychange', uyanik);
function stYonCiz() {
  const L = stListe(); for (const r of document.querySelectorAll('[name=stSure]')) r.checked = +r.value === stant.sure; $('stYonBos').hidden = !!L.length; $('stTemizle').hidden = !L.length; $('stTemizle').textContent = 'Tabloyu temizle'; $('stTemizle').emin = false;
  $('stYonListe').replaceChildren(...L.map(x => { const l = document.createElement('li'), a = document.createElement('span'), n = document.createElement('small'), b = document.createElement('button'); a.textContent = x.ad; n.textContent = `${sayi(x.p)} puan, ${sayi(x.m)} metre`; b.textContent = 'Sil'; b.setAttribute('aria-label', `${x.ad} satırını sil`); b.onclick = () => { stant.liste = stant.liste.filter(q => q !== x); stSakla(); stYonCiz(); stTabloCiz(); }; l.append(a, n, b); return l; }));
}
function durdur() { if (ekran === 'kos' && !O.bitti) { geri = 0; $('geri').className = ''; git('dur'); muzik(false); $('surdur').focus({ preventScroll: true }); } }
function surdur() { if (ekran !== 'dur') return; document.activeElement?.blur?.(); git('kos'); O.p.koruma = Math.max(O.p.koruma, .8); sayimBasla(); }
// Duraklatmadan ve canlanmadan sonra 3, 2, 1 sayılır; oyuncu hazır olunca koşu sürer.
let geri = 0, geriN = 0;
function sayimBasla() { geri = 1.8; geriN = 0; }
function say(dt) { geri -= dt; const n = Math.ceil(geri / .6), e = $('geri'); if (geri <= 0) { geri = 0; e.className = ''; muzik(kayit.muzik); return; } if (n !== geriN) { geriN = n; e.textContent = n; e.className = ''; void e.offsetWidth; e.className = 'gor'; cal('tik'); } }
// Ekranlar arasında daralan ve açılan perde
let geciyor = false;
function gecisle(f) { if (az) return f(); if (geciyor) return; geciyor = true; const g = $('gecis'); g.className = 'kapa'; setTimeout(() => { try { f(); } finally { g.className = 'ac'; geciyor = false; setTimeout(() => { if (!geciyor) g.className = ''; }, 440); } }, 240); }
/** Bitiş kartındaki puan sıfırdan sayarak çıkar. */
function puanSay(p) { const e = $('sonPuan'), bu = O; if (az) { e.textContent = sayi(p); return; } const t0 = performance.now() + 250, adim = t => { if (O !== bu) return; const u = Math.min(1, Math.max(0, (t - t0) / 800)); e.textContent = sayi(p * (1 - (1 - u) ** 3)); if (u < 1) requestAnimationFrame(adim); }; requestAnimationFrame(adim); }
function rekorYaz(p) {
  const m = Math.floor(O.p.d); if (O.gun && !O.gunluk) return;   // başka bir günün parkuru kayda geçmez
  if (O.gun) { const e = kayit.gunKosu?.t === O.gun ? kayit.gunKosu : { t: O.gun, p: -1, n: 0 }; if (kayit.gunKosu && kayit.gunKosu.t > O.gun) return; if (!O.sayildi) { O.sayildi = true; e.n++; } if (p > e.p) Object.assign(e, { p, m, a: O.toplanan, g: O.goz ? 1 : 0 }); kayit.gunKosu = e; return; }   // günün koşusu kendi en iyisini tutar, genel rekora karışmaz
  if (p > 0) { if (O.satir) kayit.kosular = kayit.kosular.filter(x => x.t !== O.satir); O.satir = Date.now(); kayit.kosular = [...kayit.kosular, { p, m, z: kayit.zorluk, t: O.satir, ...(O.goz && { g: 1 }) }].sort((a, b) => b.p - a.p).slice(0, 5); }
  if (O.goz) { kayit.rekorGoz = Math.max(kayit.rekorGoz, p); return; }   // iki modun rekoru ayrı durur
  if (p > kayit.rekor) { kayit.rekor = p; kayit.rekorM = m; skor.gonder(kayit.rumuz, p, m); }
}
function bitir() {
  muzik(false); if (!O.stant) gorevIsle(); kayit.kese += O.toplanan - eklenen; eklenen = O.toplanan; const p = Math.floor(O.puan), G = O.gun, eskiG = kayit.gunKosu?.t === G ? kayit.gunKosu.p : -1, yeni = !(G && !O.gunluk) && p > (G ? Math.max(0, eskiG) : kayit[rekorAd()]); const odulY = ozelOdul(); if (!O.stant) rekorYaz(p); sakla(); const sira = O.stant ? stantYaz(O.stant, p, Math.floor(O.p.d)) : 0; const enIyi = G ? (O.gunluk ? kayit.gunKosu.p : 0) : kayit[rekorAd()];
  $('bittiBaslik').textContent = { sure: 'Süre doldu!', dron: 'Yakalandın!', ucurum: 'Halatı kaçırdın!', duvar: 'Köşeyi kaçırdın!' }[O.bitti] || 'Çarptın!'; $('sonPuan').textContent = az ? sayi(p) : '0'; $('sonRekor').textContent = (G ? 'Bugünkü en iyin ' : 'Rekorun ') + sayi(enIyi); $('yeniRekor').textContent = G ? 'Bugünkü en iyin bu' : 'Yeni rekor'; $('gunEtiket').hidden = !G; $('kartAc').hidden = !O.gunluk; const gecti = meydanSonuc(p); if (G) $('gunEtiket').textContent = 'Günün koşusu, ' + gunYaz(G); $('sonRekor').hidden = yeni || (!!G && !O.gunluk); $('yeniRekor').hidden = !yeni; if (sira) { $('sonRekor').hidden = false; $('sonRekor').textContent = `${O.stant}, bugün ${sira}. sıradasın`; $('yeniRekor').textContent = 'Bugünün birincisi'; $('yeniRekor').hidden = sira > 1 || p < stListe()[0].p; } $('odulSatir').hidden = !odulY; $('odulSatir').textContent = odulY;
  $('sonMesafe').textContent = sayi(O.p.d) + ' m'; $('sonAlev').textContent = sayi(O.toplanan); $('sonUye').textContent = '+' + sayi(O.yeniUye || 0);
  const f = 100 * 2 ** canlanma, c = $('canlan'); c.hidden = !!G || !!O.stant || kayit.kese < f; c.textContent = `${sayi(f)} alevle devam et`; c.dataset.f = f;
  const bu = O; $('yonler').className = ''; S.oyna(O.bitti === 'ucurum' ? 'Zipla' : O.bitti === 'sure' ? 'Sevinme' : 'Carpma', .06); setTimeout(() => { if (O === bu && O.bitti) { git('bitti'); puanSay(p); $('tekrar').focus({ preventScroll: true }); if ((yeni || gecti || sira === 1 || odulY) && O.bitti !== 'ucurum') setTimeout(() => { if (O === bu && ekran === 'bitti') { S.oyna('Sevinme', .3); S.konfeti(O.p); cal('gorev'); } }, 500); } }, 1100); yavas = .5;
}
function canlan() { const f = +$('canlan').dataset.f; if (kayit.kese < f || !O.bitti) return; kayit.kese -= f; canlanma++; sakla(); O.devam(); S.temizle(); S.gecis = .6; S.oyna('Kosu', .2); git('kos'); sayimBasla(); }

function olaylar() {
  const p = O.p;
  for (const [ad, v] of O.olay) {
    cal(ad); if (O.dersler && /^ders/.test(ad)) { dersOlay(ad); continue; }
    if (ad === 'alev') { if (O.arena?.durum === 1) S.dronaAt(p); S.alevUc(v, p.d); S.sac(2, p.x, p.y + 1, -.3, '#ffb347', 5, .09, .35); }
    else if (ad === 'indi') S.sac(5, p.x, p.y + .1, 0, '#e9dcc6', 3, .1, .35);
    else if (ad === 'guc') { S.patla(p.x, p.y + 1, -.2, '#ffd34d', 2.4); duyur(GUC[v].ad); S.sac(18, p.x, p.y + 1, 0, '#ffd34d', 8, .14, .6); }
    else if (ad === 'esya') { S.patla(p.x, p.y + 1, -.2, '#ffd34d', 2); S.sac(22, p.x, p.y + 1, -.2, '#ffd34d', 8, .13, .7); esyaBul(v); titre(30); }
    else if (ad === 'mal') { S.patla(p.x, p.y + 1, -.2, '#ff9a2e', 2); S.sac(16, p.x, p.y + 1, -.2, '#ff9a2e', 7, .12, .6); hazirlikCiz(); duyur(O.eksik.length ? `${MALZEME[v]} hazır` : 'Hazırlık tamam!', 1300); titre(25); }
    else if (ad === 'etkinlik') { S.konfeti(p); S.h.numaraYap('burgu', .6); etkinlikYap(); titre(80); }
    else if (ad === 'dondu') { S.sac(10, p.x, p.y + .1, .2, '#e9dcc6', 5, .13, .4); titre(20); }
    else if (ad === 'ip') { titre(25); anlat('ip', DOK ? 'Yana kaydır, halattan halata atla' : 'Yan oklarla halattan halata atla'); }
    else if (ad === 'ipkon') { S.sac(6, p.x, p.y + 2.1, 0, '#ffd34d', 4, .08, .3); titre(18); }
    else if (ad === 'heli') { S.patla(p.x, p.y + 1, .3, '#36e3b4', 2.6, .45); S.sac(14, p.x, p.y + .3, .2, '#dffcf3', 7, .11, .45); titre(40); }
    else if (ad === 'kuyruk') anlat('kuyruk', 'Kuyruk hazır: havadayken bir daha zıpla');
    else if (ad === 'kapisma') { document.body.dataset.kapisma = ''; anlatDron(); titre(60); }
    else if (ad === 'dronvur') { S.dronDustu(); S.sars = .5; duyur('Dron düştü! +25 alev', 2200); S.h.numaraYap('burgu', .6); titre(120); document.body.removeAttribute('data-kapisma'); }
    else if (ad === 'dronkacti') { duyur('Dron kaçtı, sıradakinde düşür', 1900); document.body.removeAttribute('data-kapisma'); }
    else if (ad === 'tokez' && O.dersler) { S.sars = .5; S.h.sendele = 1; titre(40); }
    else if (ad === 'tokez') { S.sars = .8; S.h.sendele = 1; duyur('Dron ve robot köpek peşinde!'); S.sac(8, p.x, p.y + .9, 0, '#ffd34d', 6, .12); titre(60); }
    else if (ad === 'kir' || ad === 'kalkankir') { S.sars = .7; S.patla(p.x, p.y + 1, -.6, ad === 'kir' ? '#ffffff' : '#7fd8ff', 3, .45); S.sac(26, p.x, p.y + 1, -1, v?.tip === 'kiris' ? '#0d8f8c' : '#e8324f', 11, .2, .7); }
    else if (ad === 'dost') { S.patla(p.x, p.y + .6, -.2, '#3dffcf', 3.4, .5); S.sac(26, p.x, p.y + .6, 0, '#3dffcf', 8, .13, .7); S.h.numaraYap('takla', .6); duyur('Robot köpek senin tarafında!', 2200); titre(90); }
    else if (ad === 'bitti') { S.sars = 1; S.sac(16, p.x, p.y + 1.6, -.3, '#ffd34d', 7, .15, .8); titre(160); bitir(); }
  }
  O.olay.length = 0;
}
/** Gösteride yalnız görüntü işlenir: ses, yazı ve kayıt yoktur. */
function gosteriOlay() {
  const p = O.p; for (const [ad, v] of O.olay) { if (ad === 'alev') { if (O.arena?.durum === 1) S.dronaAt(p); S.alevUc(v, p.d); } else if (ad === 'dronvur') { S.dronDustu(); S.h.numaraYap('burgu', .6); } else if (ad === 'guc' || ad === 'esya' || ad === 'mal') { S.patla(p.x, p.y + 1, -.2, '#ffd34d', 2); S.sac(14, p.x, p.y + 1, 0, '#ffd34d', 7, .12, .6); } else if (ad === 'heli') S.patla(p.x, p.y + 1, .3, '#36e3b4', 2.6, .45); else if (ad === 'etkinlik') S.konfeti(p); else if (ad === 'kir') S.sac(20, p.x, p.y + 1, -1, '#e8324f', 10, .18, .6); }
  O.olay.length = 0; if (O.bitti && !geciyor) gecisle(() => ekran === 'stant' && gosteriBasla());
}
const gucEl = {};
const GOSTER = { dost: { ad: 'Robot dost', sure: DOST_SURE }, ...GUC }; delete GOSTER.heli;   // onun kendi göstergesi var
for (const k in GOSTER) { const e = document.createElement('div'); e.className = 'guc'; e.hidden = true; e.innerHTML = `${GOSTER[k].ad}<div><i></i></div>`; $('gucler').append(e); gucEl[k] = [e, e.querySelector('i')]; }
let binler = 0, hudT = 0, bolge = 0, mevsim = 0; const yazi = {};
/** Yeni hareketleri ilk üç seferde kısaca anlatır. */
const anlatDron = () => { const n = kayit.ipucu.dron || 0; kayit.ipucu.dron = n + 1; duyur(n < 3 ? 'Kırmızı şeritten kaç, alevleri topla!' : 'Dron geldi!', n < 3 ? 2600 : 1500); };
const anlat = (ad, y, ms = 2400) => { const n = kayit.ipucu[ad] || 0; if (n < 3) { kayit.ipucu[ad] = n + 1; duyur(y, ms); } };
const DOK = matchMedia('(pointer:coarse)').matches; let kuyrukT = 0;
const yaz = (i, v) => { if (yazi[i] === v) return false; $(i).textContent = yazi[i] = v; return true; };   // yalnız değişince DOM'a dokunur
function hud(dt) {
  if ((hudT += dt) < .08) return; hudT = 0; if (O.dersler) { muzikBolge(O.bacak[O.p.kol]?.b || 0); return; } if (!O.stant) gorevIsle(); hedefCiz(); if (O.arena?.durum === 1) $('dronBar').style.transform = `scaleX(${Math.max(0, O.arena.can / O.arena.top).toFixed(3)})`; const B = O.bacak[O.p.kol]; if (B && B.no !== bolge) { const e = O.bacak[bolge]; bolge = B.no; muzikBolge(B.b); const m = S.mevsimAl(O), ms = m !== mevsim ? MEVSIM[m] : ''; mevsim = m; const y = [B.b !== e?.b ? BOLGE[B.b] : '', ms].filter(Boolean).join(', '); if (y) duyur(y, 2200); }
  yonCiz(B);
  { const k = O.p.heli > 0 ? O.p.heli / (GUC.heli.sure * (1 + .2 * (O.seviye.heli || 0))) : O.p.kuy, e = $('kuyrukluk'); $('kuyrukBar').style.transform = `scaleX(${k.toFixed(2)})`; e.className = O.p.heli > 0 ? 'ucuyor' : k >= 1 ? 'hazir' : ''; }
  yaz('puan', sayi(O.puan)); const bin = O.puan / 5000 | 0; if (bin !== binler) { if (bin > binler) { const e = $('puan'); e.classList.remove('bin'); void e.offsetWidth; e.classList.add('bin'); } binler = bin; } if (yaz('alevSay', sayi(O.toplanan)) && O.toplanan) { const k = $('keselik'); k.classList.remove('zip'); void k.offsetWidth; k.classList.add('zip'); } yaz('kat', '×' + O.carpan * (O.sure.ikikat > 0 ? 2 : 1));
  for (const k in gucEl) { const [e, i] = gucEl[k], v = O.sure[k]; e.hidden = v <= 0; i.style.transform = `scaleX(${v / (GOSTER[k].sure * (1 + .2 * (O.seviye[k] || 0)))})`; }
}
const ODUL = { alev: 'bol alev', esya: 'koleksiyon eşyası' };
/** Köşe, kavşak ve uçurum yaklaşırken ne yapılacağını gösterir. */
function yonCiz(B) {
  const y = $('yonler'), v = O.hiz(O.p.d), k = B ? B.K - O.p.d : 999, i = B?.ip ? B.ip.s0 - O.p.d : 999; let c = '';
  if (O.p.roket > 0 || !B) c = ''; else if (i > -2 && i < v * 1.5) c = 'atla'; else if (k > -3 && k < v * (B.yon ? 1.7 : 2.6) && !O.p.ip) c = B.yon ? B.yon < 0 ? 'sol' : 'sag' : 'iki'; if (c && O.p.donus) c += ' secti' + (O.p.donus < 0 ? 'Sol' : 'Sag'); if (c && k < O.donusPay(O.p.d)) c += ' simdi';
  if (c.startsWith('iki')) { yaz('solAd', BOLGE[B.sec[0]]); yaz('sagAd', BOLGE[B.sec[1]]); yaz('solOdul', ODUL[B.odul2[0]]); yaz('sagOdul', ODUL[B.odul2[1]]); } else if (c && c !== 'atla') { for (const n of ['solAd', 'sagAd', 'solOdul', 'sagOdul']) yaz(n, ''); } if (y.className !== c) y.className = c;
}
const ADIM = 1 / 120, onceki = { d: 0, x: 0, y: 0, kol: 0 }, asil = { d: 0, x: 0, y: 0 };
const kopya = (a, p) => { a.d = p.d; a.x = p.x; a.y = p.y; a.kol = p.kol; };
function kare(t) {
  requestAnimationFrame(kare); const dt = Math.min((t - son) / 1000 || 0, .1); son = t; let ciz = dt;
  if (ekran === 'kos') { if (geri > 0) say(dt); else { birikim += dt; while (birikim >= ADIM) { kopya(onceki, O.p); O.adim(ADIM); birikim -= ADIM; } olaylar(); if (O.p.heli > 0 && (kuyrukT -= dt) <= 0) { kuyrukT = .075; cal('pervane'); } } if (geri <= 0) stantHud(dt); hud(dt); }
  else if (ekran === 'stant') { birikim += dt; while (birikim >= ADIM) { kopya(onceki, O.p); gosteri.adim(O); O.adim(ADIM); birikim -= ADIM; } gosteriOlay(); }
  if (yavas > 0) { yavas -= dt; if (!az) ciz = dt * (.22 + .78 * Math.max(0, 1 - yavas / .5) ** 2); }   // çarpma anı ağır çekim
  const durum = O.bitti && ekran !== 'menu' ? 'bitti' : ekran === 'kos' && geri > 0 ? 'dur' : ekran === 'stant' ? 'kos' : ekran, p = O.p;
  if (durum !== 'kos' || onceki.kol !== p.kol || Math.abs(p.d - onceki.d) > 1) { S.ciz(ciz, O, durum); return; }
  // Fizik saniyede 120 adımdır; çizim iki adımın arasını gösterir, hareket her ekranda pürüzsüz akar.
  kopya(asil, p); const u = birikim / ADIM; for (const k of ['d', 'x', 'y']) p[k] = onceki[k] + (asil[k] - onceki[k]) * u;
  try { S.ciz(ciz, O, durum); } finally { p.d = asil.d; p.x = asil.x; p.y = asil.y; }
}

// ------------------------------------------------------------------ girdi
const TUS = { ArrowLeft: 'sol', KeyA: 'sol', ArrowRight: 'sag', KeyD: 'sag', ArrowUp: 'yukari', KeyW: 'yukari', Space: 'yukari', ArrowDown: 'asagi', KeyS: 'asagi' };
addEventListener('keydown', e => {
  if (document.querySelector('dialog[open]')) return;
  if (e.code === 'KeyP' || e.code === 'Escape') { ekran === 'kos' ? durdur() : surdur(); return; }
  const kd = e.repeat ? 0 : { ArrowUp: 'yukari', ArrowDown: 'asagi', ArrowLeft: 'sol', ArrowRight: 'sag', KeyB: 'b', KeyA: 'a' }[e.code], bekler = e.code === 'KeyA' && kombo.dugmede(performance.now() / 1000); if (kd) komboGir(kd, 'B A B A'); if (bekler) { e.preventDefault(); return; }
  if (ekran === 'kos' && TUS[e.code]) { e.preventDefault(); if (!e.repeat) O.bas(TUS[e.code]); }
});
// Gizli kombo menüde de koşarken de girilir. Menüde girilirse robot dost sıradaki koşuda gelir.
let dostHazir = false; const kombo = new Kombo();
function komboGir(k, ipucu) {
  if (stant.acik || O.dersler || (ekran !== 'menu' && (ekran !== 'kos' || O.bitti || geri > 0))) return; const s = kombo.gir(k, performance.now() / 1000);
  if (s === 'yon' && ekran === 'kos' && !O.dostGeldi && !O.gun) duyur(ipucu, 1500);
  if (s !== 'oldu') return; if (ekran === 'kos') { if (O.gun) duyur('Robot dost günün koşusuna katılmaz'); else if (!O.dostCagir()) duyur('Robot dost her koşuda bir kez gelir'); return; }
  if (!dostHazir) { sesAc(); dostHazir = true; S.dostMenu = true; $('dostNot').hidden = false; S.oyna('Sevinme', .2); cal('dost'); titre(90); }
}
let bas0 = null, parmak = new Map(), cift = null; const T = $('tuval');
T.addEventListener('pointerdown', e => { const t = performance.now(); parmak.set(e.pointerId, t); if (parmak.size === 1) { cift = null; bas0 = { x: e.clientX, y: e.clientY, id: e.pointerId, t }; } else { cift = parmak.size === 2 && bas0 && t - bas0.t < 280 ? { t } : null; bas0 = null; } });
addEventListener('pointerup', e => { if (!parmak.delete(e.pointerId) || parmak.size || !cift) return; if (performance.now() - cift.t < 450) { komboGir('b'); komboGir('a'); } cift = null; });
addEventListener('pointercancel', e => { parmak.delete(e.pointerId); cift = null; }); addEventListener('blur', () => { parmak.clear(); cift = null; });
addEventListener('pointermove', e => { if (ekran === 'menu' && S?.h) { S.h.imlec.x = e.clientX / innerWidth * 2 - 1; S.h.imlec.y = e.clientY / innerHeight * 2 - 1; } });
addEventListener('pointermove', e => {
  if (!bas0 || bas0.id !== e.pointerId || (ekran !== 'kos' && ekran !== 'menu')) return; const dx = e.clientX - bas0.x, dy = e.clientY - bas0.y; if (Math.max(Math.abs(dx), Math.abs(dy)) < kayit.hassas) return;
  const yk = Math.abs(dx) > Math.abs(dy) ? dx < 0 ? 'sol' : 'sag' : dy < 0 ? 'yukari' : 'asagi'; bas0 = null; komboGir(yk, 'Çift parmakla iki kez dokun'); if (ekran === 'kos') O.bas(yk);
});
for (const k of ['pointerup', 'pointercancel']) addEventListener(k, () => bas0 = null);
document.addEventListener('visibilitychange', () => { if (document.hidden) durdur(); });
addEventListener('blur', durdur); addEventListener('resize', () => S?.boyut());
const tik = (i, f) => $(i).addEventListener('click', () => { sesAc(); cal('tik'); f(); });
let sirada = basla; const oyna = f => { if (kayit.anlatildi) f(); else gecisle(() => dersBasla(f)); };   // ilk koşudan önce alıştırma
tik('oyna', () => oyna(() => basla())); tik('gunOyna', () => oyna(() => gunBasla())); tik('meydanOyna', () => oyna(() => gunBasla(meydan))); tik('dersAc', () => { $('nasil').close(); gecisle(() => dersBasla(null)); }); tik('dersGec', dersBitir); addEventListener('hashchange', meydanAl); tik('nasilBasla', () => { $('nasil').close(); const f = sirada; sirada = basla; f(); }); tik('tekrar', () => gecisle(O.stant ? () => stantBasla(O.stant) : O.gun ? () => gunBasla(O.meydan) : () => basla())); tik('kartAc', kartAc); tik('kartAc2', () => { $('skorlar').close(); kartAc(); });
$('kartPaylas').addEventListener('click', async () => { if (!kartBlob) return; try { const s = await paylas(kartBlob, kartK, kayit.rumuz); if (s === 'indir') $('kartDurum').textContent = 'Kart indirildi. Dilediğin yerde paylaşabilirsin.'; } catch (e) { console.error(e); $('kartDurum').textContent = 'Paylaşılamadı. Yeniden dene.'; } });
$('kartAd').addEventListener('change', e => { const ad = adTemiz(e.target.value); if (ad === kayit.rumuz) return; kayit.rumuz = ad; sakla(); kartAc(); });
tik('kartBag', async () => { const y = meydanYaz(kartK, kayit.rumuz); try { await navigator.clipboard.writeText(y); $('kartDurum').textContent = 'Bağlantı kopyalandı. Açan, bayrağınla yarışır.'; } catch { $('kartDurum').textContent = 'Kopyalanamadı. Paylaş düğmesi bağlantıyı da gönderir.'; } });
tik('durdur', durdur); tik('surdur', surdur); tik('canlan', canlan); tik('menuye', () => gecisle(menu));
tik('birak', () => { if (O.dersler || O.stant) { gecisle(menu); return; } kayit.kese += O.toplanan - eklenen; eklenen = O.toplanan; gorevIsle(); rekorYaz(Math.floor(O.puan)); sakla(); gecisle(menu); });
tik('gorevAc', () => { gorevCiz(); pencereAc('gorevler'); }); tik('dukkanAc', () => { dukkanCiz(); pencereAc('dukkan'); });
tik('kostumAc', () => { kostumCiz(); S.vitrin = true; pencereAc('gardirop'); }); $('gardirop').addEventListener('close', () => S.vitrin = false); $('kostumListe').addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) kostumSec(b.dataset.k); });
tik('albumAc', () => { albumCiz(); pencereAc('album'); }); tik('nasilAc', () => { $('ayarlar').close(); pencereAc('nasil'); }); tik('skorAc', skorAc); tik('skorAc2', skorAc); for (const i of ['ayarAc', 'ayarAc2']) tik(i, () => { ayarCiz(); $('nasilAc').hidden = $('etkinlikBol').hidden = ekran === 'dur'; pencereAc('ayarlar'); });
tik('stantAc', () => { $('ayarlar').close(); document.documentElement.requestFullscreen?.().catch(() => {}); gecisle(stantGir); });
$('stForm').addEventListener('submit', e => { e.preventDefault(); sesAc(); const ad = stAdAl(); if (!ad) return; cal('tik'); $('stAd').blur(); gecisle(() => stantBasla(ad)); });
tik('stDers', () => { const ad = stAdAl(); if (ad) { $('stAd').blur(); gecisle(() => dersBasla(() => stantBasla(ad))); } });
$('stAd').addEventListener('input', () => { const ad = adTemiz($('stAd').value), e = ad && stListe().find(x => ayni(x.ad, ad)); $('stNot').textContent = e ? `Bu ad tabloda var (${sayi(e.p)}). Skorun daha iyiyse yazılır.` : ''; });
// Yönetim düğmesi basılı tutulunca açılır, ziyaretçi yanlışlıkla açmasın.
{ const e = $('stYonet'); let z = 0; const bas = () => { clearTimeout(z); e.className = 'basili'; $('stNot').textContent = ''; z = setTimeout(() => { z = 0; e.className = ''; stYonCiz(); pencereAc('stantPen'); }, 1200); }, birak = () => { if (z && e.className) $('stNot').textContent = 'Yönetim için düğmeyi basılı tut.'; clearTimeout(z); z = 0; e.className = ''; };
  e.addEventListener('pointerdown', bas); for (const k of ['pointerup', 'pointerleave', 'pointercancel', 'blur']) e.addEventListener(k, birak); e.addEventListener('keydown', v => { if (!v.repeat && (v.key === 'Enter' || v.key === ' ')) bas(); }); e.addEventListener('keyup', birak); e.addEventListener('contextmenu', v => v.preventDefault()); }
$('stantPen').addEventListener('change', e => { if (e.target.name === 'stSure') { stant.sure = +e.target.value; stSakla(); } });
tik('stTemizle', () => { const b = $('stTemizle'); if (!b.emin) { b.emin = true; b.textContent = 'Bütün skorlar silinsin mi? Bir daha bas'; return; } stant.liste = []; stSakla(); stYonCiz(); stTabloCiz(); }); tik('stCik', () => { $('stantPen').close(); gecisle(stantCik); });
document.querySelectorAll('.kapat').forEach(b => b.addEventListener('click', () => b.closest('dialog').close()));
$('dukkanListe').addEventListener('click', e => { const k = e.target.closest('[data-al]')?.dataset.al; if (!k) return; const s = kayit.seviye[k] || 0; if (s > 4 || kayit.kese < fiyat(s)) return; kayit.kese -= fiyat(s); kayit.seviye[k] = s + 1; sakla(); cal('guc'); dukkanCiz(); });
const sesYaz = () => { $('ses').setAttribute('aria-pressed', kayit.ses); sesKis(!kayit.ses); }; tik('ses', () => { kayit.ses = !kayit.ses; sesYaz(); sakla(); }); sesYaz();

// ------------------------------------------------------------------ açılış
try {
  S = new Sahne(T, az); await S.yukle(b => { $('yukleCubuk').style.width = Math.min(100, b / 2355732 * 100) + '%'; $('yukleYazi').textContent = `Innox hazırlanıyor, ${(b / 1048576).toLocaleString('tr-TR', { maximumFractionDigits: 1 })} MB`; });
  $('etkMal').append(...Object.keys(MALZEME).map(k => { const i = document.createElement('img'); i.src = S.resim(k); i.alt = MALZEME[k]; i.dataset.m = k; return i; }));
  meydanAl(); S.mevsimSec = kayit.mevsim; S.kaliteSec(kayit.goruntu); S.giydir(kayit.giyilen); $('yukleYazi').textContent = 'Konya kuruluyor'; try { const q = JSON.parse(localStorage.getItem(ST_ANAHTAR) || '{}'); if ([0, 120, 180].includes(q.sure)) stant.sure = q.sure; if (Array.isArray(q.liste)) { stant.gun = String(q.gun); stant.liste = q.liste.filter(x => x && typeof x.ad === 'string' && x.p >= 0); } if (q.acik) { yedek = structuredClone(kayit); stant.acik = true; } } catch { /* stant kaydı yok */ }
  await S.ilkHazirlik(new Oyun(7)); if (stant.acik) { ozelBak(); stantGir(); } else menu(); requestAnimationFrame(kare); setTimeout(() => S.hazirla(), 300); skor.basla(); addEventListener('innox-geri', e => { const d = document.querySelector('dialog[open]'); if (d) d.close(); else if (ekran === 'kos') durdur(); else if (ekran === 'dur') surdur(); else if (ekran === 'bitti') menu(); else if (ekran !== 'stant') return; e.preventDefault(); });
  if (/^(localhost|127\.)/.test(location.hostname)) window.__innox = { ozelBak, stant, stantGir, stantBasla, stantCik, get bosta() { return bosta; }, set bosta(v) { bosta = v; }, get O() { return O; }, S, kayit, basla, gunBasla, dersBasla, temaYaz, kartAc, skor, get ekran() { return ekran; } };   // yalnız yerel test
} catch (e) { console.error(e); $('yukleYazi').textContent = /webgl/i.test(e?.message) ? 'Bu tarayıcı 3B grafiği açamadı. Donanım hızlandırmayı açıp yeniden dene.' : 'Oyun yüklenemedi. Bağlantını kontrol edip sayfayı yenile.'; }
