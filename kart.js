// Innox Koşu – günün koşusu: paylaşılan skor kartı. Kart cihazda çizilir, hiçbir yere gönderilmez; paylaşımı oyuncu başlatır.
export const ADRES = 'https://yselimygt.github.io/innox-kosu/';
const EN = 1080, BOY = 1350, sayi = n => Math.floor(n).toLocaleString('tr-TR'), AY = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
/** '2027-01-05' -> '5 Ocak' */
export const gunYaz = t => { const [, a, g] = t.split('-').map(Number); return `${g} ${AY[a - 1]}`; };
export const kartYazi = K => `Innox Koşu, günün koşusu (${gunYaz(K.t)}): ${sayi(K.p)} puan, ${sayi(K.m)} metre. Aynı parkur bugün herkeste, geçebilir misin? ${ADRES}`;

function silueti(x) {   // Konya: Yeşil Kubbe, minareler, kemerler
  const Y = 850; x.fillStyle = '#1d7f86';
  const minare = (a, h, e) => { x.fillRect(a - e / 2, Y - h, e, h); x.fillRect(a - e, Y - h * .72, e * 2, 12); x.beginPath(); x.moveTo(a - e * .62, Y - h); x.lineTo(a, Y - h - e * 2.6); x.lineTo(a + e * .62, Y - h); x.fill(); };
  minare(96, 380, 26); minare(1000, 330, 24); minare(858, 250, 20);
  x.fillRect(150, Y - 150, 260, 150); x.fillRect(196, Y - 270, 168, 130); x.beginPath(); x.moveTo(184, Y - 268); x.lineTo(280, Y - 420); x.lineTo(376, Y - 268); x.fill(); x.fillRect(276, Y - 456, 8, 40);
  x.fillRect(690, Y - 130, 330, 130); for (const [a, r] of [[760, 62], [885, 74]]) { x.beginPath(); x.arc(a, Y - 128, r, Math.PI, 0); x.fill(); }
  x.fillStyle = '#17686f'; for (let i = 0; i < 6; i++) x.fillRect(206 + i * 27, Y - 262, 10, 112);
  x.fillStyle = '#ffd98a'; for (const a of [190, 280, 370, 740, 830, 920]) { x.beginPath(); x.arc(a, Y - 70, 17, Math.PI, 0); x.rect(a - 17, Y - 70, 34, 44); x.fill(); }
}
const kutu = (x, a, b, w, h, r) => { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); };
/** K: { t, p, m, a, g }, tilki: saydam zeminli tuval, ad: oyuncunun rumuzu */
export async function kartCiz(K, tilki, ad) {
  const logo = new Image(); logo.src = 'innomis-siyah.png'; await Promise.allSettled([document.fonts?.load('800 80px "Baloo 2"', 'ğİşçöü0'), document.fonts?.load('600 40px "Baloo 2"', 'ğİşçöü0'), logo.decode()]);
  const c = document.createElement('canvas'); c.width = EN; c.height = BOY; const x = c.getContext('2d'), yazi = (s, a, b, boy, renk, kalin = 800, en = 960) => { x.fillStyle = renk; let n = boy; do x.font = `${kalin} ${n}px "Baloo 2","Trebuchet MS",sans-serif`; while (x.measureText(s).width > en && (n -= 2) > 20); x.fillText(s, a, b); };
  const g = x.createLinearGradient(0, 0, 0, 860); g.addColorStop(0, '#2aa7a4'); g.addColorStop(.6, '#8fdcd0'); g.addColorStop(1, '#ffe7b0'); x.fillStyle = g; x.fillRect(0, 0, EN, BOY);
  x.fillStyle = '#fff1c4'; x.beginPath(); x.arc(EN / 2, 560, 300, 0, 7); x.fill(); silueti(x);
  x.fillStyle = '#e9cf9c'; x.fillRect(0, 850, EN, 500);
  x.textAlign = 'center'; x.textBaseline = 'alphabetic';
  x.lineJoin = 'round'; x.lineWidth = 18; x.strokeStyle = '#0f3d4c'; x.font = '800 118px "Baloo 2","Trebuchet MS",sans-serif'; x.strokeText('Innox Koşu', EN / 2, 142); x.fillStyle = '#fff6e6'; x.fillText('Innox Koşu', EN / 2, 142);
  x.fillStyle = '#0f3d4c'; kutu(x, 240, 176, 600, 76, 38); x.fill(); yazi(`Günün koşusu, ${gunYaz(K.t)}`, EN / 2, 229, 42, '#ffd34d', 800, 540);
  x.fillStyle = '#0f3d4c33'; x.beginPath(); x.ellipse(EN / 2, 866, 170, 20, 0, 0, 7); x.fill(); x.drawImage(tilki, EN / 2 - 370, 217, 740, 740);
  x.fillStyle = '#fff6e6'; kutu(x, 50, 900, 980, 400, 48); x.fill();
  yazi(ad ? `${ad} bugün topladı` : 'Bugünkü en iyi koşum', EN / 2, 966, 40, '#0f3d4c', 600, 880);
  yazi(`${sayi(K.p)} puan`, EN / 2, 1086, 128, '#c94400', 800, 900);
  yazi(`${sayi(K.m)} metre, ${sayi(K.a)} alev${K.g ? ', Tilki Gözü' : ''}`, EN / 2, 1148, 42, '#0f3d4c', 600, 900);
  x.fillStyle = '#e6d8c4'; x.fillRect(100, 1176, 880, 4);
  if (logo.naturalWidth) x.drawImage(logo, 100, 1206, 250, 250 * logo.naturalHeight / logo.naturalWidth);
  x.textAlign = 'right'; yazi('Aynı parkur bugün herkeste', 980, 1232, 36, '#0f3d4c', 800, 560); yazi(ADRES.replace(/^https:\/\/|\/$/g, ''), 980, 1272, 29, '#0b6f67', 600, 560);
  return c;
}
const b64 = f => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result.split(',')[1]); r.onerror = no; r.readAsDataURL(f); });
const dosya = (blob, K) => new File([blob], `innox-kosu-${K.t}.png`, { type: 'image/png' });
/** Bu cihazda paylaşma penceresi var mı; yoksa kart indirilir. */
export function paylasir() { if (window.InnoxAndroid) return true; try { return !!navigator.canShare?.({ files: [new File(['a'], 'a.png', { type: 'image/png' })] }); } catch { return false; } }
/** Sonuç: 'paylas', 'indir' ya da 'vazgec' */
export async function paylas(blob, K) {
  const y = kartYazi(K); if (window.InnoxAndroid) { window.InnoxAndroid.paylas(await b64(blob), y); return 'paylas'; }
  if (paylasir()) try { await navigator.share({ files: [dosya(blob, K)], text: y }); return 'paylas'; } catch (e) { if (e.name === 'AbortError') return 'vazgec'; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `innox-kosu-${K.t}.png`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); return 'indir';
}
