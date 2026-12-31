// Innox Koşu – dört ayaklı robot köpek: dronla birlikte kovalar, gizli komboyla Innox'un bineği olur.
import * as THREE from 'three';
import { MAT, bukuk, birles, sik, kutu, yuvarlak, silindir, kure } from './yapi.js';
const GRI = '#6f86a3', ACIK = '#b9c4cf', KOYU = '#22282f', UST = .4, ALT = .42, BOL = .78, Y90 = Math.PI / 2;
/** Sırtın yüksekliği: binen buraya basar. */
export const SIRT = .74;
const govdeGeo = () => birles([
  yuvarlak(GRI, .44, .27, .98, .09, 0, 0, 0), yuvarlak(GRI, .5, .15, .56, .06, 0, -.03, 0), kutu(KOYU, .1, .02, .52, 0, .14, .1), silindir(GRI, .1, .12, .05, 0, .15, -.36, 14),
  yuvarlak(GRI, .34, .25, .3, .08, 0, .02, -.6), kutu(KOYU, .1, .2, .03, 0, .04, -.755), yuvarlak(KOYU, .26, .11, .16, .04, 0, -.13, -.68), kure('#e8f4ff', .032, 0, .1, -.772, 1),
  ...[-1, 1].flatMap(x => [kutu(ACIK, .012, .1, .2, x * .252, -.03, .08), kutu(KOYU, .014, .05, .06, x * .256, -.03, .14), ...[0, 1, 2].map(i => kutu('#ffffff', .01, .1, .018, x * .172, .02, -.62 + i * .035, 0, .35)), ...[-.38, .38].map(z => silindir(ACIK, .125, .125, .12, x * .26, 0, z, 16, 0, Y90))]),
]);
const ustGeo = x => birles([silindir(GRI, .125, .115, .13, x * .06, 0, 0, 16, 0, Y90), kure(GRI, .115, x * .11, 0, 0, 2, 1, 1), silindir(ACIK, .085, .05, UST, x * .07, -UST / 2, 0, 10), kure(GRI, .056, x * .07, -UST, 0, 1)]);
const altGeo = x => birles([silindir(GRI, .046, .03, ALT, x * .07, -ALT / 2, 0, 9), kutu(ACIK, .05, .12, .055, x * .07, -.1, .012), kure(KOYU, .055, x * .07, -ALT, 0, 1)]);
const isikGeo = () => birles([kutu('#ffffff', .11, .028, .02, 0, -.02, -.775), kutu('#ffffff', .012, .02, .5, .226, .07, .04), kutu('#ffffff', .012, .02, .5, -.226, .07, .04), kutu('#ffffff', .26, .03, .012, 0, .03, .494)]);

export class Kopek {
  constructor() {
    const g = this.g = new THREE.Group(), mesh = (geo, m = MAT) => { const q = new THREE.Mesh(sik(geo), m); q.castShadow = m === MAT; return q; };
    this.govde = new THREE.Group(); g.add(this.govde); this.govde.add(mesh(govdeGeo())); this.isikMat = bukuk(new THREE.MeshBasicMaterial()); this.govde.add(mesh(isikGeo(), this.isikMat)); this.dostRenk = new THREE.Color('#3dffcf'); this.kizgin = new THREE.Color('#ff3b30');
    const U = { [-1]: sik(ustGeo(-1)), 1: sik(ustGeo(1)) }, A = { [-1]: sik(altGeo(-1)), 1: sik(altGeo(1)) }; this.bacak = [];
    for (const z of [-.38, .38]) for (const x of [-1, 1]) { const u = new THREE.Mesh(U[x], MAT), a = new THREE.Mesh(A[x], MAT); u.castShadow = a.castShadow = true; u.position.set(x * .31, 0, z); a.position.y = -UST; u.add(a); this.govde.add(u); this.bacak.push([u, a, x * z > 0 ? 0 : Math.PI]); }
    g.scale.setScalar(1.12); g.visible = false; this.t = 0; this.com = 0;
  }
  /** kip: 'kos', 'dur', 'hava'; tempo: adım hızı; com: 0-1 çömelme */
  guncelle(dt, { kip, tempo = 1, com = 0, dost, yatis = 0 }) {
    this.t += dt * tempo * 15; this.com += (com - this.com) * (1 - Math.exp(-dt * 14)); const t = this.t, k = 1 - Math.exp(-dt * 16);
    let alt = 0; for (const [u, a, f] of this.bacak) {
      const ha = u.position.z < 0 ? .55 : -.55, s = Math.sin(t + f), kal = Math.max(0, Math.cos(t + f)), bu = kip === 'kos' ? -BOL + s * .62 : kip === 'hava' ? -BOL + ha * 1.1 : -BOL - this.com * .4, ba = kip === 'kos' ? BOL * 1.8 + kal * .75 : kip === 'hava' ? BOL * 1.8 + .25 : BOL * 1.95 + this.com * .75;
      u.rotation.x += (bu - u.rotation.x) * k; a.rotation.x += (ba - a.rotation.x) * k; alt = Math.max(alt, UST * Math.cos(u.rotation.x) + ALT * Math.cos(u.rotation.x + a.rotation.x));
    }
    const h = kip === 'hava' ? .56 : alt; this.govde.position.y += (h + .055 - this.com * .06 - this.govde.position.y) * (kip === 'hava' ? k : 1); this.govde.rotation.x = kip === 'kos' ? Math.sin(t * 2) * .035 : 0; this.govde.rotation.z += (yatis - this.govde.rotation.z) * k;
    this.isikMat.color.copy(dost ? this.dostRenk : this.kizgin).multiplyScalar(dost ? 1 : .65 + .35 * Math.sin(t * .8));
  }
}
