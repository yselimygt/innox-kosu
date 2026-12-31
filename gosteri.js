// Innox Koşu – stant ekranının arkasında kendi kendine koşan Innox. Kısa bir süre ileriyi arar ve engelsiz yolu seçer.
import { SERIT } from './mantik.js';
const DT = 1 / 120, KARAR = 24, SINIR = 260;      // karar aralığı 0,2 sn; bir kararda en çok bu kadar dal denenir
export class Gosteri {
  constructor() { this.sayac = 0; }
  /** Sıradaki tuş: '', 'sol', 'sag', 'yukari', 'asagi'; yol bulunamazsa null */
  sec(o) {
    const p = o.p, a = o.alev.find(q => !q.al && q.z > p.d + 3 && q.z < p.d + 20 && q.y < 2 && Number.isInteger(q.serit)), y = a && a.serit !== p.serit ? a.serit < p.serit ? 'sol' : 'sag' : ''; let n = 0;
    const L = [...new Set([y, '', 'sol', 'sag', 'yukari', 'asagi'])], ara = (q0, k0) => { if (!k0) return true; for (const k of L) {
      const q = { ...q0 }; if ((k === 'sol' && q.serit < 0) || (k === 'sag' && q.serit > 0) || ((k === 'yukari' || k === 'asagi') && !q.yerde)) continue; if (++n > SINIR) return null;
      if (k) o.komut(q, k); let ok = true; for (let i = 0; i < KARAR && ok; i++) ok = !o.fizik(q, DT); const B = o.bacak[q.kol]; if (B && !q.donus && !(q.roket > 0) && q.d > B.K - 5) ok = false;   // köşeyi son ana bırakmaz
        if (ok) { const s = ara(q, k0 - 1); if (s === null) return null; if (s !== false) return { k }; } } return false; };
    const s = ara({ ...p, koruma: 0 }, 7); return s ? s.k : null;
  }
  /** Her fizik adımından önce çağrılır; arama oyunun kendi adımıyla birebir aynıdır. */
  adim(o) {
    if (this.sayac-- > 0) return; this.sayac = KARAR - 1; if (o.p.roket > 0) return; const k = this.sec(o);
    if (k === null) { o.p.koruma = Math.max(o.p.koruma, .5); const B = o.bacak[o.p.kol]; if (B && !o.p.donus && o.p.d > B.K - 6) o.bas(B.yon < 0 ? 'sol' : 'sag'); } else if (k) o.bas(k);
  }
}
