// Innox Koşu – Tilki Gözü modunun patileri: kameraya bağlı iki kol ve kayarken görünen ayaklar.
import * as THREE from 'three';
import { boya, birles, kutu, silindir } from './yapi.js';
const TURUNCU = '#e9651a', KAHVE = '#4a2617', PATI = '#f08a3c', { sin, cos, max, min, PI } = Math, top = (r, k, x, y, z, a = 1, b = 1, c = 1) => boya(new THREE.SphereGeometry(r, 14, 10).scale(a, b, c), k).translate(x, y, z);
// Bilek başlangıç noktasıdır; pençe -z yönünde, ön kol +z yönünde uzanır.
function kolGeo(s) {
  const p = [boya(new THREE.CylinderGeometry(.047, .098, .98, 14, 1, true).rotateX(PI / 2), TURUNCU).translate(0, 0, .5), top(.05, KAHVE, 0, 0, .02, 1.02, 1, 1.5), top(.066, KAHVE, 0, 0, -.05, 1.04, .78, 1.05)];
  for (let i = 0; i < 11; i++) { const a = i / 11 * PI * 2; p.push(boya(new THREE.ConeGeometry(.0185, .075, 6).rotateX(-PI / 2), TURUNCU).translate(cos(a) * .044, sin(a) * .044, -.015)); }   // bilekte tüy sınırı
  for (let i = 0; i < 4; i++) { const u = i - 1.5, a = Math.abs(u); p.push(top(.027, KAHVE, u * .043, -.004 - a * .008, -.118 + a * .016, .92, .95, 1.5), top(.0115, '#6b3a24', u * .043, .017 - a * .008, -.132 + a * .016, 1.1, .5, 1.3), top(.012, PATI, u * .041, -.027 - a * .006, -.13 + a * .016, 1, .6, 1.2)); }
  p.push(top(.026, KAHVE, -s * .07, -.014, -.05, 1.25, .9, 1.15), top(.034, PATI, 0, -.041, -.052, 1.15, .5, 1)); return birles(p);
}
function ayakGeo() { const p = [top(.085, KAHVE, 0, 0, 0, .95, 1.25, .8), top(.06, TURUNCU, 0, -.07, .12, 1, 1, 2.2), top(.04, PATI, 0, .0, -.05, 1.1, 1, .5)]; for (let i = 0; i < 3; i++) p.push(top(.034, KAHVE, (i - 1) * .05, .085, -.01, 1, 1.15, .9), top(.015, PATI, (i - 1) * .046, .075, -.045, 1, 1.1, .5)); return birles(p); }

export class Goz {
  constructor(malzeme) {
    this.g = new THREE.Group(); this.g.visible = false; const mk = q => { const m = new THREE.Mesh(q, malzeme); m.frustumCulled = false; this.g.add(m); return m; };
    this.kol = [mk(kolGeo(1)), mk(kolGeo(-1))]; const a = ayakGeo(); this.ayak = [mk(a), mk(a)]; this.sap = mk(birles([silindir('#f4f7f6', .017, .017, .62, 0, 0, 0, 10, 0, PI / 2), silindir('#ffd34d', .024, .024, .12, 0, 0, 0, 10, 0, PI / 2), kutu('#0f3d4c', .03, .4, .03, 0, .2, 0)]));
    this.el = [0, 1].map(() => new Float32Array(7)); this.hiz = [0, 1].map(() => new Float32Array(7)); this.d = new THREE.Vector3(); this.sx = this.sy = 0; this.uzan = 0; this.kayE = 0; this.sapE = 0; this.ilk = true;
  }
  /** g: { faz, hiz, yan, dik, yer, kay, uc, ip, bin, sendele, en, boy (z=-.5'te yarım genişlik ve yükseklik), t, az } */
  guncelle(dt, g) {
    const { en, boy, t } = g, X = min(.3, en * .74), B = min(.9, .44 + en * 1.1), k = 1 - Math.exp(-dt * 14), sal = g.az ? 0 : 1; this.sx += (min(1, max(-1, g.yan / 14)) - this.sx) * k; this.sy += (min(1, max(-1, g.dik / 13)) - this.sy) * k; this.uzan = max(0, this.uzan - dt / .32); this.kayE += ((g.kay ? 1 : 0) - this.kayE) * (1 - Math.exp(-dt * 18)); this.sapE += ((g.ip ? 1 : 0) - this.sapE) * k;
    for (let i = 0; i < 2; i++) {
      const s = i ? 1 : -1, H = this.el[i], V = this.hiz[i]; let h;   // x, y, z, dirsek yana, dirsek aşağı, dirsek geri, bilek dönüşü
      if (g.uc) h = i ? [.03 + sin(t * 2.1) * .015, -boy * .3 + sin(t * 3) * .015, -.62, .12, -.24, .4, .25] : [-X * 1.05, -boy * .78, -.36, -.1, -.1, .4, .5];
      else if (g.ip) h = [s * .105, boy * .5, -.5, s * .09, -.42, .1, 0];
      else if (g.kay) h = i === (g.kayYon > 0 ? 1 : 0) ? [s * X * 1.05, -boy * .66, -.4, s * .2, .02, .3, -s * .7] : [s * X * .85, -boy * .42 + sin(t * 30) * .006 * sal, -.52, s * .12, -.22, .24, -s * .35];
      else if (!g.yer && !g.bin) { const v = g.dik / 12.6, y = max(0, v), d = max(0, -v); h = [s * X * (.86 + .3 * d), -boy * (.6 - .32 * y - .22 * d) + sin(t * 22 + i * 2) * .012 * d, -.5 + .05 * d, s * .16, -.25, .22, -s * (.2 + .7 * d)]; }
      else if (g.bin) h = [s * X * 1.12, -boy * .52 + sin(t * 12 + i) * .008, -.5, s * .22, -.14, .26, -s * .5];
      else { const c = sal * cos((g.faz + (i ? 0 : .5)) * PI * 2 - .35), q = .85 + .25 * g.hiz; h = [s * X * (.86 - .2 * c), -boy * .8 + (.12 * c + .02) * q * min(1, boy / .36), -.47 - .11 * c * q, s * (.13 + .05 * c), -.2 - .06 * c, .24, -s * (.62 - .25 * c)]; }
      if (g.sendele > 0) { h[1] += g.sendele * .16 * sin(g.sendele * 14 + i * 2); h[0] += s * g.sendele * .05; } if (i && this.uzan > 0) { const u = sin(this.uzan * PI); h[0] *= 1 - .55 * u; h[1] += .13 * u; h[2] -= .16 * u; }
      if (this.ilk) { H.set(h); V.fill(0); } for (let q = min(dt, .1); q > 1e-5; q -= 1 / 90) { const a = min(q, 1 / 90); for (let j = 0; j < 7; j++) { V[j] += ((h[j] - H[j]) * 620 - V[j] * 38) * a; H[j] += V[j] * a; } }
      const m = this.kol[i]; m.position.set(H[0] - this.sx * .035 * sal, H[1] - this.sy * .03 * sal, H[2]); this.d.set(H[3], H[4], H[5]).add(m.position).applyMatrix4(this.g.matrixWorld); m.lookAt(this.d); m.rotateZ(H[6]); m.scale.setScalar(B);
      const A = this.ayak[i], e = this.kayE; A.visible = e > .03; A.position.set(s * min(.13, en * .3) + (i === (g.kayYon > 0 ? 1 : 0) ? .02 * s : 0), -boy * (1.5 - .62 * e) * 1.35 + (i === (g.kayYon > 0 ? 1 : 0) ? -.05 : 0) + sin(t * 33 + i) * .004 * sal, -.8 + (i === (g.kayYon > 0 ? 1 : 0) ? .1 : 0)); A.rotation.set(-.35, 0, -s * .18); A.scale.setScalar(B * .95);
    }
    this.sap.visible = this.sapE > .05; this.sap.position.set(-this.sx * .035, this.kol[1].position.y + .035 + (1 - this.sapE) * .3, -.56); this.ilk = false;
  }
}
