// Bahan tinta: permukaan bergaya anime dengan bayangan datar bertingkat, garis tepi hitam, dan lekukan yang ditorehkan tinta. Dipakai semua makhluk dan benda raksasa.
import * as THREE from 'three';
import { DERAU3 } from 'jurus/efek.js';

// vert boleh mengubah p, n (ruang benda), dan tebal (0 = tanpa garis tepi); frag boleh mengubah w (warna dasar), pancar, kilap, ao, dan bv (beda terang). uPudar 0..1 = larut menjadi bara berwarna uBara
export function tinta(m, { attr = '', vert = '', deklarasi = '', frag = '', u = {}, sisi = THREE.FrontSide, garis = 0.0026, maks = 0.20, ink = '#0e131c', butir = 1.4, bara = '#ffffff', datar = false } = {}) {
  const d = m.dunia.u, U = { uT: m.efek.u.uT, uSurya: d.uSurya, uWarnaSurya: d.uWarnaSurya, uKabut: d.uKabut, uGelap: d.uGelap, uWarnaGelap: d.uWarnaGelap, uTerang: d.uTerang, uWarnaTerang: d.uWarnaTerang, uLb: { value: garis }, uMx: { value: maks }, uInk: { value: new THREE.Color(ink) }, uPudar: { value: 0 }, uBara: { value: new THREE.Color(bara) }, uButir: { value: butir }, ...u };
  const V = (tepi, dalam) => `${DERAU3} ${attr} uniform float uT, uLb, uMx; attribute vec4 color; attribute float aAo; varying vec3 vP, vW, vN; varying vec4 vC; varying float vA; ${deklarasi}
    void main() { vec3 p = position, n = normal; float tebal = 1.; vC = color; vA = aAo; vP = position; {
${vert} }
      vec4 w = modelMatrix * vec4(p, 1.); vW = w.xyz; vN = normalize(mat3(modelMatrix) * n); vec4 mv = viewMatrix * w; ${tepi ? 'mv.xyz += normalize((viewMatrix * vec4(vN, 0.)).xyz) * min(uMx, -mv.z * uLb) * tebal;' : ''} gl_Position = projectionMatrix * mv; }`;
  const larut = 'if (uPudar > .001) { float lr = n31(vP * uButir) * .62 + n31(vP * uButir * 2.7) * .38; if (lr < uPudar * 1.15 - .08) discard; bra = 1. - smoothstep(.0, .09, lr - uPudar * 1.15 + .08); }', umum = `uniform float uT, uGelap, uPudar, uButir; uniform vec3 uSurya, uWarnaSurya, uKabut, uWarnaGelap, uWarnaTerang, uInk, uBara; uniform vec4 uTerang; varying vec3 vP, vW, vN; varying vec4 vC; varying float vA; ${DERAU3}`;
  const F = `${umum} ${deklarasi} void main() { float bra = 0.; ${larut} vec3 N = ${datar ? 'normalize(cross(dFdx(vW), dFdy(vW)))' : 'normalize(vN)'}, E = normalize(cameraPosition - vW); ${datar ? '' : 'if (!gl_FrontFacing) N = -N;'} vec3 w = vC.rgb, pancar = vec3(0.); float kilap = 0., ao = vA, bv = 0.; {
      ${frag} }
      float l = dot(N, uSurya) * .5 + .5 + bv, b = l * (.45 + .55 * ao); float t = step(.40, b), s = step(.66, b); vec3 c = w * mix(vec3(.40, .43, .60), vec3(.80, .81, .88), t); c = mix(c, w * (vec3(1.0) + uWarnaSurya * .16), s);
      float tp = 1. - max(dot(N, E), 0.); c = mix(c, w * 1.25 + .10, step(.70, tp) * step(.52, l) * .55); c += kilap * step(.955, dot(N, normalize(E + uSurya))) * (uWarnaSurya * .5 + .5); c = mix(c, uInk, (1. - smoothstep(.10, .26, ao)) * .80);
      c *= 1. - uGelap * .52; c += w * uWarnaGelap * uGelap * (.10 + .22 * tp); vec3 kt = uTerang.xyz - vW; c += w * uWarnaTerang * uTerang.w * exp(-dot(kt, kt) / 900.) * (.25 + .75 * max(dot(N, normalize(kt)), 0.)); c += pancar; c += uBara * bra * 1.7;
      float j = length(cameraPosition - vW); c = mix(c, uKabut * (1. - uGelap * .6), 1. - exp(-j * j * .0000135)); gl_FragColor = vec4(c, 1.); }`;
  const isi = new THREE.ShaderMaterial({ uniforms: U, vertexShader: V(false), fragmentShader: F, side: sisi }), tepi = new THREE.ShaderMaterial({ uniforms: U, vertexShader: V(true), fragmentShader: `${umum} ${deklarasi} void main() { float bra = 0.; ${larut} float j = length(cameraPosition - vW); gl_FragColor = vec4(mix(uInk, uKabut, (1. - exp(-j * j * .0000135)) * .8) + uBara * bra * 1.7, 1.); }`, side: THREE.BackSide }), dalam = new THREE.ShaderMaterial({ uniforms: U, vertexShader: V(false), fragmentShader: `${umum} ${deklarasi} void main() { float bra = 0.; ${larut} gl_FragColor = vec4(1.); }`, side: THREE.DoubleSide });
  for (const x of [isi, tepi, dalam]) x.bersama = true; return { isi, tepi, dalam, u: U };
}
// satu benda bertinta: isi dan garis tepinya. garis = false untuk benda tipis yang tidak perlu garis
export function benda(g, b, { garis = true, bayang = true } = {}) {
  const G = new THREE.Group(), a = new THREE.Mesh(g, b.isi); a.frustumCulled = false; if (bayang) { a.castShadow = true; a.customDepthMaterial = b.dalam; } G.add(a); if (garis) { const t = new THREE.Mesh(g, b.tepi); t.frustumCulled = false; t.renderOrder = -1; G.add(t); } G.u = b.u; return G;
}
export { DERAU3, THREE };
