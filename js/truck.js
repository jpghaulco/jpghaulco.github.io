/* JPG dump truck: drives in, dumps one load, stays put. Draws only while something is moving. */
import * as T from './three.js';
import { RoundedBoxGeometry as RB } from './RoundedBoxGeometry.js';
const { sin, cos, PI, min, max, sqrt, abs } = Math, ss = (a, b, x) => { x = min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
let seed = 7; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

export function createTruck(canvas, small) {
  const re = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); re.toneMapping = T.ACESFilmicToneMapping; re.toneMappingExposure = 1.1; re.shadowMap.enabled = true; re.shadowMap.type = T.PCFShadowMap;
  const scene = new T.Scene(), room = new T.Scene(); room.background = new T.Color('#15161a');
  const panel = (c, i, w, h, x, y, z) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); room.add(m); };
  panel('#ffffff', 7, 8, 2.4, 0, 7, 2); panel('#eef3ff', 6, 1.2, 6, -7, 2.4, 3); panel('#ffffff', 5, 7, .7, 0, 3, 7.5); panel('#fff1e2', 6, 1.6, 6, 7, 2.5, -2); panel('#cfdcff', 5, 9, 1, 0, 2.5, -7); panel('#dfe6f2', .9, 14, 5, -1, 1.2, 8.5);
  const pm = new T.PMREMGenerator(re); scene.environment = pm.fromScene(room, .02).texture; scene.environmentIntensity = .85;
  const key = new T.DirectionalLight('#fff6ea', 2.6); key.position.set(-3.5, 8, 6); key.castShadow = true; key.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048); Object.assign(key.shadow.camera, { left: -7, right: 7, top: 6, bottom: -5, near: 1, far: 22 }); key.shadow.bias = -.0006; key.shadow.normalBias = .02; key.shadow.radius = 5; scene.add(key);
  const rim = new T.DirectionalLight('#dfe8ff', 2.4); rim.position.set(3, 4, -7); scene.add(rim);
  const M = (color, metalness, roughness, x = {}) => new T.MeshPhysicalMaterial({ color, metalness, roughness, ...x });
  const paint = M('#2a2d33', .45, .3, { clearcoat: 1, clearcoatRoughness: .06 }), steel = M('#c3c8cf', .85, .33), steelD = M('#7f858d', .8, .45), chrome = M('#f3f5f8', 1, .07), rubber = M('#131314', 0, .82), black = M('#0c0c0d', .3, .6), glass = M('#5d7484', .55, .08, { clearcoat: 1, envMapIntensity: 1.6 }), amber = new T.MeshBasicMaterial({ color: new T.Color('#ffa23a').multiplyScalar(1.6) }), lamp = new T.MeshBasicMaterial({ color: new T.Color('#fff4de').multiplyScalar(2) }), red = new T.MeshBasicMaterial({ color: '#d5281c' });
  const truck = new T.Group(), body = new T.Group(); scene.add(truck); truck.add(body);
  const add = (p, g, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
  const box = (w, h, d, r = .03) => new RB(w, h, d, 3, min(r, w / 2.1, h / 2.1, d / 2.1)), cyl = (r, h, n = 28, r2 = r) => new T.CylinderGeometry(r, r2, h, n);
  const ext = (pts, d, b = .05, holes = []) => { const s = new T.Shape(pts.map(p => new T.Vector2(...p))); holes.forEach(h => s.holes.push(new T.Path(h.map(p => new T.Vector2(...p))))); const g = new T.ExtrudeGeometry(s, { depth: d - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 4, curveSegments: 20 }); g.translate(0, 0, -(d - 2 * b) / 2); return g; };
  // the cab points to -x (toward the headline)
  for (const z of [.42, -.42]) add(body, box(6.6, .26, .14), black, .25, .92, z);
  add(body, box(.2, .2, 1), black, 3.4, .92, 0);
  // hood and cab
  add(body, ext([[-3.42, 1.02], [-3.46, 1.86], [-3.3, 2.0], [-2.02, 2.16], [-2.02, 1.02]], 1.52, .07), paint);
  add(body, ext([[-2.08, .86], [-2.08, 2.16], [-1.72, 3.1], [-1.58, 3.2], [-.5, 3.2], [-.42, 3.1], [-.42, .86]], 2.02, .07), paint);
  add(body, box(.05, .82, 1.72, .02), glass, -1.945, 2.62, 0, 0, 0, -.366); add(body, box(.03, .84, .05), black, -1.965, 2.62, 0, 0, 0, -.366);
  add(body, box(.5, .06, 1.9), chrome, -1.93, 3.1, 0, 0, 0, .28);
  for (const s of [1, -1]) {
    add(body, ext([[-1.86, 2.24], [-1.58, 2.98], [-.78, 2.98], [-.78, 2.24]], .04, .015), glass, 0, 0, s * 1.012);
    add(body, box(.012, 2.0, .012, .004), black, -.7, 1.98, s * 1.012); add(body, box(.012, 1.2, .012, .004), black, -1.95, 1.55, s * 1.012);
    add(body, box(.2, .045, .05), chrome, -.88, 2.06, s * 1.03);
    add(body, box(.07, .52, .26), chrome, -2.22, 2.62, s * 1.3); add(body, cyl(.018, .34, 10), chrome, -2.12, 2.84, s * 1.16, PI / 2); add(body, cyl(.018, .34, 10), chrome, -2.12, 2.42, s * 1.16, PI / 2);
    add(body, cyl(.29, 1.05, 40), chrome, -.98, .82, s * .93, 0, 0, PI / 2); for (const x of [-1.32, -.64]) add(body, new T.TorusGeometry(.295, .018, 8, 40), black, x, .82, s * .93, 0, PI / 2);
    add(body, box(.95, .05, .3), steelD, -.98, 1.16, s * .95);
    add(body, cyl(.085, 2.7, 28), chrome, -.24, 2.35, s * .78); add(body, cyl(.13, 1.15, 28), steelD, -.24, 1.75, s * .78); add(body, cyl(.09, .3, 28), chrome, -.2, 3.78, s * .78, 0, 0, -.3);
    add(body, box(.06, .34, .34, .06), lamp, -3.44, 1.36, s * .84); add(body, box(.16, .44, .44, .08), chrome, -3.37, 1.36, s * .84);
    add(body, box(.05, .1, .2), amber, -3.6, .96, s * .86);
    const f = new T.Shape(); f.absarc(0, 0, .74, .02, PI - .1, false); f.absarc(0, 0, .62, PI - .1, .02, true); const fg = new T.ExtrudeGeometry(f, { depth: .4, bevelEnabled: true, bevelSize: .03, bevelThickness: .03, bevelSegments: 3, curveSegments: 28 }); add(body, fg, paint, -2.55, .56, s * .87 - .2);
    add(body, box(.03, .5, .5), black, 3.42, .62, s * .8); add(body, box(.05, .12, .3), red, 3.52, .95, s * .55);
    add(body, box(.4, .05, .22), steelD, -1.72, .72, s * 1.0);
  }
  add(body, box(.08, .92, 1.12, .03), chrome, -3.5, 1.46, 0); for (let i = 0; i < 11; i++) add(body, box(.05, .78, .035, .01), black, -3.535, 1.46, -.46 + i * .092);
  add(body, box(.2, .34, 2.1, .07), chrome, -3.56, .82, 0); for (let i = 0; i < 5; i++) add(body, new T.SphereGeometry(.045, 14, 10), amber, -1.72, 3.27, -.72 + i * .36);
  // wheels
  const tyre = new T.LatheGeometry([[.3, -.17], [.5, -.18], [.56, -.15], [.575, -.1], [.575, .1], [.56, .15], [.5, .18], [.3, .17]].map(p => new T.Vector2(...p)), 56), rimG = new T.LatheGeometry([[.0, .06], [.1, .07], [.13, .02], [.25, .0], [.28, .13], [.325, .16], [.33, .12], [.33, -.12]].map(p => new T.Vector2(...p)), 48), lug = new T.CylinderGeometry(.018, .018, .05, 8), wheels = [];
  const tread = box(.05, .3, .075, .012);
  for (const [x, dual] of [[-2.55, 0], [1.3, 1], [2.55, 1]]) for (const s of [1, -1]) { const w = new T.Group(); w.position.set(x, .575, s * .9); truck.add(w); wheels.push(w); const g = new T.Group(); g.rotation.x = s * PI / 2; w.add(g);
    for (let d = 0; d <= dual; d++) { add(g, tyre, rubber, 0, -d * .38, 0); const tr = new T.InstancedMesh(tread, rubber, 44), m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(); for (let i = 0; i < 44; i++) { const a = i / 44 * 2 * PI; q.setFromEuler(e.set(0, -a, 0)); m4.compose(new T.Vector3(cos(a) * .572, -d * .38, sin(a) * .572), q, new T.Vector3(1, 1, 1)); tr.setMatrixAt(i, m4); } g.add(tr); }
    add(g, rimG, chrome, 0, .02, 0); for (let i = 0; i < 10; i++) add(g, lug, steelD, cos(i * .628) * .18, .045, sin(i * .628) * .18); for (let i = 0; i < 8; i++) add(g, cyl(.035, .012, 14), black, cos(i * .785 + .3) * .235, .028, sin(i * .785 + .3) * .235); }
  // bed, hinged at the back
  const bed = new T.Group(); bed.position.set(3.05, 1.12, 0); body.add(bed); const L = 3.25, BH = 1.28, BW = 2.12;
  add(bed, box(L, .12, BW), steelD, -L / 2, .08, 0); add(bed, box(.1, BH, BW), steel, -L + .05, BH / 2 + .1, 0);
  add(bed, box(.95, .08, BW), steel, -L - .38, BH + .16, 0); for (const s of [1, -1]) {
    add(bed, box(L, BH, .08), steel, -L / 2, BH / 2 + .1, s * (BW / 2 - .04)); add(bed, box(L + .08, .13, .16), steel, -L / 2, BH + .12, s * BW / 2); add(bed, box(L, .12, .14), steelD, -L / 2, .12, s * BW / 2);
    for (const x of [.08, .42, 2.83, 3.17]) add(bed, box(.1, BH, .13), steel, -x, BH / 2 + .1, s * (BW / 2 + .015)); }
  const gate = new T.Group(); gate.position.set(.04, BH + .1, 0); bed.add(gate); add(gate, box(.09, BH, BW - .06), steel, 0, -BH / 2, 0); for (const z of [-.6, 0, .6]) add(gate, box(.13, BH, .09), steel, .03, -BH / 2, z);
  const ram = add(body, cyl(.09, 1, 20), chrome); 
  // his steel plate logo, on both sides
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 512; { const c = cv.getContext('2d'); c.fillStyle = '#eceff3'; c.fillRect(0, 0, 1024, 512); c.strokeStyle = c.fillStyle = '#121212'; c.lineWidth = 9; c.beginPath(); c.roundRect(42, 38, 940, 436, 22); c.stroke(); for (const [x, y] of [[78, 74], [946, 74], [78, 438], [946, 438]]) { c.beginPath(); c.arc(x, y, 15, 0, 7); c.fill(); } c.textAlign = 'center'; c.font = '290px "Saira Stencil One",Anton,sans-serif'; c.letterSpacing = '14px'; c.fillText('JPG', 519, 312); c.fillRect(230, 346, 564, 8); c.font = '72px "Archivo Black",sans-serif'; c.letterSpacing = '9px'; c.fillText('HAUL CO.', 516, 428); }
  const tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 8; const logo = M('#ffffff', .25, .42, { map: tx, envMapIntensity: .7 });
  for (const s of [1, -1]) { add(bed, box(2.1, 1.07, .05, .02), chrome, -1.625, BH / 2 + .1, s * (BW / 2 + .015)); add(bed, new T.PlaneGeometry(2.04, 1.02), logo, -1.625, BH / 2 + .1, s * (BW / 2 + .045), 0, s > 0 ? 0 : PI).castShadow = false; }
  // gravel: every rock rides in the bed, slides out, falls, and lands on the pile
  const N = small ? 1100 : 2000, rg = new T.IcosahedronGeometry(1, 0); { const p = rg.attributes.position; for (let i = 0; i < p.count; i++) { const k = 1 + sin(p.getX(i) * 7 + p.getY(i) * 5 + p.getZ(i) * 9) * .16; p.setXYZ(i, p.getX(i) * k, p.getY(i) * k * .8, p.getZ(i) * k); } rg.computeVertexNormals(); }
  const rocks = new T.InstancedMesh(rg, M('#ffffff', 0, .92), N); rocks.castShadow = rocks.receiveShadow = true; rocks.frustumCulled = false; scene.add(rocks); const RK = [], col = new T.Color(), PR = 1.45, PH = 1.0, PX = 4.15;
  for (let i = 0; i < N; i++) { const u = sqrt(R()) , a = R() * 2 * PI, x = -.12 - R() * (L - .3), z = (R() - .5) * (BW - .3), hump = .34 * cos((x + L / 2) / L * 2.6) * cos(z * 1.3), y = i % 3 ? BH - .02 + hump - R() * .12 : .2 + R() * (BH - .3), rel = min(1, -x / L * .72 + R() * .28);
    RK.push({ h: [x, y, z], e: [PX + cos(a) * u * PR, max(.03, (1 - u) * PH * (.94 + R() * .06) + .02), sin(a) * u * PR * 1.05], s: .055 + R() ** 2 * .07, rel, order: 1 - u, q: new T.Quaternion().setFromEuler(new T.Euler(R() * 6, R() * 6, R() * 6)), ax: new T.Vector3(R() - .5, R() - .5, R() - .5).normalize() }); const g = .1 + R() * .2; rocks.setColorAt(i, col.setRGB(g * 1.02, g, g * .95)); }
  // low rocks go out first so the pile grows from the ground up
  { const ends = RK.map(r => [r.e, r.order]).sort((a, b) => a[0][1] - b[0][1]), byT = [...RK].sort((a, b) => a.rel - b.rel); byT.forEach((r, i) => r.e = ends[i][0]); }
  const fillB = add(bed, box(L - .2, BH - .16, BW - .2), M('#4a4743', 0, 1), -L / 2, BH / 2 + .04, 0), fillP = add(scene, new T.ConeGeometry(PR * .97, PH * .95, 40), M('#4a4743', 0, 1), PX, 0, 0);
  // ground that fades out into the page
  const gc = document.createElement('canvas'); gc.width = gc.height = 256; { const c = gc.getContext('2d'), g = c.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, '#fff'); g.addColorStop(.5, '#8a8a8a'); g.addColorStop(1, '#000'); c.fillStyle = g; c.fillRect(0, 0, 256, 256); }
  const floor = new T.Mesh(new T.PlaneGeometry(10.2, 6.2), new T.MeshStandardMaterial({ color: '#2c2d30', roughness: .75, metalness: .1, transparent: true, alphaMap: new T.CanvasTexture(gc), depthWrite: false })); floor.rotation.x = -PI / 2; floor.position.set(1.25, 0, .1); floor.receiveShadow = true; floor.renderOrder = -1; scene.add(floor);
  // dust
  const dc = document.createElement('canvas'); dc.width = dc.height = 64; { const c = dc.getContext('2d'), g = c.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(210,204,196,.5)'); g.addColorStop(1, 'rgba(210,204,196,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); } const dt = new T.CanvasTexture(dc), dust = []; for (let i = 0; i < 16; i++) { const o = new T.Sprite(new T.SpriteMaterial({ map: dt, transparent: true, depthWrite: false, opacity: 0 })); scene.add(o); dust.push({ o, a: R() * 6.28, d: i * .16, v: .5 + R() * .9 }); }

  const cam = new T.PerspectiveCamera(26, 1, .1, 80), Qb = new T.Quaternion(), Z = new T.Vector3(0, 0, 1), v = new T.Vector3(), q = new T.Quaternion(), S = new T.Vector3(), m4 = new T.Matrix4(), P0 = new T.Vector3(), P1 = new T.Vector3(); let dist = 16;
  const DUR = 9.2;
  return { DUR, resize(w, h, d) { re.setPixelRatio(d); re.setSize(w, h, false); cam.aspect = w / h; dist = max(5.2 / (2 * Math.tan(13 * PI / 180)), 9.9 / (2 * Math.tan(13 * PI / 180) * cam.aspect)); cam.updateProjectionMatrix(); },
    render(t, yaw = 0, pitch = 0) {
      const drive = 1 - (1 - min(1, t / 2)) ** 3, x = (1 - drive) * 11, brake = sin(min(1, max(0, (t - 1.35) / 1.1)) * PI) * .035, up = ss(2.4, 4.7, t) * (1 - ss(7.2, 9.1, t)), ang = -up * .86; truck.position.x = x; body.rotation.z = brake; for (const w of wheels) w.rotation.z = x / .575 * -1;
      if (t < 2.2) body.position.y = sin(t * 31) * .006 * (1 - drive); else body.position.y = t > 4 && t < 7 ? sin(t * 40) * .004 : 0;
      bed.rotation.z = ang; gate.rotation.z = -ang * 1.02 + ss(3.2, 4.0, t) * (1 - ss(7.6, 9, t)) * .45; Qb.setFromAxisAngle(Z, ang);
      P0.set(.7, 1.0, 0); P1.set(-2.15, .05, 0).applyQuaternion(Qb).add(bed.position); ram.position.copy(P0).add(P1).multiplyScalar(.5); v.copy(P1).sub(P0); ram.scale.y = max(.01, v.length()); ram.quaternion.setFromUnitVectors(S.set(0, 1, 0), v.normalize()); ram.visible = up > .02;
      const out = ss(3.4, 6.4, t); fillB.visible = out < .5; fillB.scale.y = max(.02, 1 - out * 2); fillB.position.y = (BH / 2 + .04) * max(.1, 1 - out * 2) ; const k = ss(4.5, 7.3, t) ** .6; fillP.visible = k > .05; fillP.scale.setScalar(max(.001, k)); fillP.position.y = PH * .95 / 2 * k - .02;
      RK.forEach((r, i) => { const t0 = 3.45 + r.rel * 2.6, sl = .5 + r.rel * .35, fall = .55, a = t - t0; let rot = 0; const place = f => { const h = r.h, y = h[1] + (.2 - h[1]) * min(1, f * 1.3) * .8; v.set(h[0] + (.15 - h[0]) * f, y, h[2]).applyQuaternion(Qb).add(bed.position); v.x += x; v.y += body.position.y; };
        if (a <= 0) place(0); else if (a < sl) { place((a / sl) ** 1.8); rot = a * 3; } else { place(1); const f = min(1, (a - sl) / fall), e = r.e; v.set(v.x + (e[0] - v.x) * f, v.y + (e[1] - v.y) * f * f + sin(f * PI) * .12, v.z + (e[2] - v.z) * f); rot = sl * 3 + f * 5; if (f >= 1) v.set(...e); }
        q.setFromAxisAngle(r.ax, rot).multiply(r.q); m4.compose(v, q, S.setScalar(r.s)); rocks.setMatrixAt(i, m4); }); rocks.instanceMatrix.needsUpdate = true;
      for (const d of dust) { const a = (t - 4.4 - d.d) / 2.6; d.o.visible = a > 0 && a < 1; if (d.o.visible) { const r = 1 + a * 1.3 * d.v; d.o.position.set(PX + cos(d.a) * r, .25 + a * .9 * d.v, sin(d.a) * r); d.o.scale.setScalar(.9 + a * 2.4); d.o.material.opacity = sin(a * PI) * .32; } }
      const A = -.42 + yaw, e = .2 + pitch, cx = .95, cy = 1.72 + up * .35; cam.position.set(cx + sin(A) * cos(e) * dist, cy + sin(e) * dist, cos(A) * cos(e) * dist); cam.lookAt(cx, cy, 0); re.render(scene, cam);
    } };
}
