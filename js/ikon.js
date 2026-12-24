// Gambar kedua belas segel, dirender dari tangan 3D yang sama dengan di dalam game: warna datar dengan garis tepi tinta. Dilihat dari depan seperti bercermin, sama dengan gambar kamera di sudut layar.
import * as THREE from 'three';
import { Tangan3D, VERT_KEPALA } from 'jurus/tangan.js';
import { SEGEL, poseSegel } from './segel.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), GELAP = [0.110, 0.129, 0.161];
const bahan = (u, tepi, terang, gelap) => new THREE.ShaderMaterial({
  uniforms: { uTulang: u.uTulang, uLengan: u.uLengan, tebal: { value: tepi ? 0.0034 : 0 } }, side: tepi ? THREE.BackSide : THREE.FrontSide,
  vertexShader: VERT_KEPALA + 'uniform float tebal; varying vec3 vN; void main() { mat4 m = pergelangan(tulang(), position.y); vec3 n = normalize(mat3(m) * normal); vRest = position; vNRest = normal; vJari = aJari; vec4 p = modelMatrix * vec4((m * vec4(position, 1.)).xyz, 1.); vec3 nw = normalize(mat3(modelMatrix) * n); vN = nw; p.xyz += nw * tebal; gl_Position = projectionMatrix * viewMatrix * p; }',
  fragmentShader: tepi ? `varying vec3 vRest; void main() { if (vRest.y < -.088) discard; gl_FragColor = vec4(${GELAP.join(',')}, 1.); }`
    : `varying vec3 vRest, vNRest, vN; varying vec4 vJari; void main() { if (vRest.y < -.088) discard; float l = dot(normalize(vN), normalize(vec3(-.35, .75, .62))); vec3 c = mix(vec3(${gelap}), vec3(${terang}), step(.02, l)); float al = vJari.y, j = step(.5, vJari.w); float kuku = j * step(.05, vNRest.z) * step(.87, al) * step(al, 1.) * step(abs(vJari.z), .0050); c = mix(c, vec3(1., .97, .92), kuku); if (vRest.y < -.030) c = mix(vec3(${GELAP.join(',')}), vec3(.70, .19, .11), step(-.040, vRest.y)); gl_FragColor = vec4(c, 1.); }` });

// Mengisi satu lembar gaya: .sg[data-s="tikus"] { background-image: ... }. Unsur HTML-nya boleh dibuat sebelum gambarnya jadi
export function pasangIkon(renderer, n = 400) {
  const scene = new THREE.Scene(), kam = new THREE.PerspectiveCamera(20, 1, 0.1, 5), warna = { cahaya: '#fff', kulit: '#fff', kain: '#fff', tepi: '#fff', lengan: '#fff' }, isi = {}; const cermin = new THREE.Group(); cermin.scale.x = -1; scene.add(cermin);   // dicermin supaya tangan kanan pemain tetap di kanan
  for (const sisi of ['kanan', 'kiri']) { const t = new Tangan3D('ninja', warna, sisi), W = sisi === 'kanan' ? ['1., .865, .725', '.90, .665, .505'] : ['.955, .775, .625', '.80, .560, .415']; t.mesh.material = bahan(t.u, false, ...W); const g = new THREE.Mesh(t.mesh.geometry, bahan(t.u, true)); g.frustumCulled = false; t.kulit.add(g); cermin.add(t.grup); isi[sisi] = t; }
  // pencerminan membalik arah muka segitiga; three.js sudah membalik sendiri untuk matriks berdeterminan negatif
  const rt = new THREE.WebGLRenderTarget(n * 2, n * 2, { samples: 4 }), px = new Uint8Array(n * n * 16), a = document.createElement('canvas'), b = document.createElement('canvas'), lama = renderer.getRenderTarget(), warnaL = renderer.getClearColor(new THREE.Color()), alfaL = renderer.getClearAlpha(), v = V(); a.width = a.height = n * 2; b.width = b.height = n; let css = ''; const hasil = {};
  kam.position.set(0, 0.012, -1.12); kam.lookAt(0, 0.006, 0); kam.updateMatrixWorld();
  for (const s of SEGEL) {
    const P = poseSegel(s.id); for (const sisi of ['kanan', 'kiri']) { const t = isi[sisi], p = P[sisi]; t.atur(p.titik); t.lenganKe(v.copy(t.arah).negate().add(V(sisi === 'kanan' ? 0.55 : -0.55, -0.75, 0.35)).normalize()); const S = t.sendi; t.grup.position.set(...p.pos).sub(v.addVectors(S[0], S[9]).multiplyScalar(0.5)); }
    renderer.setRenderTarget(rt); renderer.setClearColor(0, 0); renderer.clear(); renderer.render(scene, kam); renderer.readRenderTargetPixels(rt, 0, 0, n * 2, n * 2, px); const x = a.getContext('2d'), d = x.createImageData(n * 2, n * 2); for (let y = 0; y < n * 2; y++) d.data.set(px.subarray((n * 2 - 1 - y) * n * 8, (n * 2 - y) * n * 8), y * n * 8); x.putImageData(d, 0, 0); const y = b.getContext('2d'); let x0 = 1e9, x1 = 0, y0 = 1e9, y1 = 0; for (let j = 0; j < n * 2; j += 2) for (let i = 0; i < n * 2; i += 2) if (d.data[(j * n * 2 + i) * 4 + 3] > 20) { x0 = Math.min(x0, i); x1 = Math.max(x1, i); y0 = Math.min(y0, j); y1 = Math.max(y1, j); }
    const L = Math.max(x1 - x0, y1 - y0, n * 0.9) * 1.05; y.clearRect(0, 0, n, n); y.imageSmoothingQuality = 'high'; y.drawImage(a, (x0 + x1 - L) / 2, (y0 + y1 - L) / 2, L, L, 0, 0, n, n); hasil[s.id] = b.toDataURL('image/png'); css += `.sg[data-s="${s.id}"]{background-image:url(${hasil[s.id]})}`;
  }
  renderer.setRenderTarget(lama); renderer.setClearColor(warnaL, alfaL); rt.dispose(); for (const t of Object.values(isi)) t.kulit.children.forEach(o => o.material.dispose()); const g = document.createElement('style'); g.textContent = css; document.head.append(g); return hasil;
}
export const gambarSegel = id => `<em class="sg" data-s="${id}"></em>`;
