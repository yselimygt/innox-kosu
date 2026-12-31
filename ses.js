// Bütün sesler tarayıcıda üretilir; ses dosyası yoktur.
let c, ana, muzikK, sessiz = false, sayac, adim = 0, sonraki = 0, perde = 0, perdeT = 0;
export function sesAc() {
  if (c) { c.resume?.(); return; }
  try { c = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; }
  ana = c.createGain(); ana.gain.value = sessiz ? 0 : .5; ana.connect(c.destination); muzikK = c.createGain(); muzikK.gain.value = .32; muzikK.connect(ana);
}
export function sesKis(v) { sessiz = v; if (ana) ana.gain.setTargetAtTime(v ? 0 : .5, c.currentTime, .03); }
function nota(f, t, s, { tip = 'triangle', g = .3, f2, hedef = ana, atak = .005 } = {}) {
  const o = c.createOscillator(), v = c.createGain(); o.type = tip; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + s);
  v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(g, t + atak); v.gain.exponentialRampToValueAtTime(.0008, t + s); o.connect(v).connect(hedef); o.start(t); o.stop(t + s + .02);
}
let gur;
function hisirti(t, s, f, g, f2, hedef = ana) {
  if (!gur) { gur = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = gur.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const b = c.createBufferSource(), q = c.createBiquadFilter(), v = c.createGain(); b.buffer = gur; q.type = 'bandpass'; q.frequency.setValueAtTime(f, t); if (f2) q.frequency.exponentialRampToValueAtTime(f2, t + s);
  v.gain.setValueAtTime(g, t); v.gain.exponentialRampToValueAtTime(.0008, t + s); b.connect(q).connect(v).connect(hedef); b.start(t, Math.random() * .5, s + .05);
}
const FX = {
  alev(t) { perde = t - perdeT < .5 ? Math.min(perde + 1, 14) : 0; perdeT = t; const d = [0, 2, 4, 7, 9][perde % 5] + 12 * (perde / 5 | 0); nota(659 * 2 ** (d / 12), t, .16, { g: .2 }); nota(1318 * 2 ** (d / 12), t + .02, .12, { tip: 'sine', g: .1 }); },
  zipla(t) { nota(260, t, .2, { f2: 620, g: .22 }); }, kay(t) { hisirti(t, .35, 1800, .35, 500); }, serit(t) { hisirti(t, .12, 900, .18, 1600); }, indi(t) { hisirti(t, .08, 240, .4); },
  guc(t) { [0, 4, 7, 12, 16].forEach((d, i) => nota(523 * 2 ** (d / 12), t + i * .055, .22, { g: .22 })); }, gucbitti(t) { nota(520, t, .2, { f2: 300, g: .15 }); },
  tokez(t) { nota(180, t, .25, { tip: 'square', f2: 90, g: .2 }); hisirti(t, .2, 500, .4); }, kir(t) { hisirti(t, .3, 1200, .5, 200); },
  bitti(t) { hisirti(t, .5, 500, .9, 80); [0, -3, -7, -12].forEach((d, i) => nota(392 * 2 ** (d / 12), t + .15 + i * .14, .3, { tip: 'square', g: .12 })); },
  gorev(t) { [0, 7, 12, 19].forEach((d, i) => nota(440 * 2 ** (d / 12), t + i * .09, .35, { g: .2 })); }, tik(t) { nota(700, t, .07, { g: .15 }); },
};
FX.kalkankir = FX.kir; FX.dost = t => { [0, 7, 12, 16, 19, 24].forEach((d, i) => nota(330 * 2 ** (d / 12), t + i * .07, .26, { tip: 'square', g: .11 })); nota(120, t, .5, { tip: 'sawtooth', f2: 480, g: .12 }); };
FX.heli = t => { nota(180, t, .4, { f2: 720, g: .2 }); hisirti(t, .4, 500, .4, 1500); }; FX.pervane = t => hisirti(t, .07, 620, .3, 380); FX.helibitti = t => nota(620, t, .3, { f2: 240, g: .14 }); FX.kuyruk = t => [0, 7, 12].forEach((d, i) => nota(523 * 2 ** (d / 12), t + i * .06, .16, { tip: 'sine', g: .16 }));
FX.ipatla = t => { hisirti(t, .28, 800, .35, 2000); nota(300, t, .2, { f2: 560, g: .14 }); }; FX.ipkon = t => { nota(1500, t, .1, { tip: 'square', g: .07 }); hisirti(t, .1, 3000, .3, 1800); };
FX.don = t => nota(880, t, .08, { g: .12 }); FX.dondu = t => { hisirti(t, .3, 700, .4, 2200); }; FX.ip = t => { nota(1200, t, .12, { tip: 'sine', g: .14 }); hisirti(t, 1.9, 2400, .22, 3600); }; FX.ipbitti = t => hisirti(t, .12, 1500, .25, 500);
FX.mal = t => [0, 5, 9].forEach((d, i) => nota(659 * 2 ** (d / 12), t + i * .07, .22, { tip: 'triangle', g: .24 })); FX.etkinlik = t => { [0, 4, 7, 12, 7, 12, 16].forEach((d, i) => nota(440 * 2 ** (d / 12), t + i * .1, .36, { g: .2 })); hisirti(t + .3, 1.4, 1800, .3, 2600); };
FX.esya = t => [0, 4, 7, 11, 14, 19].forEach((d, i) => nota(587 * 2 ** (d / 12), t + i * .06, .3, { tip: 'sine', g: .2 }));
export function cal(ad) { if (c && !sessiz && FX[ad]) FX[ad](c.currentTime); }
// müzik: la hicaz ezgi (la, si bemol, do diyez, re, mi, fa, sol) ve düyek benzeri vuruş
const KOK = [57, 58, 55, 57], hz = m => 440 * 2 ** ((m - 69) / 12);
const EZGI = [69, , 70, 73, 74, , 73, 70, 73, , 70, , 69, , , , 70, , 74, , 77, 76, 74, 73, 74, , 73, , 70, , , , 67, , 70, , 74, , 73, 70, 69, , 70, , 67, , , , 69, 70, 73, 74, 76, , 74, 73, 70, 73, 70, , 69, , , ,];
export function muzik(ac) {
  clearInterval(sayac); if (!ac || !c) return; adim = 0; sonraki = c.currentTime + .05;
  sayac = setInterval(() => {
    if (sonraki < c.currentTime - .3) sonraki = c.currentTime;
    while (sonraki < c.currentTime + .15) {
      const n = adim % 16, o = (adim >> 4) % 4, k = KOK[o], t = sonraki, q = { hedef: muzikK };
      if (n === 0 || n === 8) nota(140, t, .2, { ...q, tip: 'sine', f2: 55, g: .9 }); if (n === 2 || n === 6 || n === 12) hisirti(t, .09, 2600, .6, 1700, muzikK); if (n % 2) hisirti(t, .03, 7000, .16, 6000, muzikK);
      if (n % 4 !== 1 && n % 2 === 0) nota(hz(k - 12 + (n === 14 ? 7 : 0)), t, .18, { ...q, tip: 'triangle', g: .4 });
      if (n % 4 === 2) for (const d of [0, o === 2 ? 3 : 4, 7]) nota(hz(k + 12 + d), t, .1, { ...q, tip: 'square', g: .045 });
      const e = EZGI[adim % 64]; if (e && (adim >> 6) % 3) nota(hz(e), t, .24, { ...q, tip: 'sawtooth', g: .13 });
      adim++; sonraki += 60 / 132 / 4;
    }
  }, 40);
}
