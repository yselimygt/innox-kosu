// Innox Koşu – ortak skor tablosu. Her oyuncu yalnız kendi satırını yazar: skor/<kimlik> = { ad, p, m }.
// Ad, oyuncunun kendi yazdığı rumuzdur; hesap adı kullanılmaz. Depo yoksa oyun yalnız bu cihazdaki koşuları gösterir.
export class Skor {
  constructor(degisti) { this.degisti = degisti; this.durum = 'yok'; this.liste = []; this.kimlik = null; this.yazar = false; this.is = Promise.resolve(); }
  async basla(claude = globalThis.claude) {
    if (!claude?.use) return; this.durum = 'bekle'; this.degisti();
    const sure = setTimeout(() => { if (this.durum === 'bekle') { this.durum = 'gec'; this.degisti(); } }, 10000);
    try {
      const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]);
      if (!db) { this.durum = 'yok'; return; }
      this.db = db; this.kimlik = await user?.id() ?? null; this.yazar = !!this.kimlik && (await user?.can('data.write')) !== false;
      db.collection('skor').orderBy('p', 'desc').limit(50).onSnapshot(s => {
        if (s.metadata.fromCache && s.empty) return; clearTimeout(sure);
        this.liste = s.docs.map(d => { const v = d.data() || {}; return { id: d.id, ad: String(v.ad || 'Adsız').slice(0, 16), p: Number(v.p) || 0, m: Number(v.m) || 0, ben: d.id === this.kimlik }; }).filter(x => x.p > 0); this.durum = 'hazir'; this.degisti();
      }, () => { clearTimeout(sure); this.durum = 'hata'; this.degisti(); });
    } catch { clearTimeout(sure); this.durum = 'hata'; } finally { if (this.durum === 'yok') clearTimeout(sure); this.degisti(); }
  }
  /** Rekoru yazar; yazma işleri sırayla yapılır, daha düşük skor eskisini ezmez. */
  gonder(ad, p, m) {
    if (!this.db || !this.yazar || !ad || !(p > 0)) return Promise.resolve(false);
    return this.is = this.is.then(async () => {
      try { const r = this.db.doc('skor/' + this.kimlik), e = await r.get(), v = e.data(); if (e.exists && v.p >= p) { if (v.ad !== ad) await r.set({ ...v, ad }); } else await r.set({ ad, p, m }); return true; }
      catch (h) { if (h?.code === 'invalid_argument') this.yazar = false; this.gonderilemedi = true; this.degisti(); return false; }
    });
  }
}
