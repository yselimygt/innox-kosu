// Gizli kombo: ↑ ↑ ↓ ↓ ← → ← → B A B A. Dokunmatikte her iki parmakla dokunuş "B A" sayılır.
export const DIZI = ['yukari', 'yukari', 'asagi', 'asagi', 'sol', 'sag', 'sol', 'sag', 'b', 'a', 'b', 'a'], ARA = 2.5;
export class Kombo {
  constructor() { this.i = 0; this.son = -1e9; }
  /** Sıradaki girdi (t saniye). 'oldu': tamamlandı, 'yon': yönler bitti, düğmeler kaldı. */
  gir(k, t) {
    if (t - this.son > ARA) this.i = 0; this.son = t;
    if (k === DIZI[this.i]) this.i++;
    else this.i = k === 'yukari' ? (this.i === 2 ? 2 : 1) : 0;      // üçüncü "yukarı" diziyi bozmaz
    if (this.i === DIZI.length) { this.i = 0; return 'oldu'; }
    return this.i === 8 ? 'yon' : this.i ? 'suruyor' : '';
  }
  /** Sırada A ya da B mi var? (A tuşu normalde sola geçirir.) */
  dugmede(t) { return this.i >= 8 && t - this.son <= ARA; }
}
