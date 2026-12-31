// Innox Koşu – 3B dünya. Oyuncu hep z=0'dadır; dünya ona doğru akar (ekran z'si = d - nesne.z).
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { SERIT, TRAM_H, RAMPA, VAGON, KIRIS_ALT, orta, ipY } from './mantik.js';
import { rotaU, rotaHesapla, yerlestir, egim, yon, KALAN, BUK } from './rota.js';
import { halatGeo, tutamacGeo, okGeo, kapakGeo, kapakTabela, esyaGeo } from './ikonlar.js';
import { C, ORTAK, DOKU, TUR, MAT, ZEMIN, PENCERE, PARLAK, TABELA_MAT, haleMat, bukuk, boya, kutu, silindir, koni, kure, yaprak, kemer, yuvarlak, yildiz, birles, sik, bosGeo, tabelaCiz } from './yapi.js';
import { TRAM_MAT, tramGeo, tramCiz, farGeo, ikazGeo } from './tramvay.js';
import { GUNES, yolMalzeme } from './yol.js';
import { PARCA, BOLGE_BOY, parca, parcaSec } from './konya.js';
import { KOSTUM } from './kostum.js';
import { Hareket } from './hareket.js';
import { Goz } from './goz.js';
import { Kopek, SIRT } from './kopek.js';
import { OZEL, susGeo, susMat } from './ozel.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), OLCEK = 1.7, PARCA_N = 6, ASKI = 2.42, HALAT = 58, YUKARI = new THREE.Vector3(0, 1, 0);
export const MEVSIM = ['İlkbahar', 'Yaz', 'Sonbahar', 'Kış'];

// ------------------------------------------------------------------ engeller
function rampaGeo() {
  const a = Math.atan2(TRAM_H, RAMPA), b = Math.hypot(TRAM_H, RAMPA), p = [kutu('#ffd34d', 2, .16, b, 0, TRAM_H / 2 - .08, 0, 0, a)];
  for (let i = 0; i < 6; i++) { const u = (i + .5) / 6; p.push(kutu('#0f3d4c', 1.5, .05, .28, 0, TRAM_H * u + .02, RAMPA / 2 - RAMPA * u, 0, a)); }
  for (const x of [-.85, .85]) for (const u of [.45, .75, .97]) p.push(kutu('#4d7a80', .14, TRAM_H * u, .14, x, TRAM_H * u / 2 - .06, RAMPA / 2 - RAMPA * u));
  return sik(birles(p));
}
function alcakGeo() {
  const p = []; for (const x of [-.8, .8]) p.push(kutu('#0f3d4c', .16, 1, .16, x, .5, 0), kutu('#0f3d4c', .3, .1, .8, x, .05, 0));
  for (const [y, h] of [[.8, .34], [.36, .26]]) { p.push(kutu('#ffffff', 2, h, .1, 0, y, 0)); for (let i = -2; i <= 2; i++) p.push(kutu('#e8324f', .2, h + .005, .12, i * .42, y, 0)); }
  for (const x of [-.8, .8]) p.push(silindir('#0f3d4c', .1, .1, .08, x, 1.02, 0), kure('#ffb52e', .13, x, 1.14, 0, 1)); return sik(birles(p));
}
function kirisGeo() {
  const p = []; for (const x of [-1, 1]) p.push(kutu('#0a5f66', .16, 3.3, .2, x, 1.65, 0));
  p.push(yuvarlak('#0d8f8c', 2.2, 1.75, .3, .14, 0, KIRIS_ALT + .98, 0), kutu('#ffd34d', 2.2, .16, .34, 0, KIRIS_ALT + .1, 0));
  for (const x of [-.55, .55]) p.push(kutu('#ffffff', .16, .5, .1, x, KIRIS_ALT + 1.2, .14), kutu('#ffffff', .16, .44, .1, x - .13, KIRIS_ALT + .86, .14, 0, 0, .8), kutu('#ffffff', .16, .44, .1, x + .13, KIRIS_ALT + .86, .14, 0, 0, -.8));
  for (const x of [-.95, .95]) p.push(yildiz('#ffd34d', .13, x, KIRIS_ALT + 1.62, .16)); p.push(kutu('#fff6e6', 2.06, .05, .32, 0, KIRIS_ALT + 1.78, 0), kutu('#fff6e6', 2.06, .05, .32, 0, KIRIS_ALT + .26, 0)); for (const x of [-1, 1]) p.push(kutu('#8d979d', .4, .12, .5, x, .06, 0)); return sik(birles(p));
}
// Alaaddin parkındaki karşılıkları: aynı ölçüler, başka görünüş.
const terasGeo = () => {               // üstünde koşulan taş set
  const p = [kutu('#d2b98c', 2, TRAM_H - .2, VAGON - .1, 0, (TRAM_H - .2) / 2, 0), kutu('#f0e2c4', 2.16, .2, VAGON, 0, TRAM_H - .1, 0), kutu('#12948a', 2.04, .3, VAGON - .06, 0, 2.2, 0), yildiz('#ffd34d', .42, 0, 1.3, VAGON / 2), yildiz('#ffd34d', .42, 0, 1.3, -VAGON / 2)];
  for (const a of [-1, 1]) for (let i = 0; i < 5; i++) p.push(yaprak(i % 2 ? '#74bb5c' : '#4f9e58', .5, a * .98, .5 + (i % 3) * .5, -4.4 + i * 2.2, 1.3, i), yaprak(i % 2 ? '#d8405a' : '#ff8fb0', .22, a * 1.1, 2.55, -3.6 + i * 1.9, .8, i)); return sik(birles(p));
};
const trenGeo = on => {                // gezi treni: lokomotif ya da vagon, önü +z
  const p = [kutu('#26323a', 1.7, .3, VAGON - .5, 0, .45, 0), kutu('#fff6e6', 2.06, .16, VAGON - .3, 0, TRAM_H - .08, 0), kutu('#e8324f', 2.1, .22, VAGON - .3, 0, TRAM_H - .28, 0)], z1 = on ? 1.2 : VAGON / 2 - .3, z0 = -VAGON / 2 + .3, n = on ? 3 : 5;
  p.push(kutu('#12948a', 1.95, .8, z1 - z0, 0, 1, (z0 + z1) / 2), kutu('#ffd34d', 1.99, .12, z1 - z0, 0, 1.42, (z0 + z1) / 2)); for (let i = 0; i <= n; i++) for (const a of [-.92, .92]) p.push(kutu('#fff6e6', .1, 1.4, .1, a, 2, z0 + .1 + (z1 - z0 - .2) * i / n)); for (let i = 0; i < n; i++) p.push(kutu('#7a4a2c', 1.7, .55, .12, 0, 1.65, z0 + .7 + i * (z1 - z0) / n));
  if (on) p.push(silindir('#e8324f', .85, .85, 3.6, 0, 1.45, 3.4, 16, Math.PI / 2), silindir('#ffd34d', .88, .88, .16, 0, 1.45, 4.4, 16, Math.PI / 2), silindir('#0f3d4c', .7, .7, .1, 0, 1.45, 5.22, 16, Math.PI / 2), yildiz('#ffd34d', .4, 0, 1.6, 5.3), silindir('#0f3d4c', .3, .2, .75, 0, 2.5, 4.3, 12), kutu('#ffd34d', 2, .3, .4, 0, .5, 5.2), kutu('#fff6e6', .1, 1.4, .1, .92, 2, 4.9), kutu('#fff6e6', .1, 1.4, .1, -.92, 2, 4.9));
  for (let i = 0; i < 4; i++) for (const a of [-.9, .9]) p.push(silindir('#ffd34d', .42, .42, .16, a, .42, -4 + i * 2.7, 14, 0, Math.PI / 2), silindir('#26323a', .16, .16, .2, a, .42, -4 + i * 2.7, 8, 0, Math.PI / 2)); return sik(birles(p));
};
function cicekGeo() {                  // üstünden atlanan çiçeklik
  const p = [kutu('#c4552f', 2.1, .62, .8, 0, .31, 0), kutu('#fff6e6', 2.2, .12, .9, 0, .62, 0)]; for (let i = -2; i <= 2; i++) p.push(kutu('#ffffff', .2, .6, .04, i * .42, .31, .41), yaprak('#4f9e58', .3, i * .42, .75, 0, .7, i), yaprak(i % 2 ? '#ffd34d' : '#ff3d5e', .24, i * .42, .93, .06, .7, i + 3)); return sik(birles(p));
}
function pergolaGeo() {                // altından kayılan çardak
  const p = []; for (const x of [-1, 1]) p.push(kutu('#7a4a2c', .2, 3.3, .24, x, 1.65, 0), kutu('#8d979d', .4, .12, .5, x, .06, 0)); p.push(kutu('#8b5a36', 2.3, 1.5, .26, 0, KIRIS_ALT + .92, 0), kutu('#ffd34d', 2.3, .16, .34, 0, KIRIS_ALT + .1, 0));
  for (const x of [-.55, .55]) p.push(kutu('#ffffff', .16, .5, .1, x, KIRIS_ALT + 1.1, .14), kutu('#ffffff', .16, .44, .1, x - .13, KIRIS_ALT + .76, .14, 0, 0, .8), kutu('#ffffff', .16, .44, .1, x + .13, KIRIS_ALT + .76, .14, 0, 0, -.8));
  for (let i = 0; i < 6; i++) p.push(yaprak(i % 2 ? '#b06fd0' : '#4f9e58', .36, -1.1 + i * .44, KIRIS_ALT + 1.85, 0, .7, i)); return sik(birles(p));
}
/** Alev: ortada kıvrılan uzun bir dil, çevresinde kısa diller. Dibi sarı, ucu kızıl. */
function alevGeo() {
  const dil = (r, y0, y1, x, z, ac, kiv) => { const P = [0, .1, .25, .42, .6, .8, 1].map(u => new THREE.Vector2(r * [0, .72, 1, .86, .54, .22, 0][Math.round([0, .1, .25, .42, .6, .8, 1].indexOf(u))], y0 + (y1 - y0) * u)), g = boya(new THREE.LatheGeometry(P, 7), '#ffffff'), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = (p.getY(i) - y0) / (y1 - y0); p.setX(i, p.getX(i) + x + x * ac * u * u + Math.sin(u * 4.2) * kiv * u); p.setZ(i, p.getZ(i) + z + z * ac * u * u); } return g; };
  const g = birles([dil(.27, -.38, .66, 0, 0, 0, .13), ...[0, 1, 2].map(i => { const a = i * 2.094 + .3; return dil(.17, -.34, .2 + i * .09, Math.cos(a) * .19, Math.sin(a) * .19, 1.1, .02); })]); g.computeVertexNormals();
  const p = g.attributes.position, c = g.attributes.color, A = [C('#ffd23f'), C('#ff8a14'), C('#f0380f')]; for (let i = 0; i < p.count; i++) { const u = Math.min(1, Math.max(0, (p.getY(i) + .38) / .98)), q = u < .45 ? A[0].clone().lerp(A[1], u / .45) : A[1].clone().lerp(A[2], (u - .45) / .55); c.setXYZ(i, Math.sqrt(q.r), Math.sqrt(q.g), Math.sqrt(q.b)); } return g;
}
const gucGeo = {
  miknatis: () => birles([boya(new THREE.TorusGeometry(.32, .13, 8, 14, Math.PI), '#e8324f').rotateZ(Math.PI), ...[-.32, .32].flatMap(x => [kutu('#e8324f', .25, .2, .25, x, .1), kutu('#ffffff', .26, .18, .26, x, .28)])]),
  kalkan: () => birles([silindir('#ffffff', .46, .46, .1, 0, 0, 0, 6, Math.PI / 2), silindir('#2f7df0', .38, .38, .14, 0, 0, 0, 6, Math.PI / 2), kutu('#ffffff', .1, .42, .18), kutu('#ffffff', .42, .1, .18)]),
  ikikat: () => birles([silindir('#ffd34d', .48, .48, .12, 0, 0, 0, 16, Math.PI / 2), ...[-1, 1].flatMap(y => [kutu('#0f3d4c', .1, .34, .16, -.2, 0, 0, 0, 0, y * .75), kutu('#0f3d4c', .09, .09, .16, .06, y > 0 ? .2 : -.2), kutu('#0f3d4c', .3, .08, .16, .2, y > 0 ? .2 : -.2)]), kutu('#0f3d4c', .3, .08, .16, .2, 0), kutu('#0f3d4c', .08, .2, .16, .31, .1), kutu('#0f3d4c', .08, .2, .16, .09, -.1)]),
  roket: () => birles([silindir('#ffffff', .2, .22, .6, 0, 0, 0), boya(new THREE.ConeGeometry(.2, .32, 10), '#ff6a1a').translate(0, .46, 0), ...[0, 1, 2].map(i => kutu('#ff6a1a', .05, .3, .26, Math.sin(i * 2.09) * .24, -.22, Math.cos(i * 2.09) * .24, i * 2.09)), boya(new THREE.ConeGeometry(.15, .4, 8).rotateX(Math.PI), '#36e3b4').translate(0, -.5, 0)]),
};
function dronGeo() {
  const p = [kure('#0f3d4c', .42, 0, 0, 0, 2), kure('#e8324f', .19, 0, .02, -.32, 2), kure('#ffffff', .07, .05, .1, -.48), kure('#ff5470', .13, 0, .1, .36), kutu('#ffd34d', .5, .06, .1, 0, -.12, .4)];
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) p.push(kutu('#5b8e94', .6, .07, .1, x * .4, .12, z * .3, -x * z * .6), silindir('#c3d6d4', .3, .3, .03, x * .68, .24, z * .5, 12), silindir('#0f3d4c', .05, .05, .16, x * .68, .18, z * .5, 6)); return birles(p);
}

/** Dronun kapattığı şerit: yerde akan uyarı okları, yanlarda alçak bir ışık perdesi. Boyu 1 metredir, sahnede uzatılır. */
function isinGeo() { const P = [], U = [], I = [], N = 8, yuz = (a, b, tip) => { const s = P.length / 3; for (let i = 0; i <= N; i++) for (const [q, v] of [[a, 0], [b, 1]]) { P.push(q[0], q[1], i / N - .5); U.push(v, tip); } for (let i = 0; i < N; i++) { const k = s + i * 2; I.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } }; yuz([-1.08, .07], [1.08, .07], 0); yuz([-1.08, .07], [-1.08, 1.15], 1); yuz([1.08, .07], [1.08, 1.15], 1); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); return g; }
const isinMat = () => new THREE.ShaderMaterial({ uniforms: { rota: rotaU, saat: ORTAK.saat }, transparent: true, depthWrite: false, side: THREE.DoubleSide,
  vertexShader: `${BUK} varying vec2 vU; varying float vS; void main(){ vU=uv; vS=position.z*length(modelMatrix[2].xyz); vec4 p=modelViewMatrix*vec4(position,1.); p.xyz+=kivrim((modelMatrix*vec4(position,1.)).z); gl_Position=projectionMatrix*p; }`,
  fragmentShader: `uniform float saat; varying vec2 vU; varying float vS; void main(){ float n=.8+.2*sin(saat*14.); if(vU.y>.5){ gl_FragColor=vec4(.9,.04,.04,(1.-vU.x)*(1.-vU.x)*.75*n); } else { float x=abs(vU.x-.5)*2.; float c=smoothstep(.42,.5,abs(fract((vS+x*1.1)*.5-saat*1.4)-.5)*2.); float k=smoothstep(.86,.9,x); gl_FragColor=vec4(mix(mix(vec3(.62,.01,.03),vec3(1.,.3,.02),c*.9),vec3(1.,.75,.5),k),.82*n+.15*k); }
    #include <colorspace_fragment>
  }` });
/** Meydan okuma bayrağı: iki direk arasında ad, yerde damalı çizgi. Hepsi tek dokuda. */
function bayrakGeo() {
  const P = [], U = [], I = [], dort = (a, b, c, e, u) => { const s = P.length / 3; P.push(...a, ...b, ...c, ...e); U.push(u[0], u[1], u[2], u[1], u[2], u[3], u[0], u[3]); I.push(s, s + 1, s + 2, s, s + 2, s + 3); }, D = [.005, .02, .03, .2];
  dort([-3.9, 4.1, 0], [3.9, 4.1, 0], [3.9, 5.5, 0], [-3.9, 5.5, 0], [0, .35, 1, 1]); dort([-3.6, .075, .9], [3.6, .075, .9], [3.6, .075, -.9], [-3.6, .075, -.9], [.05, .01, 1, .31]);
  for (const x of [-4, 4]) for (const [a, b] of [[[-.09, 0], [.09, 0]], [[0, -.09], [0, .09]]]) dort([x + a[0], 0, a[1]], [x + b[0], 0, b[1]], [x + b[0], 5.8, b[1]], [x + a[0], 5.8, a[1]], D);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); return g;
}

/** Dönen kuyruğun bıraktığı iz: ucu turkuaz, arkaya doğru sönen üç kanat. */
function pervaneGeo() {
  const P = [], K = [], I = [], a = C('#ff7a22'), b = C('#36e3b4'), N = 14, HL = [.25, .62, .8, 1]; for (let k = 0; k < 3; k++) for (let i = 0; i <= N; i++) { const u = i / N, f = -u * 1.75 - k * Math.PI * 2 / 3; HL.forEach((r, j) => { P.push(Math.sin(f) * r, 0, Math.cos(f) * r); const c = j > 1 ? b : a; K.push(c.r, c.g, c.b, (1 - u) ** 1.6 * (k ? .5 : .85) * (j ? 1 : 0)); if (i < N && j < 3) { const q = (k * (N + 1) + i) * 4 + j; I.push(q, q + 1, q + 4, q + 1, q + 5, q + 4); } }); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(K, 4)); g.setIndex(I); return g;
}

const ZAMAN = [ // gökyüzü üst, alt/sis, güneş, güneş gücü, ortam, ortam gücü, zemin yansıması, gece
  ['#1f8fd6', '#cfeef2', '#ffedc4', 3.1, '#dcecff', 1.75, '#c79a6a', 0], ['#5a4fc4', '#ffb98a', '#ffc083', 2.9, '#efd6f4', 1.7, '#c47a5a', .45],
  ['#0d1246', '#4b4696', '#a9bcff', 1.25, '#9fa8ff', 1.75, '#4a3f7a', 1], ['#3a86d4', '#ffd3bd', '#ffdcb0', 2.8, '#e8e6ff', 1.7, '#c98f6a', .12],
].map(z => z.map(v => typeof v === 'string' ? C(v) : v));
/** Kalite basamakları: [en yüksek piksel oranı, gölge, parça sayısı, ince ayrıntılı parça, hale] */
const KALITE = [[2, true, 6, 2, true], [1.5, true, 6, 2, true], [1.15, true, 6, 1, true], [1, false, 5, 1, true], [.75, false, 5, 0, false]];

// ------------------------------------------------------------------ sahne
export class Sahne {
  constructor(tuval, azHareket) {
    this.az = azHareket; const R = this.R = new THREE.WebGLRenderer({ canvas: tuval, antialias: true, powerPreference: 'high-performance', stencil: false });
    R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap;
    const S = this.S = new THREE.Scene(); S.matrixAutoUpdate = false; S.fog = new THREE.Fog('#c9f1ea', 55, 190); this.K = new THREE.PerspectiveCamera(55, 1, .2, 600);
    this.gunes = new THREE.DirectionalLight('#fff', 2.5); this.gunes.position.set(...GUNES); const g = this.gunes.shadow; this.gunes.castShadow = true; g.mapSize.set(1024, 1024); Object.assign(g.camera, { left: -9, right: 9, top: 22, bottom: -16, near: 1, far: 60 }); g.bias = -.0012; g.normalBias = .03;
    this.gunes.target.position.set(0, 0, -5); this.ortam = new THREE.HemisphereLight('#fff', '#c79a6a', 1.7); S.add(this.gunes, this.gunes.target, this.ortam);
    // Gökyüzü en son ve yalnız boş kalan piksellere çizilir; bulutlar hazır gürültü dokusundan okunur.
    this.gokMat = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { a: ORTAK.gokA, b: ORTAK.gokB, gece: ORTAK.gece, t: ORTAK.saat, doku: DOKU, bulut: { value: 0 }, g: { value: C('#fff') } },
      vertexShader: 'varying vec3 v; void main(){ v=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position.z=gl_Position.w*.99999; }',
      fragmentShader: `varying vec3 v; uniform vec3 a,b,g; uniform float t,gece,bulut; uniform sampler2D doku;
        void main(){ vec3 n=normalize(v); float h=clamp(n.y*1.9+.06,0.,1.); vec3 c=mix(b,a,pow(h,.62)); vec2 p=vec2(atan(n.x,-n.z),n.y);
          vec2 y=vec2((p.x+.34)*max(.55,1.-n.y*.5),n.y-.33); float s=length(y); c+=g*(.5*exp(-s*6.5)+.22*exp(-s*2.2))*(1.-gece*.45); 
          float disk=smoothstep(.062,.056,s); float ay=smoothstep(.06,.054,length(y-vec2(.032,.02)));
          vec2 q=n.xz/max(.09,n.y+.1); float n1=texture2D(doku,q*.045+t*.0009).a, n2=texture2D(doku,q*.13-t*.0013).a; float k=smoothstep(.56-bulut*.3,.76-bulut*.2,n1*.68+n2*.38)*smoothstep(.02,.2,n.y);
          vec2 yp=p*vec2(34.,40.), yi=floor(yp); float rs=fract(sin(dot(yi,vec2(12.98,78.23)))*43758.5); float yl=step(.86,rs)*smoothstep(.16,.02,length(fract(yp)-.5))*(.6+.4*sin(t*2.+rs*90.));
          c+=yl*gece*gece*smoothstep(.05,.3,n.y)*(1.-k); c=mix(c,mix(g*1.12,g*1.05,1.),mix(disk,disk*(1.-ay*.96),gece));
          vec3 bul=mix(mix(vec3(1.),g,.35),mix(a,b,.55),clamp(gece*1.1+(n2-.5)*1.2,0.,1.)); c=mix(c,bul,k*(.82-gece*.45));
          float d1=.085+.03*sin(p.x*3.1+.6)+.02*sin(p.x*7.3+2.)+.007*sin(p.x*19.), d2=.045+.022*sin(p.x*4.7+4.)+.014*sin(p.x*11.)+.005*sin(p.x*31.);
          c=mix(c,mix(b,a,.3),smoothstep(.003,-.003,n.y-d1)*.8); c=mix(c,mix(b,a,.46),smoothstep(.003,-.003,n.y-d2)*smoothstep(-.03,.03,n.y)*.85); c=mix(c,b,smoothstep(.05,-.02,n.y)); gl_FragColor=vec4(c,1.);
          #include <colorspace_fragment>
        }` });
    this.gok = new THREE.Mesh(new THREE.SphereGeometry(400, 24, 16), this.gokMat); this.gok.frustumCulled = false; this.gok.renderOrder = 9; S.add(this.gok);
    tabelaCiz(); tramCiz(); document.fonts?.load('800 56px "Baloo 2"', 'ğİşçöüÇ').then(() => { tabelaCiz(); tramCiz(); }, () => {});
    this.haleGece = haleMat(); this.haleFar = haleMat(); this.ikazMat = bukuk(new THREE.MeshBasicMaterial({ color: '#ffb000' })); this.haleAlev = haleMat(); this.haleAlev.guc.value = .3;
    this.pGeo = {}; this.bekleyen = []; for (const v of [4, 0, 6, 1, 3, 2, 5]) this.bekleyen.push([0, v]); for (const v of [4, 1, 5, 3, 0, 2, 6, 7]) for (const b of [1, 8, 2, 3, 4, 5, 6, 7]) if (v < 6 || [2, 4, 5, 6].includes(b)) this.bekleyen.push([b, v]);
    this.parcaKur = () => { const G = new THREE.Group(), k = {}; for (const [ad, m] of [['yol', yolMalzeme(0)], ['zemin', ZEMIN], ['kati', MAT], ['ince', MAT], ['cam', PENCERE], ['tabela', TABELA_MAT], ['hale', this.haleGece]]) { const q = k[ad] = new THREE.Mesh(bosGeo(), m); q.receiveShadow = ad === 'yol' || ad === 'zemin'; q.matrixAutoUpdate = false; q.frustumCulled = false; G.add(q); } G.k = k; S.add(G); return G; }; this.parcalar = Array.from({ length: PARCA_N }, this.parcaKur); this.yanlar = [this.parcaKur(), this.parcaKur()];
    this.geo = { alcak: alcakGeo(), kiris: kirisGeo(), rampa: rampaGeo(), teras: terasGeo(), trenon: trenGeo(1), trenorta: trenGeo(0), cicek: cicekGeo(), pergola: pergolaGeo(), far: farGeo(), ikaz: ikazGeo(), halat: halatGeo(HALAT, a => ipY({ s0: 0, s1: HALAT }, a) + ASKI), ok1: okGeo(1), 'ok-1': okGeo(-1), ok0: okGeo(0), kapak: kapakGeo(), kapakT: kapakTabela(), esya: Object.fromEntries(Object.entries(esyaGeo).map(([k, f]) => [k, sik(f())])), guc: Object.fromEntries(Object.entries(gucGeo).map(([k, f]) => [k, sik(f())])) };
    for (const c of [0, 1]) for (const u of ['tek', 'on', 'orta']) this.geo['tram' + c + u] = tramGeo(c, u);
    this.havuz = {}; this.canli = new Map(); this.gorunen = new Set();
    this.alevler = new THREE.InstancedMesh(alevGeo(), PARLAK, 260); this.alevler.frustumCulled = false; S.add(this.alevler);
    const hg = new THREE.PlaneGeometry(2, 2); hg.setAttribute('color', new THREE.BufferAttribute(new Uint8Array([255, 120, 30, 0, 255, 120, 30, 0, 255, 120, 30, 0, 255, 120, 30, 0]), 4, true)); this.alevHale = new THREE.InstancedMesh(hg, this.haleAlev, 260); this.alevHale.instanceMatrix = this.alevler.instanceMatrix; this.alevHale.frustumCulled = false; this.alevHale.renderOrder = 10; S.add(this.alevHale);
    this.pMat = bukuk(new THREE.MeshBasicMaterial()); this.pm = new THREE.InstancedMesh(new THREE.OctahedronGeometry(1, 0), this.pMat, 180); this.pm.frustumCulled = false; this.pm.setColorAt(0, C('#fff')); S.add(this.pm); this.toz = []; this.renkler = {};
    // Toplanan alevler tilkiye uçar; alımlarda ışık halkası açılır.
    this.ucan = []; this.halkalar = []; this.halkaM = new THREE.InstancedMesh(new THREE.RingGeometry(.8, 1, 32), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, side: THREE.DoubleSide }), 16); this.halkaM.setColorAt(0, C('#000')); this.halkaM.frustumCulled = false; this.halkaM.renderOrder = 11; this.halkaM.count = 0; S.add(this.halkaM); this.kDus = { x: 0, v: 0, sifirla() { this.x = this.v = 0; } };
    const tg = tutamacGeo(); this.tutamac = [-1, 0, 1].map(l => { const m = new THREE.Mesh(tg, MAT); m.visible = false; m.frustumCulled = false; m.castShadow = true; m.sal = m.hiz = 0; S.add(m); return m; });   // üç halatın tutamağı birlikte ilerler
    this.pervane = new THREE.Mesh(pervaneGeo(), new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide })); this.pervane.visible = false; this.pervane.frustumCulled = false; this.pervane.renderOrder = 11; S.add(this.pervane);
    // Dron kapışması ve meydan okuma bayrağı
    this.isinMat = isinMat(); this.isinGeo = isinGeo(); this.boss = new THREE.Mesh(sik(dronGeo()), MAT); this.boss.visible = false; this.boss.frustumCulled = false; S.add(this.boss); this.bossG = 0; this.bossDus = 0; this.bossVur = 0; this.atis = [];
    const ig = new THREE.CylinderGeometry(.05, .34, 1, 8, 8, true).translate(0, .5, 0); this.isinlar = [0, 1].map(() => { const m = new THREE.Mesh(ig, this.isikMat ||= bukuk(new THREE.MeshBasicMaterial({ color: '#ff1f1f', transparent: true, opacity: .62, depthWrite: false, side: THREE.DoubleSide, fog: false }))); m.visible = false; m.frustumCulled = false; m.renderOrder = 11; S.add(m); return m; });
    const bt = document.createElement('canvas'); bt.width = 1024; bt.height = 256; this.bayrakDoku = new THREE.CanvasTexture(bt); this.bayrakDoku.colorSpace = THREE.SRGBColorSpace; this.bayrakM = new THREE.Mesh(bayrakGeo(), bukuk(new THREE.MeshBasicMaterial({ map: this.bayrakDoku, side: THREE.DoubleSide }))); this.bayrakM.visible = false; this.bayrakM.frustumCulled = false; S.add(this.bayrakM);
    // Yağış: tek çizimde kar, yağmur ya da yaprak; kameranın çevresindeki kutuda döner.
    const YN = 520, yb = new Float32Array(YN * 12), yu = new Float32Array(YN * 8), yi = []; for (let i = 0; i < YN; i++) { const q = [Math.random() * 30, Math.random() * 15, Math.random() * 36]; for (let j = 0; j < 4; j++) { yb.set(q, (i * 4 + j) * 3); yu.set([j & 1 ? 1 : -1, j & 2 ? 1 : -1], (i * 4 + j) * 2); } yi.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 2, i * 4 + 1, i * 4 + 3); }
    const yg = new THREE.BufferGeometry(); yg.setAttribute('position', new THREE.BufferAttribute(yb, 3)); yg.setAttribute('uv', new THREE.BufferAttribute(yu, 2)); yg.setIndex(yi);
    this.yagMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { saat: ORTAK.saat, yol: { value: 0 }, tip: { value: 0 }, guc: { value: 0 }, c1: { value: C('#fff') }, c2: { value: C('#fff') } },
      vertexShader: `uniform float saat,yol,tip; varying vec2 vU; varying float vR; void main(){ vU=uv; vR=fract(position.x*7.31+position.z*3.7); vec3 h=vec3(30.,15.,36.), p=position; float hiz=tip<.5?2.2:tip<1.5?17.:1.5; p.y-=saat*hiz*(.75+vR*.5); p.z+=yol; if(tip!=1.) p.xz+=vec2(sin(saat*1.3+vR*40.),cos(saat+vR*30.))*.7;
        vec3 k=cameraPosition+vec3(0.,1.,-14.); p=mod(p-k+h*.5,h)-h*.5+k; vec4 v=viewMatrix*vec4(p,1.); vec2 b=tip<.5?vec2(.045+.04*vR):tip<1.5?vec2(.018,.42):vec2(.1,.075+.05*abs(sin(saat*3.+vR*50.))); vec2 q=uv*b; if(tip>1.5){ float a=saat*2.*(vR-.5)*3.+vR*9.; q=mat2(cos(a),sin(a),-sin(a),cos(a))*q; } v.xy+=q; gl_Position=projectionMatrix*v; }`,
      fragmentShader: `uniform float tip,guc; uniform vec3 c1,c2; varying vec2 vU; varying float vR; void main(){ float d=length(tip>1.5?vU*vec2(1.,1.+.5*vU.x):vU); float a=tip<.5?smoothstep(1.,.3,d)*.9:tip<1.5?.62*(1.-abs(vU.y)):step(d,.95); gl_FragColor=vec4(mix(c1,c2,vR),a*step(vR,guc)); if(gl_FragColor.a<.02) discard;
        #include <colorspace_fragment>
      }` });
    this.yagis = new THREE.Mesh(yg, this.yagMat); this.yagis.frustumCulled = false; this.yagis.renderOrder = 12; S.add(this.yagis); this.mevsimSec = -1; this.mevsimBas = [3, 3, 0, 0, 0, 1, 1, 1, 2, 2, 2, 3][new Date().getMonth()];
    this.kelMat = bukuk(new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide })); this.kelebekler = new THREE.InstancedMesh(birles([1, -1].flatMap(a => [boya(new THREE.CircleGeometry(.17, 8), a > 0 ? '#ff8a2a' : '#ff8a2a').translate(a * .16, .06, 0), boya(new THREE.CircleGeometry(.11, 8), '#ffd34d').translate(a * .12, -.12, 0)])).rotateX(-1), this.kelMat, 22); this.kelebekler.frustumCulled = false; S.add(this.kelebekler);
    this.sapma = this.on = this.gokYaw = this.gunYaw = this.dususT = 0; this.kolE = 0; this.yol = 0; this.ortamRenk = C('#aeb9c4');
    this.dron = new THREE.Mesh(sik(dronGeo()), MAT); this.dron.visible = false; this.dron.scale.setScalar(.72); S.add(this.dron); this.dronZ = 9; this.kopek = new Kopek(); S.add(this.kopek.g); this.kopekZ = 9; this.binY = 0; this.dostMenu = false;
    this.balon = new THREE.Mesh(new THREE.IcosahedronGeometry(1.35, 3), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { saat: ORTAK.saat }, vertexShader: 'varying vec3 n,p; void main(){ n=normalize(normalMatrix*normal); vec4 q=modelViewMatrix*vec4(position,1.); p=q.xyz; gl_Position=projectionMatrix*q; }', fragmentShader: 'varying vec3 n,p; uniform float saat; void main(){ float k=1.-abs(dot(normalize(n),normalize(p))); gl_FragColor=vec4(vec3(.35,.8,1.)*(k*k*1.1+.07+.05*sin(p.y*14.+saat*7.)),1.); }' })); S.add(this.balon);
    this.halka = new THREE.Mesh(new THREE.TorusGeometry(1.3, .05, 6, 28).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ff5470', transparent: true, opacity: .7 })); S.add(this.halka);
    this.leke = new THREE.Mesh(new THREE.CircleGeometry(.62, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#1d1238', transparent: true, opacity: .38, depthWrite: false })); S.add(this.leke);
    // Hız çizgileri: roketteyken ve çok hızlıyken kameranın çevresinden akar.
    const cz = []; for (let i = 0; i < 26; i++) { const a = i * 2.4, q = 3.2 + (i * 7 % 10) * .28; cz.push(new THREE.PlaneGeometry(.035, 5).rotateX(-Math.PI / 2).rotateZ(a + Math.PI / 2).translate(Math.cos(a) * q, Math.sin(a) * q, -(i * 13 % 26) * 1.6)); }
    this.hizMat = new THREE.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, fog: false }); this.hizCiz = new THREE.Mesh(birles(cz.map(q => { q.deleteAttribute('uv'); q.deleteAttribute('normal'); return q; })), this.hizMat); this.hizCiz.frustumCulled = false; this.hizCiz.renderOrder = 11; S.add(this.hizCiz);
    this.goz = new Goz(this.giysiMat = this.kenarIsik(new THREE.MeshLambertMaterial({ vertexColors: true }), true)); this.K.add(this.goz.g); S.add(this.K); this.gozMod = false; this.gozT = 0; this.gozY = 1.22; this.gizli = false; this.tilki = new THREE.Group(); S.add(this.tilki); this.t = 0; this.kam = V(0, 1.6, 4.4); this.bak = V(0, 1, 0); this.kp = V(0, 0, 0); this.bk = V(0, 0, 0); this.gv = V(0, 0, 0); this.sars = 0; this.kareler = []; this.m = new THREE.Object3D(); this.ezil = 0; this.yerdeydi = true;
    this.basamak = matchMedia('(pointer:coarse)').matches ? 1 : 0; this.kaliteUygula(this.basamak);
  }
  /** Parça geometrisini ilk istendiğinde üretir; kalanlar menüde boş zamanda hazırlanır. */
  parcaAl(b, v) { return (this.pGeo[b] ||= {})[v] ||= parca(b, v); }
  hazirla() {
    const L = this.bekleyen, o = this.oyun; if (!L.length) return; let i = 0;
    if (o && !this.menude) { const ist = o.bacak.filter(B => B.no >= o.p.kol).flatMap(B => [B.b, ...(B.sec || [])]); i = Math.max(0, L.findIndex(q => ist.includes(q[0]))); }   // koşarken önce yaklaşan bölgeler
    const [q] = L.splice(i, 1); this.parcaAl(...q); (window.requestIdleCallback || (f => setTimeout(f, 30)))(() => this.hazirla(), { timeout: this.menude ? 250 : 900 });
  }
  /** Açılışta ilk bölgeyi ve bütün yol dokularını hazırlar; koşu başlarken takılma olmaz. */
  async ilkHazirlik(o) { for (const b of [0, 2, 3, 4]) { this.R.initTexture(yolMalzeme(b).map); await new Promise(r => setTimeout(r)); } while (this.bekleyen[0]?.[0] === 0) { this.parcaAl(...this.bekleyen.shift()); await new Promise(r => setTimeout(r)); }
    // Kalkan, dron, halat gibi sonradan çıkanlar da bir kez çizilir; gölgelendiriciler koşu sırasında derlenmez.
    this.ciz(0, o, 'kos'); const gizli = [], kirp = [], bos = []; this.S.traverse(q => { if (q.isMesh && !q.geometry.attributes.position?.count) { if (q.visible) bos.push(q); q.visible = false; return; } if (!q.visible) { gizli.push(q); q.visible = true; } if (q.frustumCulled) { kirp.push(q); q.frustumCulled = false; } }); this.R.render(this.S, this.K);
    for (const q of gizli) q.visible = false; for (const q of bos) q.visible = true; for (const q of kirp) q.frustumCulled = true; this.temizle();
  }
  async yukle(ilerle) {
    const L = new GLTFLoader(); L.register(p => { p.textureLoader = new THREE.TextureLoader(p.options.manager); return { name: 'innox_doku' }; });
    // Model, base64 .glb olarak JSON içinde durur: herkese açık bağlantıda .glb dosyası sunulmuyor.
    const y = await (window.innoxModel || fetch('innox-model.json')); if (!y.ok) throw new Error('model ' + y.status);
    const okur = y.body.getReader(), P = []; let top = 0; for (;;) { const { done, value } = await okur.read(); if (done) break; P.push(value); ilerle(top += value.length); }
    const [b64] = JSON.parse(await new Blob(P).text()), ham = Uint8Array.from(atob(b64), c => c.charCodeAt(0));
    const g = await L.parseAsync(ham.buffer, '');
    g.scene.scale.setScalar(OLCEK); g.scene.traverse(o => { if (o.isMesh) { o.castShadow = (o.geometry.index?.count || 0) > 6000; o.frustumCulled = false; const e = o.material, m = o.material = (e.sade ||= new THREE.MeshStandardMaterial({ name: e.name, map: e.map, color: e.color, emissive: e.emissive, emissiveMap: e.emissiveMap, emissiveIntensity: e.emissiveIntensity, normalMap: e.normalMap, side: e.side, transparent: e.transparent, alphaTest: e.alphaTest, vertexColors: e.vertexColors })); m.metalness = 0; m.roughness = Math.max(.55, e.roughness ?? .7); this.kenarIsik(m); } });
    this.kemik = {}; g.scene.traverse(o => { if (o.isSkinnedMesh) o.skeleton.bones.forEach((k, i) => { if (['bas', 'gogus'].includes(k.name) && !this.kemik[k.name]) { const G = new THREE.Group(); G.matrixAutoUpdate = false; G.matrix.copy(o.skeleton.boneInverses[i]); k.add(G); this.kemik[k.name] = G; } }); });
    this.sadelestir(g.scene); this.h = new Hareket(g.scene, g.animations, this.az); this.tilki.add(this.h.eksen);
    this.uc = g.scene.getObjectByName('damla_buyuk'); this.kollar = ['ust_kol_L', 'on_kol_L', 'ust_kol_R', 'on_kol_R'].map(n => g.scene.getObjectByName(n)); this.oyna('Bekleme', 0);
    // Koşu sırasında takılma olmasın diye bütün malzemeleri şimdiden derle.
    const on = [['tram0tek', TRAM_MAT], ['far', this.haleFar], ['ikaz', this.ikazMat], ['alcak', MAT], ['isin', this.isinMat]].map(([k, m]) => { const q = new THREE.Mesh(this.geo[k] || this.isinGeo, m); q.receiveShadow = q.castShadow = m !== this.haleFar; this.S.add(q); return q; });
    try { await this.R.compileAsync(this.S, this.K); } catch { this.R.compile(this.S, this.K); } on.forEach(q => q.removeFromParent());
  }
  /** Tüy ve kumaşa gökyüzü renginde kenar ışığı. */
  kenarIsik(m, kare) {
    m.onBeforeCompile = s => { Object.assign(s.uniforms, { gokB: ORTAK.gokB }); if (kare) s.vertexShader = s.vertexShader.replace('#include <color_vertex>', '#include <color_vertex>\n vColor.rgb *= vColor.rgb; vColor.a = 1.;');
      s.fragmentShader = 'uniform vec3 gokB;\n' + s.fragmentShader.replace('#include <opaque_fragment>', 'float kn = 1. - max(0., dot(normalize(vNormal), normalize(vViewPosition))); outgoingLight += (gokB*.55+vec3(.16,.1,.04))*pow(kn,3.4)*.5;\n#include <opaque_fragment>'); };
    m.customProgramCacheKey = () => 'kenar' + !!kare; return m;
  }
  /** giyilen: { bas, goz, boyun } -> kostüm adı */
  giydir(giyilen) {
    this.giysi ||= {};
    for (const yuva of ['bas', 'goz', 'boyun']) {
      const ad = KOSTUM[giyilen[yuva]] ? giyilen[yuva] : null, e = this.giysi[yuva]; if (e?.ad === ad) continue; if (e?.m) { e.m.removeFromParent(); e.m.geometry.dispose(); }
      let m = null; if (ad) { m = new THREE.Mesh(KOSTUM[ad].yap(), this.foxMat ||= this.kenarIsik(new THREE.MeshLambertMaterial({ vertexColors: true }), true)); m.castShadow = true; m.frustumCulled = false; this.kemik[yuva === 'boyun' ? 'gogus' : 'bas'].add(m); } this.giysi[yuva] = { ad, m };
    }
  }
  oyna(ad, gec, hiz) { this.h?.oyna(ad, gec, hiz); }
  /** Dokusuz gövde parçalarını tek çizimde toplar; yüz ayrıntılarını arkadan görünürken gizlenmek üzere ayırır. */
  sadelestir(kok) {
    this.yuz = []; const gr = new Map(); kok.traverse(o => { if (!o.isSkinnedMesh) return; const ad = o.material.name; if (/^(Agiz_|Dil_|Innox_Kapak)/.test(o.name) || ad === 'Innox_Agiz_Ici') this.yuz.push(o); else if (/Goz|Turuncu|Burun/.test(ad)) gr.set(o.parent, [...(gr.get(o.parent) || []), o]); });
    for (const [ust, L] of gr) if (L.length > 1) {
      const n = L.reduce((a, o) => a + o.geometry.attributes.position.count, 0), P = new Float32Array(n * 3), N = new Float32Array(n * 3), K = new Float32Array(n * 3), J = new Uint16Array(n * 4), W = new Float32Array(n * 4), I = []; let u = 0;
      for (const o of L) { const q = o.geometry.attributes, c = o.material.color, e = o.material.emissive; for (let i = 0; i < q.position.count; i++) { const k = u + i; P.set([q.position.getX(i), q.position.getY(i), q.position.getZ(i)], k * 3); N.set([q.normal.getX(i), q.normal.getY(i), q.normal.getZ(i)], k * 3); K.set([c.r + e.r * .5, c.g + e.g * .5, c.b + e.b * .5], k * 3); J.set([q.skinIndex.getX(i), q.skinIndex.getY(i), q.skinIndex.getZ(i), q.skinIndex.getW(i)], k * 4); W.set([q.skinWeight.getX(i), q.skinWeight.getY(i), q.skinWeight.getZ(i), q.skinWeight.getW(i)], k * 4); } for (const i of o.geometry.index.array) I.push(i + u); u += q.position.count; }
      const g = new THREE.BufferGeometry(); for (const [ad, a, m] of [['position', P, 3], ['normal', N, 3], ['color', K, 3], ['skinIndex', J, 4], ['skinWeight', W, 4]]) g.setAttribute(ad, new THREE.BufferAttribute(a, m)); g.setIndex(I);
      const m = new THREE.SkinnedMesh(g, this.kenarIsik(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .62, metalness: 0, side: L[0].material.side }))), o = L[0]; m.position.copy(o.position); m.quaternion.copy(o.quaternion); m.scale.copy(o.scale); ust.add(m); m.bind(o.skeleton, o.bindMatrix); m.castShadow = true; m.frustumCulled = false; for (const q of L) { q.removeFromParent(); q.geometry.dispose(); }
    }
  }
  boyut() { const w = innerWidth, h = innerHeight; this.R.setSize(w, h, false); this.K.aspect = w / h; this.dikey = w / h < .8; this.fov = this.dikey ? 66 : 54; this.K.fov = this.fov; this.K.updateProjectionMatrix(); }
  al(ad, geo, mat = MAT) { const m = (this.havuz[ad] ||= []).pop() || new THREE.Mesh(geo, mat); m.frustumCulled = false; m.havuzAd = ad; m.castShadow = m.receiveShadow = mat !== this.haleFar && mat !== this.ikazMat && mat !== this.isinMat; m.visible = true; m.rotation.set(0, 0, 0); if (!m.parent) { if (mat === this.haleFar) m.renderOrder = 10; this.S.add(m); } return m; }
  sal(L) { for (const m of L) { m.visible = false; this.havuz[m.havuzAd].push(m); } }
  temizle() { for (const L of this.canli.values()) this.sal(L); this.canli.clear(); this.toz.length = 0; this.dronZ = this.kopekZ = 9; this.binY = 0; this.sapma = this.on = this.gokYaw = this.gunYaw = this.dususT = this.kolE = 0; this.ucan.length = this.atis.length = 0; this.bossG = this.bossDus = this.bossVur = 0; this.boss.visible = this.bayrakM.visible = false; for (const m of this.isinlar) m.visible = false; this.geriT = 0; this.sonX = null; this.kDus.sifirla(); this.h?.sifirla(); this.gozT = 0; this.goz.ilk = true; this.yerdeydi = true; this.roketteydi = false; }
  /** Kemiği dünyada verilen yöne çevirir (halata tutunan kollar için). */
  yonelt(k, x, w = 1) { if (!k || w <= 0) return; const v = this.gv.set(x, 1, 0).normalize(), a = this.q1 ||= new THREE.Quaternion(), b = this.q2 ||= new THREE.Quaternion(); k.parent.getWorldQuaternion(a).invert(); a.multiply(b.setFromUnitVectors(YUKARI, v)); w < 1 ? k.quaternion.slerp(a, w) : k.quaternion.copy(a); k.updateMatrixWorld(true); }
  mevsimAl(o) { return this.mevsimSec >= 0 ? this.mevsimSec : this.ozel?.mevsim >= 0 ? this.ozel.mevsim : (this.mevsimBas + (o.p.kol >> 1)) % 4; }
  sac(n, x, y, z, renk, h = 4, r = .12, omur = .5) { if (this.gizli) { z -= 3; y -= .5; r *= .42; h *= .8; n = Math.ceil(n * .55); omur *= .8; } for (let i = 0; i < n && this.toz.length < 180; i++) this.toz.push({ x, y, z, vx: (Math.random() - .5) * h, vy: Math.random() * h * .9, vz: (Math.random() - .5) * h, r: r * (.6 + Math.random() * .7), t: omur, o: omur, c: this.renkAl(renk), g: 9 }); }
  /** Tilki Gözü'nde eşyalar göz hizasının altında ve küçüktür, yaklaştıkça yolu kapatmasın diye daha da küçülür. Alma mesafesi değişmez. */
  kuc(uzak) { return this.gizli ? .78 * Math.min(1, Math.max(.36, uzak / 13)) : 1; }
  get kucY() { return this.gizli ? .62 : 0; }
  /** Açılıp sönen ışık halkası. */
  patla(x, y, z, renk, boy = 1.6, sure = .38) { if (this.gizli) { z -= 3.4; y -= .75; boy *= .13; sure *= .75; this.goz.uzan = 1; } if (this.halkalar.length < 16) this.halkalar.push({ x, y, z, c: this.renkAl(renk), b: boy, t: 0, s: sure }); }
  konfeti(p) { for (const c of ['#f49f20', '#dc3030', '#ffffff', '#ffd34d']) for (const x of [-3, 0, 3]) this.sac(10, p.x + x, p.y + 2.5 + Math.abs(x) * .3, -5, c, 9, .16, 1.5); }
  alevUc(a, d) { if (this.ucan.length < 24) this.ucan.push({ x: a.serit * SERIT, y: a.y, z: d - a.z, t: 0 }); }
  /** Toplanan alev drona fırlar. */
  dronaAt(p) { if (this.atis.length < 12) this.atis.push({ x: p.x, y: p.y + (this.gizli ? .4 : 1.1), z: this.gizli ? -1.2 : -.3, t: 0 }); }
  dronDustu() { this.bossDus = .001; this.halkaAt(this.boss.position, '#ffd34d', 5); this.kivilcim(this.boss.position, 34, '#ffb347', 9, .2, .9); }
  halkaAt(q, renk, b) { if (this.halkalar.length < 16) this.halkalar.push({ x: q.x, y: q.y, z: q.z, c: this.renkAl(renk), b, t: 0, s: .5 }); }
  /** Oyuncudan uzaktaki bir noktada kıvılcım; Tilki Gözü küçültmesi uygulanmaz. */
  kivilcim(q, n, renk, h, r, omur) { for (let i = 0; i < n && this.toz.length < 180; i++) this.toz.push({ x: q.x, y: q.y, z: q.z, vx: (Math.random() - .5) * h, vy: (Math.random() - .3) * h, vz: (Math.random() - .5) * h, r: r * (.6 + Math.random() * .7), t: omur, o: omur, c: this.renkAl(renk), g: 9 }); }
  /** Yarışılan kişinin adı ve mesafesi bayrağa yazılır. */
  bayrakYaz(ad, m) {
    const c = this.bayrakDoku.image, x = c.getContext('2d'), yaz = (s, y, b, r) => { let n = b; x.fillStyle = r; do x.font = `800 ${n}px "Baloo 2","Trebuchet MS",sans-serif`; while (x.measureText(s).width > 940 && (n -= 3) > 24); x.fillText(s, 512, y); }; x.fillStyle = '#0c7f6c'; x.fillRect(0, 0, 1024, 168); x.fillStyle = '#ffd34d'; x.fillRect(0, 0, 1024, 9); x.fillRect(0, 158, 1024, 10); x.textAlign = 'center'; x.textBaseline = 'alphabetic'; yaz(ad, 92, 84, '#fff6e6'); yaz(m, 143, 46, '#ffd34d');
    for (let i = 0; i < 26; i++) for (let j = 0; j < 2; j++) { x.fillStyle = (i + j) % 2 ? '#0f3d4c' : '#fff6e6'; x.fillRect(48 + i * 38, 172 + j * 42, 38, 42); } x.fillStyle = '#fff6e6'; x.fillRect(0, 172, 46, 84); this.bayrakDoku.needsUpdate = true;
  }
  /** Bayrak köşeye ya da halata denk gelirse hemen önüne kayar. */
  bayrakCiz(o, d) {
    const m = this.bayrakM, F = o.meydan; if (!F || this.menude || F.m - d > 150 || F.m - d < -12) { m.visible = false; return; }
    let z = F.m; const B = o.bacakBul(z), son = !B.yon && !B.secilen; if (son && z > B.K + 6) { m.visible = false; return; } if (z > B.K - 9) z = B.K - 9; else if (z < B.z0 + 9) z = B.z0 + 9; if (B.ip && z > B.ip.s0 - 5 && z < B.ip.s1 + 4) z = B.ip.s0 - 5; m.visible = yerlestir(o, m, 0, 0, z, B.no);
  }
  kapismaCiz(o, dt, durum, yumus) {
    const A = o.arena, M = this.boss, p = o.p, t = this.t, d = p.d, akt = !this.menude && A?.durum === 1 && !o.bitti, L = akt ? o.engel.filter(e => e.tip === 'isin' && !e.yok && e.z + e.boy > d).sort((a, b) => a.z - b.z) : [], ilk = L.filter(e => e.z === L[0].z);
    if (this.bossDus > 0) { const u = this.bossDus += dt; M.position.x += dt * 4; M.position.y -= dt * u * 16; M.position.z += dt * o.hiz(d) * .3; M.rotation.x += dt * 7; M.rotation.z += dt * 9; if (u < .8 && !this.az) this.kivilcim(M.position, 1, '#5b6b72', 2, .3, .6); if (M.position.y < .3 || u > 1.4) { this.halkaAt(M.position, '#ff9a2e', 4); this.kivilcim(M.position, 26, '#ff9a2e', 9, .2, .7); this.bossDus = this.bossG = 0; M.visible = false; } }
    else { this.bossG += ((akt ? 1 : 0) - this.bossG) * yumus(akt ? 3 : 2); M.visible = this.bossG > .03 && !this.menude; this.bossVur = Math.max(0, this.bossVur - dt * 5); const g = this.bossG, hx = ilk.length ? ilk.reduce((a, e) => a + e.serit * SERIT, 0) / ilk.length * .6 : 0; M.position.set(M.position.x + (hx - M.position.x) * yumus(4), 4.3 + (1 - g) * 9 + Math.sin(t * 3) * .18, -15 - (1 - g) * 14); M.rotation.set(.3 - this.bossVur * .5, Math.PI + Math.sin(t * 1.7) * .12, Math.sin(t * 2.6) * .1 + this.bossVur * .3 * Math.sin(t * 60)); M.scale.setScalar(2.1 * (1 + this.bossVur * .12)); }
    this.isinlar.forEach((m, i) => { const e = ilk[i]; m.visible = !!e && e.z - d < 30 && this.bossG > .7 && !this.bossDus; if (!m.visible) return; const s = Math.max(e.z, Math.min(e.z + e.boy, d + 9)), h = this.gv.set(e.serit * SERIT, .1, d - s); m.position.copy(M.position).y -= .5; h.sub(m.position); m.scale.set(1.3, h.length(), 1.3); m.quaternion.setFromUnitVectors(YUKARI, h.normalize()); });
  }
  /** Özel günü açar ya da kapatır (null). */
  ozelKur(ad) {
    if (this.ozelAd === ad) return; this.ozelAd = ad; this.ozel = ad ? OZEL[ad] : null; for (const g of this.susler || []) g.removeFromParent(); this.susler = []; if (!ad) return;
    const G = susGeo(this.ozel.sus); this.haleSus ||= haleMat(); for (let i = 0; i < 4; i++) { const g = new THREE.Group(); for (const k in G) { const m = new THREE.Mesh(G[k], k === 'kati' ? MAT : k === 'hale' ? this.haleSus : susMat(k)); m.frustumCulled = false; if (k === 'hale') { m.renderOrder = 10; g.hale = m; } g.add(m); } g.visible = false; this.S.add(g); this.susler.push(g); }
  }
  /** Süsler parçaların birleştiği yere asılır; köşe ve halat bölümlerinde yer almaz. */
  susCiz(o, d, dt, gece) {
    if (!this.ozel) return; this.haleSus.guc.value = .28 + .5 * gece; const k0 = Math.floor((d - 48 - PARCA / 2 - 4) / PARCA) + 1;
    this.susler.forEach((g, i) => { const k = k0 + ((i - k0) % 4 + 4) % 4, z = orta(k) + PARCA / 2, B = o.bacakBul(z); g.visible = !(z < 40 || z > B.K - 8 || z < B.z0 + 8 || (B.ip && z > B.ip.s0 - 6 && z < B.ip.s1 + 6)) && yerlestir(o, g, 0, 0, z, B.no); if (g.hale) g.hale.visible = KALITE[this.basamak][4]; });
    if (this.ozel.fisek && !this.az && gece > .4 && (this.fisekT = (this.fisekT ?? 1) - dt) <= 0) { this.fisekT = 1.6 + Math.random() * 2.2; const y = (Math.random() < .5 ? -1 : 1) * (7 + Math.random() * 13); this.kivilcim({ x: this.K.position.x + y, y: 17 + Math.random() * 7, z: -52 - Math.random() * 14 }, 34, ['#ffd34d', '#ff6a8a', '#36e3b4', '#8fd0ff'][Math.random() * 4 | 0], 15, .46, 1.3); }
  }
  renkAl(r) { return this.renkler[r] ||= C(r); }

  ciz(dt, o, durum) {
    this.oyun = o;     dt = Math.min(dt, .1); this.t += dt; const p = o.p, t = this.t, d = p.d, yumus = k => 1 - Math.exp(-k * dt), Q = KALITE[this.basamak]; this.menude = durum === 'menu';
    // zaman ve kıvrım
    const u = (d / BOLGE_BOY + (this.ozel?.faz || 0)) % 4, i0 = u | 0, a = ZAMAN[i0], b = ZAMAN[(i0 + 1) % 4], q = THREE.MathUtils.smoothstep(u - i0, .7, 1), kr = (h, i) => h.lerpColors(a[i], b[i], q), ks = i => a[i] + (b[i] - a[i]) * q;
    kr(ORTAK.gokA.value, 0); kr(ORTAK.gokB.value, 1); kr(this.gokMat.uniforms.g.value, 2); this.S.fog.color.copy(ORTAK.gokB.value); this.gunes.color.copy(this.gokMat.uniforms.g.value); this.gunes.intensity = ks(3); kr(this.ortam.color, 4); this.ortam.intensity = ks(5); kr(this.ortam.groundColor, 6);
    const gece = ORTAK.gece.value = ks(7); ORTAK.saat.value = t; this.haleGece.guc.value = gece * .85; TRAM_MAT.emissiveIntensity = gece * .55;
    const dn = this.az ? 0 : this.dikey ? .75 : 1, yk = this.az ? .5 : 1;
    if (this.kolE !== p.kol) { const y = p.sonYon * Math.PI / 2; this.kolE = p.kol; this.sapma = this.az ? 0 : this.sapma + y; this.gokYaw += y; this.gunYaw += y; this.tilki.rotation.y += y; for (const z of this.toz) { const x = z.x - p.x; z.x = p.x + z.z * p.sonYon; z.z = -x * p.sonYon; } }   // köşe dönüldü: dünya çeyrek tur döner, kamera arkadan yetişir
    this.on += (-p.donus * .34 - this.on) * yumus(9); this.sapma *= 1 - yumus(8.5); this.gunYaw *= 1 - yumus(4); const gx = GUNES[0], gz = GUNES[2], gc = Math.cos(this.gunYaw), gs = Math.sin(this.gunYaw); this.gunes.position.set(gx * gc + gz * gs, GUNES[1], -gx * gs + gz * gc - 0);
    rotaHesapla(o, dn, yk); const egm = egim(o, d) * KALAN * yk; this.gok.rotation.set(-egm, yon(o, d) * dn + this.gokYaw, 0);
    // mevsim ve hava
    const mv = this.mevsimAl(o), yagmur = mv === 2 && p.kol % 2 === 1, hv = this.havaIlk ? yumus(.9) : 1, git = (u, v) => u.value += (v - u.value) * hv; this.havaIlk = true; git(ORTAK.kar, mv === 3 ? 1 : 0); git(ORTAK.sonbahar, mv === 2 ? 1 : 0); git(ORTAK.bahar, mv === 0 ? 1 : 0); git(ORTAK.islak, yagmur ? 1 : 0);
    const kap = mv === 3 ? .5 : yagmur ? .75 : mv === 2 ? .2 : 0; git(this.gokMat.uniforms.bulut, kap); const kp0 = this.gokMat.uniforms.bulut.value, gri = this.renkAl('#b4c0ca'), gk = kp0 * .6 * (1 - gece * .8); ORTAK.gokA.value.lerp(gri, gk); ORTAK.gokB.value.lerp(gri, gk * .7); this.S.fog.color.copy(ORTAK.gokB.value); this.S.fog.far = 190 - kp0 * 45; this.gunes.intensity *= 1 - kp0 * .4;
    const tip = mv === 3 ? 0 : yagmur ? 1 : 2, Y = this.yagMat.uniforms, yv = mv === 1 ? 0 : (tip === 2 ? .22 : 1) * (this.az ? .35 : 1) * (Q[3] ? 1 : .5); if (Y.tip.value !== tip && Y.guc.value > .03) Y.guc.value -= Math.min(Y.guc.value, dt * 1.5); else { if (Y.tip.value !== tip) { Y.tip.value = tip; } Y.c1.value.copy(this.renkAl(tip === 0 ? '#ffffff' : tip === 1 ? '#cfe2f2' : mv === 0 ? '#ffb6cc' : '#d8551f')); Y.c2.value.copy(this.renkAl(tip === 0 ? '#eaf3ff' : tip === 1 ? '#dbe9f5' : mv === 0 ? '#ffffff' : '#f0b429')); Y.guc.value += (yv - Y.guc.value) * yumus(1.2); } this.yagis.visible = Y.guc.value > .02;
    if (durum === 'kos') this.yol = (this.yol + o.hiz(d) * dt) % 36; Y.yol.value = this.yol;
    const ilk = Math.floor((d - 38) / PARCA);   // görünen ilk parça
    for (let i = 0; i < PARCA_N; i++) {
      const kn = ilk + i, g = this.parcalar[((kn % PARCA_N) + PARCA_N) % PARCA_N], k = g.k, sc = i < Q[2] ? parcaSec(o, kn) : null; g.visible = !!sc && yerlestir(o, g, 0, 0, orta(kn), sc[2]); if (!g.visible) continue;
      this.doldur(g, sc[0], sc[1]);
      k.cam.visible = k.cam.dolu; k.tabela.visible = k.tabela.dolu && i < 5; k.ince.visible = k.ince.dolu && i <= Q[3]; k.hale.visible = k.hale.dolu && Q[4] && gece > .05;
    }
    this.bacakCiz(o, d, gece, Q); this.bayrakCiz(o, d); this.kapismaCiz(o, dt, durum, yumus); this.susCiz(o, d, dt, gece);
    // engel, güç, alev
    const var_ = this.gorunen; var_.clear();
    for (const e of o.engel) {
      const [z0, z1] = o.kutu(e, d); if (e.yok || z0 - d > 175 || z1 - d < -12) continue; e.no ??= o.bacakBul(e.z).no; if (e.no > p.kol + 1 || (e.no > p.kol && e.z - d > 120)) continue; var_.add(e.id);
      let L = this.canli.get(e.id); if (!L) { L = []; if (e.tip === 'tram') { const P = e.b > 3 && e.b < 7, N = Math.round(e.boy / VAGON), c = (e.hareket ? e.id : e.renk) % 2; for (let i = 0; i < N; i++) { const ad = P ? e.hareket ? i ? 'trenorta' : 'trenon' : 'teras' : 'tram' + c + (N === 1 ? 'tek' : i === 0 || i === N - 1 ? 'on' : 'orta'), m = this.al(ad, this.geo[ad], P ? MAT : TRAM_MAT); m.ry = !P && i && i === N - 1 ? Math.PI : 0; L.push(m); } if (e.hareket) L.push(this.al('far', this.geo.far, this.haleFar), this.al('ikaz', this.geo.ikaz, this.ikazMat)); if (e.rampa) L.push(this.al('rampa', this.geo.rampa)); } else if (e.tip === 'isin') L.push(this.al('isin', this.isinGeo, this.isinMat)); else { const ad = e.b > 3 && e.b < 7 ? { alcak: 'cicek', kiris: 'pergola' }[e.tip] : e.tip; L.push(this.al(ad, this.geo[ad])); } this.canli.set(e.id, L); }
      L.forEach((m, i) => { m.visible = yerlestir(o, m, e.serit * SERIT, 0, e.tip === 'isin' ? z0 + e.boy / 2 : e.tip !== 'tram' ? z0 + .2 : m.havuzAd === 'rampa' ? z0 - RAMPA / 2 : z0 + VAGON * (m.havuzAd === 'far' || m.havuzAd === 'ikaz' ? .5 : i + .5), e.no, m.ry || 0); if (e.tip === 'isin') m.scale.z = e.boy; });
    }
    for (const g of o.guc) { if (g.al || g.z - d > 150 || g.z < d - 6) continue; var_.add(g.id); let L = this.canli.get(g.id); if (!L) this.canli.set(g.id, L = [this.al('g' + g.tip, this.geo.guc[g.tip])]); g.no ??= o.bacakBul(g.z).no; L[0].visible = yerlestir(o, L[0], g.serit * SERIT, g.y + .15 * Math.sin(t * 3) - this.kucY, g.z, g.no, Math.sin(t * 2) * .7); L[0].scale.setScalar(1.35 * this.kuc(g.z - d)); }
    for (const g of o.esya) { if (g.al || g.z - d > 150 || g.z < d - 6) continue; var_.add(g.id); let L = this.canli.get(g.id); if (!L) this.canli.set(g.id, L = [this.al('e' + g.tip, this.geo.esya[g.tip])]); g.no ??= o.bacakBul(g.z).no; L[0].visible = yerlestir(o, L[0], g.serit * SERIT, g.y + .2 + .15 * Math.sin(t * 2.4) - this.kucY, g.z, g.no, t * 2.2); L[0].scale.setScalar(1.25 * this.kuc(g.z - d)); if (L[0].visible && g.z - d < 60 && g.z - d > (this.gizli ? 12 : -9) && Math.random() < dt * 9) this.toz.push({ x: L[0].position.x + (Math.random() - .5) * 1.4, y: g.y + Math.random() * 1.3 - .3, z: L[0].position.z, vx: 0, vy: .9, vz: 0, r: .09, t: .6, o: .6, c: this.renkAl('#ffd34d'), g: 0 }); }
    this.haleFar.guc.value = .8 + .2 * Math.sin(t * 9); this.ikazMat.color.copy(this.renkAl(this.az || t % .5 < .3 ? '#fffbe0' : '#ffb400'));
    for (const [id, L] of this.canli) if (!var_.has(id)) { this.sal(L); this.canli.delete(id); }
    let n = 0; const m = this.m; m.rotation.set(0, 0, 0);
    for (const c of o.alev) { if (c.al || c.z - d > 120 || c.z < d - 5 || n >= 260) continue; c.no ??= o.bacakBul(c.z).no; if (!yerlestir(o, m, c.serit * SERIT, c.y + .08 * Math.sin(t * 5 + c.z), c.z, c.no)) continue; m.rotation.y = t * 3.2 - c.z * .25; { const f = Math.sin(t * 11 + c.z * 2.3) * .07; m.scale.set(.76 - f * .5, .8 + f, .76 - f * .5); if (this.gizli) m.scale.multiplyScalar(.8 * Math.min(1, Math.max(.3, (c.z - d) / 14))); } m.updateMatrix(); this.alevler.setMatrixAt(n++, m.matrix); }
    for (let i = this.ucan.length; i--;) { const c = this.ucan[i], u = c.t += dt / .17; if (u >= 1 || n >= 260) { this.ucan.splice(i, 1); continue; } const k = u * u; m.position.set(c.x + (p.x - c.x) * k, c.y + (p.y + (this.gizli ? .35 : .95) - c.y) * k + (this.gizli ? 0 : Math.sin(u * Math.PI) * .25), c.z * (1 - k) - (this.gizli ? .9 : .25)); m.rotation.y = t * 9; m.scale.setScalar((this.gizli ? .22 : .85) * (1 - k * .75)); m.updateMatrix(); this.alevler.setMatrixAt(n++, m.matrix); }
    for (let i = this.atis.length; i--;) { const c = this.atis[i], u = c.t += dt / .32, B = this.boss.position; if (u >= 1 || n >= 260 || !this.boss.visible) { if (u >= 1 && this.boss.visible) { this.bossVur = 1; this.kivilcim(B, 3, '#ffd34d', 6, .13, .35); } this.atis.splice(i, 1); continue; } m.position.set(c.x + (B.x - c.x) * u, c.y + (B.y - c.y) * u + Math.sin(u * Math.PI) * .6, c.z + (B.z - c.z) * u); m.rotation.y = t * 14; m.scale.setScalar((this.gizli ? .3 : .6) + u * .5); m.updateMatrix(); this.alevler.setMatrixAt(n++, m.matrix); }
    this.alevler.count = this.alevHale.count = n; this.alevHale.visible = Q[4]; this.alevler.instanceMatrix.needsUpdate = true;
    // Tilki Gözü: kamera koşu başlarken başın içine girer, çarpınca dışarı çıkar
    this.h && (this.h.numarasiz = this.gozMod && !this.menude); this.gozT = this.menude ? 0 : Math.min(1, Math.max(0, this.gozT + (durum === 'dur' ? 0 : this.gozMod && !o.bitti ? dt / .8 : -dt / .4))); const G = this.gozT * this.gozT * (3 - 2 * this.gozT), gizli = G > .86;
    if (gizli !== this.gizli) { this.gizli = gizli; this.goz.g.visible = gizli; this.goz.ilk = true; this.tilki.traverse(q => { if (q.isMesh) for (const w of [].concat(q.material)) w.colorWrite = w.depthWrite = !gizli; }); }   // gölgesi kalsın diye yalnız rengi kapanır
    // Innox
    const T = this.tilki; this.dususT = o.bitti === 'ucurum' && durum === 'bitti' ? this.dususT + dt : 0; T.position.set(p.x, p.y - 12 * this.dususT ** 2, -Math.min(1.6, this.dususT * 5)); const hedefY = this.menude ? .18 : durum === 'bitti' ? .3 : Math.PI; T.rotation.y += (hedefY - T.rotation.y) * yumus(9);
    const binek = durum !== 'menu' && !o.bitti && o.sure.dost > 0 && !p.ip && !(p.roket > 0) && !(p.heli > 0); this.binY += ((binek ? SIRT + (this.h?.numara ? .45 : 0) : 0) - this.binY) * yumus(binek ? 9 : 14); T.position.y += this.binY * (this.menude ? 0 : 1);
    const per = p.heli > 0, havada = !p.yerde && !p.ip && !per && !(p.roket > 0), vyan = durum === 'kos' && dt > 0 && this.sonX !== null && this.sonKol === p.kol ? (p.x - this.sonX) / dt : 0; if (dt > 0) { this.sonX = p.x; this.sonKol = p.kol; }
    if (durum === 'bitti' && o.bitti !== 'ucurum' && !this.az) { this.geriT = Math.min(1, this.geriT + dt / .5); const u = this.geriT; T.position.z += 1.05 * (1 - (1 - u) ** 2); T.position.y += Math.sin(u * Math.PI) * .42; }   // çarpınca geriye savrulur
    if (durum === 'kos') {
      if (this.yerdeydi && havada && p.vy > 4) { const r = Math.random(); if (p.y > 1.4 || r < .22) this.h.numaraYap('takla', p.y > 1.4 ? .72 : .6); else if (r < .36) this.h.numaraYap('burgu', .55); }
      if (p.roket > 0 && !this.roketteydi) this.h.numaraYap('varil', .7); this.roketteydi = p.roket > 0;
      const yan = p.serit * SERIT - p.x; T.rotation.z += (yan * -.13 * (this.az ? .4 : 1) - T.rotation.z) * yumus(14); T.rotation.y = T.rotation.y + (Math.PI - yan * .22 - T.rotation.y) * yumus(16);
      if (p.roket > 0) this.oyna('Ucus', .22); else if (!p.yerde) this.oyna('Zipla', .1, .9); else this.oyna('Kosu', .15, 1.15 + o.hiz(d) / 28);
      if (p.yerde && !this.az && !binek && !this.gizli) { const f = Math.floor((this.h.poz.faz - .08) * 2) & 1; if (f !== this.adimF) { this.adimF = f; this.sac(2, p.x + (f ? .14 : -.14), p.y + .06, .12, '#e9dcc6', 1.7, .07, .3); } }   // ayak basınca toz
      if (this.uc && !this.gizli && !per) { const w = this.uc.getWorldPosition(this.gv); if ((this.izT = (this.izT || 0) + dt) > .035) { this.izT = 0; this.toz.push({ x: w.x, y: w.y, z: w.z, vx: (Math.random() - .5) * .6, vy: .7, vz: o.hiz(d) * .35, r: .1 + Math.random() * .06, t: .42, o: .42, c: this.renkAl(p.roket > 0 ? '#aaffe6' : '#36e3b4'), g: 0 }); if (p.roket > 0) this.sac(2, p.x, p.y + .4, .8, '#36e3b4', 3, .2, .4); } }
      if (durum === 'kos' && p.kay > 0 && p.yerde && !this.az && !binek && Math.random() < dt * 26) this.sac(1, p.x + (Math.random() - .5) * .5, p.y + .06, (Math.random() - .5) * .8, '#efe2cb', 2.4, .1, .35);
      if (per && !this.az && Math.random() < dt * 34) { const a = Math.random() * 6.28; this.toz.push({ x: p.x + Math.cos(a) * .9, y: p.y + 1.05, z: .75 + Math.sin(a) * .9, vx: Math.cos(a) * 1.2, vy: -4.5, vz: Math.sin(a) * 1.2, r: .06, t: .4, o: .4, c: this.renkAl('#dffcf3'), g: 0 }); }
    if (p.yerde && !this.yerdeydi) { const g = Math.min(1, Math.max(0, -(this.sonVy || 0) - 9) / 9); this.ezil = 1; this.sac(7 + g * 9 | 0, p.x, p.y + .1, .2, '#efe2cb', 3.4 + g * 2, .13, .4); if (!this.az) this.kDus.v -= .5 + g * 1.7; } this.yerdeydi = p.yerde; this.sonVy = p.vy;
    } else T.rotation.z *= 1 - yumus(8);
    T.rotation.x += ((p.ip ? -.32 + Math.sin(t * 5) * .07 : egim(o, d) * (1 - KALAN) * yk) - T.rotation.x) * yumus(p.ip ? 8 : 20); if (p.ip) T.rotation.z += Math.sin(t * 3.1) * .004;
    this.ezil = Math.max(0, this.ezil - dt * 6); const ez = this.az ? 0 : Math.sin(this.ezil * Math.PI) * .13 - (durum === 'kos' && havada ? Math.min(.07, Math.abs(p.vy) * .006) : 0); T.scale.set(1 + ez * .6, 1 - ez, 1 + ez * .6);
    const ipFark = p.serit * SERIT - p.x, ipH = p.ip && p.ipZ ? Math.min(1, Math.max(.001, 1 - Math.abs(ipFark) / SERIT)) : 0, ipYon = Math.sign(ipFark);
    const yanip = p.koruma > 0 && !(o.sure.dost > 0) && durum === 'kos' && !per && !(p.roket > 0) && Math.sin(t * 34) > .3; T.visible = !yanip; if (this.h) { const hg = Math.min(1, Math.max(0, (o.hiz(d) - 13) / 17)); this.h.guncelle(durum === 'dur' ? 0 : dt, { yan: -vyan, dik: havada ? p.vy : 0, hiz: hg, viraj: durum === 'kos' ? THREE.MathUtils.clamp(yon(o, d + 14) - yon(o, d), -.4, .4) : 0, yer: p.yerde, kay: durum === 'kos' && p.kay > 0, per, ipH, ipYon, uc: p.roket > 0, ip: !!p.ip, bitti: durum === 'bitti' && o.bitti, kovala: o.kovala > 0 && !(o.sure.dost > 0), bakYon: p.serit > 0 ? 1 : -1, kos: durum === 'kos', bin: binek, menu: this.menude, vitrin: this.vitrin }); const on = Math.cos(T.rotation.y) > -.55 || !!this.h.numara || this.h.poz.bakis > .25; if (on !== this.yuzAcik) { this.yuzAcik = on; for (const m of this.yuz) m.visible = on; } }
    if (p.ip && this.kollar) { const w = ipH ? Math.max(1 - ipH / .2, (ipH - .7) / .28, 0) : 1; T.updateMatrixWorld(true); this.kolYon = Math.sign(p.x - this.kollar[0].getWorldPosition(this.gv).x) || 1; this.kollar.forEach((k, i) => this.yonelt(k, (i < 2 ? 1 : -1) * (i % 2 ? -.5 : -1.7) * this.kolYon, w * w * (3 - 2 * w))); }
    { // tutamaklar: hepsi oyuncuyla aynı hızda akar, tutunulan ve bırakılan sallanır
      const B = o.bacak.find(q => q.ip && q.no >= p.kol - 1 && q.ip.s1 > d - 20), I = B?.ip, l = p.ip && !ipH ? p.serit : null; if (p.ip) I.tut = 1; if (l !== this.ipSon) { for (const i of [this.ipSon, l]) if (i !== null && i !== undefined) this.tutamac[i + 1].hiz += (i === l ? 1 : -1) * (this.ipDon || 1) * 3.2; this.ipSon = l; } if (ipH) this.ipDon = ipYon;
      this.tutamac.forEach((m, i) => {
        m.hiz += (-m.sal * 70 - m.hiz * 3.2) * dt; m.sal += m.hiz * dt; if (!I || I.s0 - d > 120 || this.menude) { m.visible = false; return; } const s = I.tut ? Math.min(I.s1, Math.max(I.s0 + .3, d)) : I.s0 + .3, on = gizli && p.ip ? 3.2 * (i - 1 === p.serit && ipH ? 1 - ipH : 1) : 0;
        m.visible = yerlestir(o, m, (i - 1) * SERIT, ipY(I, s + on) + ASKI, s + on, B.no) && !(gizli && l === i - 1); m.rotation.z = this.az ? 0 : m.sal; m.rotation.x = this.az || !I.tut ? 0 : -.12 + Math.sin(t * 5 + i * 1.7) * .05;
      }); }
    { const q = this.h?.perQ || 0, m = this.pervane; m.visible = q > .15 && T.visible && !gizli && !this.az; if (m.visible) { const k = this.h.kuyruk; k[3].getWorldPosition(m.position); m.rotation.set(.32, T.rotation.y + this.h.perA - .4, 0); m.scale.setScalar(1.15 * q); } }
    if (durum === 'bitti' && this.geriT >= 1 && o.bitti !== 'ucurum' && this.h.ad !== 'Sevinme' && (this.yilT = (this.yilT || 0) + dt) > .05) { this.yilT = 0; for (let i = 0; i < 3; i++) { const a = t * 4.2 + i * 2.094; this.toz.push({ x: T.position.x + Math.cos(a) * .52, y: T.position.y + 1.52 + Math.sin(a * 2) * .05, z: T.position.z + Math.sin(a) * .52, vx: 0, vy: 0, vz: 0, r: .075, t: .2, o: .2, c: this.renkAl('#ffd34d'), g: 0 }); } }
    this.balon.visible = o.sure.kalkan > 0; this.balon.position.set(p.x, p.y + .85, 0); this.balon.scale.setScalar(1 + .03 * Math.sin(t * 6)); if (o.sure.kalkan < 2) this.balon.visible &&= Math.sin(t * 20) > 0;
    this.halka.visible = o.sure.miknatis > 0 && !gizli; this.halka.position.set(p.x, p.y + .2 + t * 1.6 % 1.4, 0);
    // gölgeler kapalıyken ve havadayken yer lekesi
    let zem = 0; for (const e of o.engel) if (e.tip === 'tram' && !e.yok && Math.abs(p.x - e.serit * SERIT) < 1.15) { const h = o.ust(e, d); if (h <= p.y + .3) zem = Math.max(zem, h); }
    this.leke.visible = !Q[1] || p.y - zem > .3; if (p.ip || this.dususT || gizli) this.leke.visible = false; this.leke.position.set(p.x, zem + .14, 0); this.leke.scale.setScalar(Math.max(.5, 1 - (p.y - zem) * .07));
    // robot köpek: kovalarken yanda koşar, dostken Innox'un altındadır, menüde yanında bekler
    { const G = this.kopek.g, dost = o.sure.dost > 0, kosar = durum === 'kos', bosluk = p.ip || p.roket > 0 || (o.bacak[p.kol]?.ip && d > o.bacak[p.kol].ip.s0 - 3 && d < o.bacak[p.kol].ip.s1);
      if (this.menude) { G.visible = this.dostMenu; if (G.visible) { G.position.set(p.x + (this.dikey ? .95 : 1.05), 0, this.dikey ? -2.6 : -.55); G.rotation.y = Math.PI + .55; this.kopek.guncelle(dt, { kip: 'dur', com: .25 + .25 * Math.sin(t * 2.2), dost: true }); } this.kopekZ = 9; }
      else {
        const hz = binek ? .12 : bosluk ? 9 : o.bitti === 'dron' ? .55 : o.kovala > 0 && !dost ? 1.25 : 9; this.kopekZ += (hz - this.kopekZ) * yumus(binek ? 8 : hz < 9 ? 5 : 1.8); G.visible = this.kopekZ < 8.5 && !(bosluk && dost); const yn = p.serit > 0 ? 1 : -1, hx = binek ? p.x : p.x + yn * 1.2; let zm = binek ? p.y : 0;
        if (!binek) for (const e of o.engel) if (!e.yok && Math.abs(hx - e.serit * SERIT) < 1.45) { const dk = d - this.kopekZ; if (e.tip === 'tram') zm = Math.max(zm, o.ust(e, dk)); else if (e.tip === 'alcak' && Math.abs(e.z - dk) < 2.4) zm = Math.max(zm, 1.15); }   // engelin üstünden atlar
        if (this.kopekZ > 8) { G.position.x = hx; this.kopekY = zm; } this.kopekY = binek ? p.y : (this.kopekY || 0) + (zm - (this.kopekY || 0)) * yumus(11); G.position.set(G.position.x + (hx - G.position.x) * (binek ? Math.max(yumus(16), this.kopekZ < .3 ? 1 : 0) : yumus(9)), this.kopekY, this.kopekZ); G.rotation.y = binek ? (T.rotation.y - Math.PI) * .8 : 0;
        const hv2 = binek ? !p.yerde : Math.abs(this.kopekY - zm) > .3; this.kopek.guncelle(durum === 'dur' ? 0 : dt, { kip: !kosar ? 'dur' : hv2 ? 'hava' : 'kos', tempo: .75 + o.hiz(d) / 50, com: p.kay > 0 && binek ? 1 : 0, dost, yatis: kosar && binek ? T.rotation.z : 0 });
        if (kosar && G.visible && !hv2 && !this.az && Math.random() < dt * 22) this.sac(1, G.position.x + (Math.random() - .5) * .6, this.kopekY + .06, this.kopekZ + .4, '#e9dcc6', 2.2, .09, .32);
      } }
    // dron
    const yakin = o.bitti === 'dron' ? .7 : o.kovala > 0 ? 1.5 : 9; this.dronZ += (yakin - this.dronZ) * yumus(o.kovala > 0 || o.bitti ? 5 : 1.6); this.dron.visible = this.dronZ < 8.5 && !this.menude; this.dron.position.set(p.x * .9 + (p.serit > 0 ? -1.15 : 1.15) + Math.sin(t * 2.3) * .25, p.y + 2.0 + Math.sin(t * 4) * .1, this.dronZ); this.dron.rotation.set(.25, .25 + Math.sin(t * 2) * .1, Math.sin(t * 3) * .1);
    // parçacıklar
    let j = 0; const akis = durum === 'kos' ? o.hiz(d) * .25 : 0;
    const Z = this.toz; for (let i = Z.length; i--;) if ((Z[i].t -= dt) <= 0) { Z[i] = Z[Z.length - 1]; Z.pop(); }
    for (const z of Z) { if (j >= 180) break; z.vy -= z.g * dt; z.x += z.vx * dt; z.y += z.vy * dt; z.z += (z.vz + akis) * dt; m.position.set(z.x, z.y, z.z); m.rotation.set(t * 4 + j, t * 3, 0); m.scale.setScalar(z.r * z.t / z.o); m.updateMatrix(); this.pm.setMatrixAt(j, m.matrix); this.pm.setColorAt(j++, z.c); }
    this.pm.count = j; this.pm.instanceMatrix.needsUpdate = true; this.pm.instanceColor.needsUpdate = true;
    const hm = this.halkaM; let hn = 0; for (let i = this.halkalar.length; i--;) { const h = this.halkalar[i], u = (h.t += dt) / h.s; if (u >= 1) { this.halkalar.splice(i, 1); continue; } m.position.set(h.x, h.y, h.z); m.quaternion.copy(this.K.quaternion); m.scale.setScalar(h.b * (.25 + .75 * (1 - (1 - u) ** 3))); m.updateMatrix(); hm.setMatrixAt(hn, m.matrix); hm.setColorAt(hn++, (this.gecRenk ||= C('#fff')).copy(h.c).multiplyScalar((1 - u) ** 1.5 * .8)); } hm.visible = hn > 0; hm.count = hn; if (hn) { hm.instanceMatrix.needsUpdate = true; hm.instanceColor.needsUpdate = true; }
    // kamera
    const D = this.dikey, kp = this.kp, bk = this.bk; let hiz = 9;
    if (this.menude && this.vitrin) { D ? kp.set(.3, 1.75, 4.3) : kp.set(-.9, 1.6, 3.7); D ? bk.set(0, .35, 0) : bk.set(-.95, 1.05, 0); hiz = 5; }
    else if (this.menude) { const s = this.az ? 0 : Math.sin(t * .35) * .22; D ? kp.set(.25 + s, 1.6, 5.5) : kp.set(-1.0 + s, 1.4, 4.6); D ? bk.set(0, 1.15, 0) : bk.set(-1.15, 1.22, 0); hiz = 4; }
    else if (durum === 'bitti') { kp.set(p.x * .7, p.y + 3.1, D ? 5.8 : 5); bk.set(p.x + (D ? 0 : 1.1), p.y + (D ? -1.25 : .7), 0); hiz = 3; }
    else { const y = p.y * .72; kp.set(p.x * .74, y + (D ? 4.3 : 3.7), D ? 7.3 : 6.3); bk.set(p.x * .74, y * .92 + (D ? 1.1 : 1.45), -5); if (p.ip) { kp.x += D ? 1.5 : 2.3; kp.y += .9; kp.z -= .4; bk.x -= .5; bk.y -= .5; hiz = 5; } }
    if (this.gecis > 0) { this.gecis -= dt; hiz = 4; }
    this.kam.x += (kp.x - this.kam.x) * yumus(hiz + 3); this.kam.y += (kp.y - this.kam.y) * yumus(hiz); this.kam.z += (kp.z - this.kam.z) * yumus(hiz); this.bak.lerp(bk, yumus(hiz + 1));
    this.sars = Math.max(0, this.sars - dt * 2.5); const s = this.az ? 0 : this.sars * .22; const kd = this.kDus; for (let q = Math.min(dt, .1); q > 1e-5; q -= .01) { const a = Math.min(q, .01); kd.v += (-kd.x * 190 - kd.v * 17) * a; kd.x += kd.v * a; } this.K.position.set(this.kam.x + s * .6 * Math.sin(t * 61), this.kam.y + s * .6 * Math.sin(t * 73 + 1) + kd.x, this.kam.z); 
    if (G > 0) {   // göz: kısa ve yumuşak adım sallantısı, kayarken yere yakın
      const f = this.h.poz.faz, yr = durum === 'kos' && p.yerde && !binek && !this.az ? 1 : 0; this.gozS = (this.gozS || 0) + (yr - (this.gozS || 0)) * yumus(10); this.gozY += ((p.kay > 0 ? .6 : 1.24) - this.gozY) * yumus(16); const b = this.gozS, y = p.y + this.binY + this.gozY + kd.x * .6 + b * .035 * Math.cos((f * 2 - .1) * Math.PI * 2 + Math.PI), x = p.x + b * .02 * Math.sin(f * Math.PI * 2), ek = D ? .13 : .09; this.gozE = (this.gozE || 0) + ((p.kay > 0 ? -.02 : p.roket > 0 ? .3 : per ? .24 : p.ip ? .16 : ek + Math.min(.12, p.y * .035) - (p.yerde ? 0 : p.vy * .006)) - (this.gozE || 0)) * yumus(9);
      this.K.position.lerp(this.gv.set(x + s * .3 * Math.sin(t * 61), y + s * .3 * Math.sin(t * 73 + 1), .12), G); this.gv.set(x, y - Math.tan(this.gozE) * 12, -12); this.bakG = (this.bakG || V(0, 0, 0)).copy(this.bak).lerp(this.gv, G); this.K.lookAt(this.bakG);
    } else this.K.lookAt(this.bak);
    const kos = durum === 'kos' || (G > 0 && durum === 'dur'), hz = kos && !this.az ? Math.min(1, Math.max(0, (o.hiz(d) - 15) / 17)) : 0, fv = this.fov + G * (D ? 13 : 16) + hz * 6 + (kos && p.roket > 0 && !this.az ? 9 : 0) - (durum === 'bitti' && !this.az ? 7 * Math.max(0, 1 - this.geriT * .8) : 0); if (Math.abs(this.K.fov - fv) > .05) { this.K.fov += (fv - this.K.fov) * yumus(3); this.K.updateProjectionMatrix(); }
    if (!this.menude) { const ku = rotaU.value[9]; this.K.rotateX(THREE.MathUtils.clamp((ku.y + .86) / 34 * .5, -.08, .08)); this.K.rotateY(-Math.atan(ku.x / 34) * .75); }   // kamera viraja ve yokuşa bakar
    if (kos && !this.az) this.K.rotateZ(-(p.serit * SERIT - p.x) * (.012 + G * .02) - (yon(o, d + 14) - yon(o, d - 6)) * .22);
    const sp = this.sapma + (this.az ? 0 : this.on); if (Math.abs(sp) > .002 && !this.menude) { const q = (this.q3 ||= new THREE.Quaternion()).setFromAxisAngle(YUKARI, sp), P = this.gv.set(p.x, 0, 0); this.K.position.sub(P).applyQuaternion(q).add(P); this.K.quaternion.premultiply(q); }   // köşede kamera oyuncunun çevresinde döner
    const cg = kos && !this.az ? (p.roket > 0 ? .5 : Math.max(0, hz - .55) * .4) : 0; this.hizMat.opacity += (cg - this.hizMat.opacity) * yumus(5); this.hizCiz.visible = this.hizMat.opacity > .02; this.hizCiz.position.set(this.K.position.x, this.K.position.y - .6, this.K.position.z + (t * 46 % 41.6) - 12); this.gok.position.copy(this.K.position);
    if (gizli) { this.K.updateMatrixWorld(true); const hh = Math.tan(this.K.fov * Math.PI / 360) * .5; this.goz.guncelle(durum === 'dur' ? 0 : dt, { per, perA: this.h.perA, ipH, ipYon, faz: this.h.poz.faz, kayYon: this.h.poz.kayYon, hiz: hz, yan: vyan, dik: p.yerde ? 0 : p.vy, yer: p.yerde, kay: p.kay > 0, uc: p.roket > 0, ip: !!p.ip, bin: binek, sendele: this.h.sendele, en: hh * this.K.aspect, boy: hh, t, az: this.az }); }
    this.R.render(this.S, this.K);
    // Yavaş cihazda kaliteyi basamak basamak indir. Hız artmadıysa sınır ekrandadır (30 kare modu gibi): geri al ve bırak.
    if (durum !== 'kos' || document.hidden || this.kaliteTamam || this.sabit) return;
    this.kareler.push(dt); if (this.kareler.length < 75) return;
    const ort = this.kareler.reduce((a, b) => a + b) / this.kareler.length; this.kareler.length = 0;
    if (this.onceki && ort > this.onceki.ort * .92) { this.kaliteUygula(this.onceki.basamak); this.kaliteTamam = true; return; }
    if (ort < 1 / 50) return; if (this.basamak >= KALITE.length - 1) { this.kaliteTamam = true; return; }
    this.onceki = { ort, basamak: this.basamak }; this.kaliteUygula(this.basamak + 1);
  }
  doldur(g, b, v) { const a = b * 8 + v, k = g.k; if (g.ad === a) return; g.ad = a; const G = this.parcaAl(b, v); for (const ad in k) { k[ad].dolu = !!G[ad]; k[ad].visible = !!G[ad]; if (G[ad]) k[ad].geometry = G[ad]; } k.yol.material = yolMalzeme(G.b); }
  /** Köşe okları, kapalı sokak, halatlar ve kavşağın iki kolu. */
  bacakCiz(o, d, gece, Q) {
    const V_ = this.sabitler ||= new Map(), var_ = new Set(), p = o.p;
    for (const B of o.bacak) {
      if (B.no < p.kol - 1 || B.no > p.kol + 1) continue; const yer = (ad, geo, x, s, ry, mat) => { const id = B.no + ad; var_.add(id); let m = V_.get(id); if (!m) V_.set(id, m = this.al(ad, geo, mat)); m.visible = yerlestir(o, m, x, 0, s, B.no, ry); };
      if (Math.abs(B.K - d) < 170) { yer('ok' + B.yon, this.geo['ok' + B.yon], 0, B.K + 6.6, 0); if (B.yon) { yer('kapak', this.geo.kapak, -B.yon * 10.6, B.K, B.yon * Math.PI / 2); yer('kapakT', this.geo.kapakT, -B.yon * 10.6, B.K, B.yon * Math.PI / 2, TABELA_MAT); } }
      if (B.ip && B.ip.s0 - d < 190 && B.ip.s1 - d > -20) yer('halat', this.geo.halat, 0, B.ip.s0, 0);
    }
    for (const [id, m] of V_) if (!var_.has(id)) { this.sal([m]); V_.delete(id); }
    const B = o.bacak[p.kol], g2 = B && !B.yon && !B.secilen && B.K - d < 80; this.yanlar.forEach((g, i) => { g.visible = !!g2; if (!g2) return; this.doldur(g, B.sec[i], 4); yerlestir(o, g, 0, 0, B.K + PARCA, B.no + 1, 0, i ? 1 : -1); g.k.hale.visible = g.k.hale.dolu && Q[4] && gece > .05; });
    const kb = B && (B.b === 6 || B.b === 5) && !this.menude, K = this.kelebekler; K.visible = !!kb; if (kb) { const m = this.m, t = this.t; for (let i = 0; i < 22; i++) { const z = ((i * 9.7 + d * 1) % 70); m.position.set((i % 2 ? 1 : -1) * (3.2 + (i * 37 % 40) / 10) + Math.sin(t * 1.1 + i) * .8, 1.4 + (i * 13 % 20) / 9 + Math.sin(t * 2 + i * 2) * .4, z - 62); m.rotation.set(0, Math.sin(t * .7 + i * 3) * 1.4, 0); m.scale.set(.25 + .95 * Math.abs(Math.sin(t * 11 + i)), 1.1, 1.1); m.updateMatrix(); K.setMatrixAt(i, m.matrix); } K.instanceMatrix.needsUpdate = true; m.rotation.set(0, 0, 0); }
  }
  /** Koleksiyon eşyasının küçük resmini üretir. */
  resim(tip) {
    this.resimler ||= {}; if (this.resimler[tip]) return this.resimler[tip]; const n = 160, S = new THREE.Scene(), K = new THREE.PerspectiveCamera(30, 1, .1, 20), M = new THREE.Mesh(this.geo.esya[tip], MAT), rt = new THREE.WebGLRenderTarget(n, n, { samples: 4 }), L = new THREE.DirectionalLight('#fff4dd', 2.6); L.position.set(-2, 3, 4); S.add(M, L, new THREE.HemisphereLight('#ffffff', '#d8b48a', 2)); S.fog = new THREE.Fog('#fff', 50, 60); M.rotation.y = tip === 'cini' || tip === 'kelebek' || tip === 'bisiklet' ? -.25 : .4; M.frustumCulled = false; K.position.set(0, .35, 3.1); K.lookAt(0, .02, 0);
    const kr = ORTAK.kar.value, a = this.R.getClearAlpha(); ORTAK.kar.value = 0; rotaU.value.forEach(v => v.set(0, 0)); this.R.setClearAlpha(0); this.R.setRenderTarget(rt); this.R.clear(); this.R.render(S, K); const px = new Uint8Array(n * n * 4); this.R.readRenderTargetPixels(rt, 0, 0, n, n, px); this.R.setRenderTarget(null); this.R.setClearAlpha(a); ORTAK.kar.value = kr; rt.dispose();
    const c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'), im = x.createImageData(n, n); for (let y = 0; y < n; y++) for (let i = 0; i < n; i++) { const s = ((n - 1 - y) * n + i) * 4, e = (y * n + i) * 4; for (let j = 0; j < 3; j++) { const v = px[s + j] / 255; im.data[e + j] = 255 * (v <= .0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - .055); } im.data[e + 3] = px[s + 3]; } x.putImageData(im, 0, 0); return this.resimler[tip] = c.toDataURL();
  }
  /** Skor kartı için Innox'un el sallayan, saydam zeminli resmi. */
  portre(n = 900) {
    const T = this.tilki, eski = { p: T.position.clone(), r: T.rotation.clone(), s: T.scale.clone(), v: T.visible }, yuz = this.yuz.map(m => m.visible), S = new THREE.Scene(), K = new THREE.PerspectiveCamera(26, 1, .1, 20), L = new THREE.DirectionalLight('#fff4dd', 2.4), rt = new THREE.WebGLRenderTarget(n, n, { samples: 4 }), R = this.R, kr = ORTAK.kar.value, al = R.getClearAlpha(), ry = rotaU.value.map(v => v.clone());
    this.h.sifirla(); this.oyna('El_Sallama', 0); for (let i = 0; i < 45; i++) this.h.guncelle(1 / 60, { yan: 0, dik: 0, hiz: 0, viraj: 0, yer: true, menu: true, vitrin: true });
    T.position.set(0, 0, 0); T.rotation.set(0, .18, 0); T.scale.set(1, 1, 1); T.visible = true; for (const m of this.yuz) m.visible = true; L.position.set(-2, 3.5, 4); S.add(T, L, new THREE.HemisphereLight('#ffffff', '#d8b48a', 1.8)); S.fog = new THREE.Fog('#fff', 50, 60); K.position.set(0, 1.0, 5.1); K.lookAt(0, .86, 0);
    S.updateMatrixWorld(true); T.traverse(m => m.isSkinnedMesh && m.skeleton.update());   // çizici, gölge geçişinden sonra iskeleti kendisi yenilemez
    ORTAK.kar.value = 0; rotaU.value.forEach(v => v.set(0, 0)); const px = new Uint8Array(n * n * 4); R.setClearAlpha(0); R.setRenderTarget(rt); R.clear(); R.render(S, K); R.readRenderTargetPixels(rt, 0, 0, n, n, px); R.setRenderTarget(null); R.setClearAlpha(al); ORTAK.kar.value = kr; rotaU.value.forEach((v, i) => v.copy(ry[i])); rt.dispose();
    this.S.add(T); T.position.copy(eski.p); T.rotation.copy(eski.r); T.scale.copy(eski.s); T.visible = eski.v; this.yuz.forEach((m, i) => m.visible = yuz[i]);
    const c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'), im = x.createImageData(n, n), D = im.data; for (let y = 0; y < n; y++) for (let i = 0; i < n; i++) { const s = ((n - 1 - y) * n + i) * 4, e = (y * n + i) * 4, a = px[s + 3]; if (!a) continue; for (let j = 0; j < 3; j++) { const v = Math.min(1, px[s + j] / a); D[e + j] = 255 * (v <= .0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - .055); } D[e + 3] = a; } x.putImageData(im, 0, 0); return c;
  }
  kaliteUygula(n) { this.basamak = n; const [o, g] = KALITE[n]; this.R.setPixelRatio(Math.min(devicePixelRatio || 1, o)); this.gunes.castShadow = g; this.boyut(); }
  /** ayar: oto, yuksek, hizli */
  kaliteSec(ayar) { this.sabit = ayar !== 'oto'; this.kaliteTamam = false; this.onceki = null; this.kareler.length = 0; this.kaliteUygula(ayar === 'yuksek' ? 0 : ayar === 'hizli' ? 3 : matchMedia('(pointer:coarse)').matches ? 1 : 0); }
}
