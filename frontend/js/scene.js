// The 3D map (home page) and the single-site model (project pages).
// Site layouts live in models.js, map positions in map.js.
import * as THREE from '../vendor/three.module.min.js';
import { SITES } from './models.js';
import { LATLON, xz, ROADS, BANKS, LAND } from './map.js';

const RAD = Math.PI / 180, UNIT = 60; // metres per map unit
const PLACES = Object.fromEntries(Object.entries(LATLON).map(([k, v]) => [k, xz(v)]));
const LOW = new Set(['bunglows', 'embro']);

/* everything is collected as boxes and drawn in a few instanced calls */
function kit(streets = true) {
  const solid = [], glass = [], trees = [], rings = [], hulls = [];
  const frame = (ox, oz, rot, s) => {
    const c = Math.cos(rot), n = Math.sin(rot), X = (x, z) => ox + s * (x * c + z * n), Z = (x, z) => oz + s * (z * c - x * n);
    const put = (list, x, y, z, w, h, d, v) => list.push([X(x, z), (y + h / 2) * s, Z(x, z), w * s, h * s, d * s, v, rot]);
    return {
      box: (x, y, z, w, h, d, col) => { if (streets || col !== 0x767d88) put(solid, x, y, z, w, h, d, col); },
      hull: (w, h, d) => hulls.push([ox, h * s / 2, oz, w * s, h * s, d * s, rot]),
      win: (x, y, z, w, h, d, lit = Math.random()) => put(glass, x, y, z, w, h, d, lit),
      tree: (x, z, r) => trees.push([X(x, z), Z(x, z), r * s]),
      ring: (x, y, z, w, d) => rings.push([X(x, z), y * s, Z(x, z), w * s, d * s, rot, s]),
      sub: (x, z, r) => frame(X(x, z), Z(x, z), rot + r, s)
    };
  };
  return { solid, glass, trees, rings, hulls, frame };
}

/* flat strip between two edges */
function strip(a, b, y, mat) {
  const pos = [], idx = [];
  a.forEach((p, i) => { pos.push(p[0], y, p[1], b[i][0], y, b[i][1]); if (i) { const k = i * 2; idx.push(k - 2, k, k - 1, k - 1, k, k + 1); } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
  g.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
  mat.side = THREE.DoubleSide; const m = new THREE.Mesh(g, mat); m.receiveShadow = true; return m;
}
function road(points, w, y, mat) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => { const [x, z] = xz(p); return new THREE.Vector3(x, 0, z); }), false, 'centripetal');
  const a = [], b = [], p = new THREE.Vector3(), t = new THREE.Vector3();
  for (let i = 0; i <= 140; i++) { curve.getPointAt(i / 140, p); curve.getTangentAt(i / 140, t); a.push([p.x - t.z * w / 2, p.z + t.x * w / 2]); b.push([p.x + t.z * w / 2, p.z - t.x * w / 2]); }
  return { mesh: strip(a, b, y, mat), curve, w };
}

const LOOK = {
  day: { top: '#4f94d6', horizon: '#cfe2f1', glow: '#eaf3fa', sun: '#fff3dc', sunI: 2.7, amb: '#dbe9f8', ground: '#a5ad9c', ambI: 1.55, water: '#5b9fc9' },
  dusk: { top: '#0a2150', horizon: '#53669b', glow: '#f0a878', sun: '#ffc7a0', sunI: 0.8, amb: '#86a4f2', ground: '#2b3f80', ambI: 1.4, water: '#4a78c8' }
};

export function createScene(host, { mode = 'city', model, time = 'dusk', onPick, labels } = {}) {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); } catch (e) { return null; }
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, realRandom = Math.random;
  Math.random = rnd; // the city looks the same on every visit

  const city = mode === 'city', site = SITES[model], calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const small = () => host.clientWidth < 760, tall = () => host.clientWidth / host.clientHeight < 0.9;
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, small() ? 1.75 : 2));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.shadowMap.autoUpdate = false;
  host.prepend(renderer.domElement);

  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, city ? 0.5 : 2, city ? 420 : 900);
  scene.fog = new THREE.Fog('#cfe2f1', city ? 70 : 900, city ? 146 : 1000);
  const sky = new THREE.Mesh(new THREE.SphereGeometry(city ? 300 : 600, 32, 20), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, glow: { value: new THREE.Color() } },
    vertexShader: 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec3 d;uniform vec3 top,hor,glow;void main(){vec3 n=normalize(d);float h=clamp(n.y/.34,0.,1.);float s=pow(max(dot(normalize(vec2(n.x,n.z)),normalize(vec2(.62,-.78))),0.),5.);vec3 c=mix(hor,top,pow(h,.62));c=mix(c,glow,s*smoothstep(0.,.16,h)*(1.-smoothstep(.16,.8,h))*.9);gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}'
  }));
  scene.add(sky);
  const hemi = new THREE.HemisphereLight(); scene.add(hemi);
  const sun = new THREE.DirectionalLight(); sun.castShadow = true;
  sun.position.set(city ? 34 : 11, city ? 44 : 17, city ? 24 : 10);
  if (city) { sun.target.position.set(0, 0, -8); sun.position.z -= 8; scene.add(sun.target); }
  const sh = city ? 44 : 10; Object.assign(sun.shadow.camera, { left: -sh, right: sh, top: sh, bottom: -sh, near: 1, far: 140 });
  sun.shadow.mapSize.setScalar(small() ? 2048 : 4096); sun.shadow.bias = -0.0005; sun.shadow.normalBias = city ? 0.03 : 0.012; scene.add(sun);

  const lam = (color) => new THREE.MeshLambertMaterial({ color });
  const ground = new THREE.Mesh(new THREE.CircleGeometry(city ? 270 : 8.6, 80), lam(city ? 0xc2ccb4 : 0xd9dfd8));
  ground.rotation.x = -Math.PI / 2; ground.position.y = -0.01; ground.receiveShadow = true; scene.add(ground);
  const waterMat = lam(0xffffff), k = kit(!city), cars = [], picks = [];

  // Project pages: fit the site into a 13-unit frame, with the printed plan's own "up".
  const fit = city ? 0 : 11.6 / Math.max(site.d + 16, site.w * 0.92 + 10, LOW.has(model) ? 0 : 88);

  if (city) {
    scene.add(strip(BANKS[0], BANKS[1], 0.02, waterMat));
    const mat = lam(0x747c89), roads = ROADS.map((r, i) => { const o = road(r.p, r.w, 0.04 + i * 0.004, mat); scene.add(o.mesh); return o; });

    // cells that must stay clear: roads, river, sites
    const G = 0.5, busy = new Set(), mark = (x, z, r) => { for (let a = -r; a <= r; a += G) for (let b = -r; b <= r; b += G) if (a * a + b * b <= r * r) busy.add(Math.round((x + a) / G) + ',' + Math.round((z + b) / G)); };
    for (const r of roads) for (const p of r.curve.getSpacedPoints(420)) mark(p.x, p.z, r.w / 2 + 0.55);
    BANKS[0].forEach((p, i) => { if (!i) return; const o = BANKS[0][i - 1], q = BANKS[1][i], n = BANKS[1][i - 1]; for (let u = 0; u < 1; u += 0.09) for (let v = -0.06; v <= 1.06; v += 0.05) { const x0 = o[0] + (p[0] - o[0]) * u, z0 = o[1] + (p[1] - o[1]) * u, x1 = n[0] + (q[0] - n[0]) * u, z1 = n[1] + (q[1] - n[1]) * u; mark(x0 + (x1 - x0) * v, z0 + (z1 - z0) * v, 0.5); } });
    for (const [key, [x, z]] of Object.entries(PLACES)) {
      const s = SITES[key], q = s.scale / UNIT, rot = -s.up * RAD, f = k.frame(x, z, rot, q); s.build(f);
      const hw = s.w * q / 2 + 0.45, hd = s.d * q / 2 + 1.3, c = Math.cos(rot), n = Math.sin(rot);
      for (let a = -hw; a <= hw; a += 0.4) for (let b = -hd; b <= hd; b += 0.4) mark(x + a * c + b * n, z + b * c - a * n, 0.4);
      const h = LOW.has(key) ? 0.8 : 3.6, hit = new THREE.Mesh(new THREE.BoxGeometry(s.w * q, h, s.d * q), new THREE.MeshBasicMaterial({ visible: false }));
      hit.position.set(x, h / 2, z); hit.rotation.y = rot; hit.userData.key = key; scene.add(hit); picks.push(hit);
    }
    const free = (x, z, r) => { for (let a = -r; a <= r; a += G) for (let b = -r; b <= r; b += G) if (busy.has(Math.round((x + a) / G) + ',' + Math.round((z + b) / G))) return false; return true; };

    // the rest of the city follows the satellite land cover: houses where it is built up, trees where it is green
    const g = k.frame(0, 0, 0, 1), { x0, z0, step, rows } = LAND, dens = small() ? 0.6 : 1;
    rows.forEach((r, j) => [...r].forEach((ch, i) => {
      const cx = x0 + (i + 0.5) * step, cz = z0 + (j + 0.5) * step, b = +ch / 9;
      if (cz > 62 && Math.hypot(cx - PLACES.embro[0], cz - PLACES.embro[1]) > 17) return;
      for (let q = 0; q < 2; q++) {
        const x = cx + (rnd() - 0.5) * step, z = cz + (rnd() - 0.5) * step, roll = rnd(), big = rnd();
        if (roll < b * 0.78 * dens) {
          const w = 0.42 + rnd() * 0.5, d = 0.42 + rnd() * 0.5; if (!free(x, z, Math.max(w, d) / 2)) continue;
          const h = big > 0.93 ? 1.1 + rnd() * 0.9 : 0.24 + rnd() * 0.5; mark(x, z, Math.max(w, d) / 2);
          g.box(x, 0, z, w, h, d, [0xe2e6ea, 0xd6dce3, 0xece8e0, 0xdcd6cc][(i + j + q) % 4]);
          for (let f = 0.08; f < h - 0.14; f += 0.2) for (const c of [-0.26, 0.1]) if (rnd() > 0.42) g.win(x + c * w, f, z + d / 2, w * 0.2, 0.1, 0.02);
        } else if (roll > 0.84 - (1 - b) * 0.16 * dens && free(x, z, 0.12)) k.trees.push([x, z, 0.13 + rnd() * 0.13]);
      }
    }));

    const n = small() ? 40 : 84, m = new THREE.InstancedMesh(new THREE.BoxGeometry(0.26, 0.1, 0.12), lam(0xffffff), n);
    const l = new THREE.InstancedMesh(new THREE.BoxGeometry(0.035, 0.045, 0.13), new THREE.MeshBasicMaterial({ fog: false }), n);
    for (let i = 0; i < n; i++) {
      const r = roads[[0, 0, 1, 2, 0, 8, 1, 7][i % 8]], dir = i % 2 ? 1 : -1;
      cars.push({ c: r.curve, t: 0.04 + rnd() * 0.92, dir, off: r.w * 0.24 * dir, v: (0.55 + rnd() * 0.4) / r.curve.getLength() });
      m.setColorAt(i, new THREE.Color([0xffffff, 0xd2d6dc, 0x39414f, 0xb4583f][i % 4])); l.setColorAt(i, new THREE.Color(dir > 0 ? 0xffedc2 : 0xff5a45));
    }
    cars.m = m; cars.l = l; m.frustumCulled = l.frustumCulled = false; scene.add(m, l);
  } else {
    site.build(k.frame(0, 0, 0, fit)); waterMat.visible = false;
  }

  /* instancing */
  const unit = new THREE.BoxGeometry(1, 1, 1), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), S = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), col = new THREE.Color();
  const lay = (list, mat, tint) => { if (!list.length) return null; const m = new THREE.InstancedMesh(unit, mat, list.length); list.forEach((b, i) => { m.setMatrixAt(i, M.compose(P.set(b[0], b[1], b[2]), Q.setFromAxisAngle(UP, b[7]), S.set(b[3], b[4], b[5]))); m.setColorAt(i, tint(b)); }); m.frustumCulled = false; scene.add(m); return m; };
  const solids = lay(k.solid, lam(0xffffff), (b) => col.set(b[6])); solids.castShadow = solids.receiveShadow = true;
  const winMat = new THREE.MeshBasicMaterial(), night = { value: 0 };
  winMat.onBeforeCompile = (s) => { s.uniforms.night = night; s.fragmentShader = 'uniform float night;\n' + s.fragmentShader.replace('#include <color_fragment>', 'float lit=step(vColor.r,.5);vec3 dayC=mix(vec3(.16,.26,.38),vec3(.30,.44,.58),vColor.g);vec3 lamp=mix(vec3(1.,.62,.22),vec3(1.,.80,.46),vColor.g);vec3 off=vec3(.045,.07,.16);diffuseColor.rgb=mix(dayC,mix(off,lamp,lit),smoothstep(vColor.g*.5,vColor.g*.5+.5,night));'); };
  lay(k.glass, winMat, (b) => col.setRGB(b[6], (b[6] * 7.3) % 1, 0, THREE.LinearSRGBColorSpace));
  const tm = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), lam(0xffffff), k.trees.length);
  k.trees.forEach(([x, z, r], i) => { tm.setMatrixAt(i, M.compose(P.set(x, r * 1.15, z), Q.identity(), S.set(r, r * 1.25, r))); tm.setColorAt(i, col.set([0x5c8a56, 0x6f9b60, 0x4c7a52][i % 3])); });
  tm.castShadow = true; tm.frustumCulled = false; scene.add(tm);

  // Silvassa Hill's curved, open-centred roof
  for (const [x, y, z, w, d, rot, s] of k.rings) {
    const a = w / 2 + 2 * s, b = d / 2 + 2 * s, e = 2.6 * s, sh2 = new THREE.Shape(), ho = new THREE.Path();
    sh2.moveTo(-a, -b); sh2.quadraticCurveTo(0, -b - e, a, -b); sh2.quadraticCurveTo(a + e, 0, a, b); sh2.quadraticCurveTo(0, b + e, -a, b); sh2.quadraticCurveTo(-a - e, 0, -a, -b);
    const q = 0.62; ho.moveTo(-a * q, -b * q); ho.lineTo(-a * q, b * q); ho.lineTo(a * q, b * q); ho.lineTo(a * q, -b * q); ho.lineTo(-a * q, -b * q); sh2.holes.push(ho);
    const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh2, { depth: 0.7 * s, bevelEnabled: false, curveSegments: 16 }), lam(0xf6f4ef));
    m.rotation.set(-Math.PI / 2, 0, rot); m.rotation.order = 'YXZ'; m.rotation.set(-Math.PI / 2, rot, 0); m.position.set(x, y, z); m.castShadow = true; scene.add(m);
    const f = kit(), fr = f.frame(x, z, rot, 1); for (const i of [-1, 1]) for (const j of [-1, 0, 1]) fr.box(i * w * 0.4, y - 4.6 * s, j * d * 0.42, 0.7 * s, 4.6 * s, 0.7 * s, 0xf3efe7);
    lay(f.solid, lam(0xffffff), (u) => col.set(u[6])).castShadow = true;
  }
  renderer.shadowMap.needsUpdate = true; Math.random = realRandom;

  /* day and dusk */
  const mix = (a, b, t) => col.set(a).lerp(new THREE.Color(b), t);
  let tod = time === 'dusk' ? 1 : 0, todTo = tod;
  function paint() {
    const a = LOOK.day, b = LOOK.dusk, t = tod, u = sky.material.uniforms, n = (p) => a[p] + (b[p] - a[p]) * t;
    u.top.value.copy(mix(a.top, b.top, t)); u.hor.value.copy(mix(a.horizon, b.horizon, t)); u.glow.value.copy(mix(a.glow, b.glow, t));
    scene.fog.color.copy(u.hor.value); sun.color.copy(mix(a.sun, b.sun, t)); sun.intensity = n('sunI');
    hemi.color.copy(mix(a.amb, b.amb, t)); hemi.groundColor.copy(mix(a.ground, b.ground, t)); hemi.intensity = n('ambI');
    waterMat.color.copy(mix(a.water, b.water, t)); night.value = t; if (cars.l) cars.l.visible = t > 0.35;
  }
  paint();

  /* camera */
  const view = { x: 0, y: 0, z: 0, yaw: 0, pitch: 0, dist: 0, fov: 30 }, goal = {};
  let key = null, plan = false;
  function home() {
    const wide = host.clientWidth / host.clientHeight;
    if (!city) return plan ? { x: 0, y: 0, z: 0.7, yaw: 0, pitch: 1.565, dist: 150 / Math.min(1, wide * 1.05), fov: 5.6 } : { x: 0, y: LOW.has(model) ? 0 : 2.35, z: 0.4, fov: 30, yaw: model === 'bunglows' ? 0.75 : 0.6, pitch: LOW.has(model) ? 0.62 : 0.36, dist: (LOW.has(model) ? 24 : 25) / Math.min(1, wide * 0.95) };
    if (wide < 0.9) return { x: -12, y: 6, z: -2, yaw: -0.2, pitch: 0.42, dist: 68 };
    return { x: -2.6, y: 6.4 + Math.max(0, 830 - host.clientHeight) * 0.02, z: -3.5, yaw: -0.16, pitch: 0.335, dist: Math.max(68, 128 / wide) };
  }
  function focus(id) {
    key = id || null; if (!key) return Object.assign(goal, home());
    const [x, z] = PLACES[key], s = SITES[key], low = LOW.has(key), narrow = small(), yaw = -s.up * RAD + (key === 'heaven' ? 0.5 : key === 'bunglows' ? 0.8 : key === 'sunlight' ? 1.3 : 0.55);
    const near = Math.atan2(Math.sin(yaw), Math.cos(yaw)), dist = (narrow ? 19 : 17) * (low ? 1 : 1.05), off = narrow ? 0 : -2.7;
    // take the short way round
    const turn = near + Math.round((view.yaw - near) / (Math.PI * 2)) * Math.PI * 2;
    Object.assign(goal, { x: x + Math.cos(turn) * off, y: narrow ? -1.2 : low ? 0.2 : 1.4, z: z - Math.sin(turn) * off, yaw: turn, pitch: low ? 0.62 : 0.33, dist });
  }
  focus(null); Object.assign(view, goal); if (city && !calm) { view.dist *= 1.25; view.pitch += 0.12; }

  function place() {
    const c = Math.cos(view.pitch); cam.up.set(0, 1, 0);
    cam.position.set(view.x + Math.sin(view.yaw) * c * view.dist, view.y + Math.sin(view.pitch) * view.dist, view.z + Math.cos(view.yaw) * c * view.dist);
    if (cam.fov !== view.fov) { cam.fov = view.fov; cam.updateProjectionMatrix(); }
    cam.lookAt(view.x, view.y, view.z); cam.updateMatrixWorld();
  }
  function size() {
    const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); if (!key) focus(null); dirty = true; wake();
  }

  const ray = new THREE.Raycaster(), m2 = new THREE.Vector2();
  const blocks = k.hulls.map(([x, y, z, w, h, d, rot]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ visible: false })); m.position.set(x, y, z); m.rotation.y = rot; m.updateMatrixWorld(); return m; });

  /* labels that follow the buildings */
  const pins = city ? [...host.querySelectorAll('[data-pin]')].map((el) => { const id = el.dataset.pin, [x, z] = PLACES[id]; return { el, id, p: new THREE.Vector3(x + (id === 'bunglows' ? 1.6 : 0), LOW.has(id) ? 0.5 : 3.75, z - (id === 'bunglows' ? 1.6 : 0)) }; })
    : site.marks.map(([text, x, z, up]) => { const el = document.createElement('span'); el.className = 'mark'; el.append(...(labels?.(text) ?? [text])); host.append(el); return { el, up, p: new THREE.Vector3(x * fit, up ? 53 * fit : 0.12, z * fit) }; });
  function setPins() {
    const w = host.clientWidth, h = host.clientHeight;
    for (const n of pins) {
      P.copy(n.p).project(cam); let x = (P.x + 1) / 2 * w, y = (1 - P.y) / 2 * h, off = Math.abs(P.x) > 1.02 || Math.abs(P.y) > 1.02 || P.z > 1;
      // Embro Park stands about 5.5 km south-east, behind the viewer: park its label at the edge that points there.
      const away = n.id === 'embro' && !key; n.el.classList.toggle('away', away);
      if (away) { n.el.style.transform = `translate(${w - (small() ? 14 : 40)}px,${h - (small() ? 124 : 86)}px) translate(-100%,-100%)`; n.el.classList.remove('off'); continue; }
      if (!city && !off && !plan && !n.up) { ray.set(cam.position, n.p.clone().sub(cam.position).normalize()); const o = ray.intersectObjects(blocks)[0]; off = !!o && o.distance < cam.position.distanceTo(n.p) - 0.3; }
      n.el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%)`; n.el.classList.toggle('off', off);
    }
  }

  /* traffic */
  const Tn = new THREE.Vector3(), HP = new THREE.Vector3();
  function drive(dt) {
    cars.forEach((c, i) => {
      c.t += c.v * c.dir * dt; if (c.t > 0.97) c.t = 0.03; if (c.t < 0.03) c.t = 0.97;
      c.c.getPointAt(c.t, P); c.c.getTangentAt(c.t, Tn); P.x -= Tn.z * c.off; P.z += Tn.x * c.off; P.y = 0.12; Q.setFromAxisAngle(UP, Math.atan2(-Tn.z, Tn.x));
      cars.m.setMatrixAt(i, M.compose(P, Q, S.set(1, 1, 1))); HP.copy(P).addScaledVector(Tn, 0.13); cars.l.setMatrixAt(i, M.compose(HP, Q, S));
    });
    if (cars.length) { cars.m.instanceMatrix.needsUpdate = true; cars.l.instanceMatrix.needsUpdate = true; }
  }
  drive(0);

  /* draw only while on screen and something moves */
  let raf = 0, last = 0, seen = true, dirty = true; const moving = city && !calm;
  function frame(now) {
    raf = 0; const dt = Math.min((now - last) / 1000, 0.05); last = now; let busy = false; const e = calm ? 1 : 1 - Math.exp(-dt * 2.9);
    for (const q in goal) { const d = goal[q] - view[q]; if (Math.abs(d) > 0.0005) { view[q] += d * e; busy = true; } }
    if (tod !== todTo) { tod = calm ? todTo : tod + Math.sign(todTo - tod) * Math.min(dt * 0.8, Math.abs(todTo - tod)); paint(); busy = true; }
    if (moving) drive(dt);
    if (busy || moving || dirty) { place(); setPins(); renderer.render(scene, cam); dirty = false; }
    if (busy || moving) wake();
  }
  function wake() { if (!raf && seen && !document.hidden) raf = requestAnimationFrame(frame); }
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) { last = performance.now(); dirty = true; wake(); } }).observe(host);
  document.addEventListener('visibilitychange', () => { last = performance.now(); dirty = true; wake(); });
  new ResizeObserver(size).observe(host);

  /* drag to look around, click a building to open it */
  const cv = renderer.domElement; let drag = null;
  const hitAt = (ev) => { const r = cv.getBoundingClientRect(); m2.set((ev.clientX - r.left) / r.width * 2 - 1, 1 - (ev.clientY - r.top) / r.height * 2); ray.setFromCamera(m2, cam); return ray.intersectObjects(picks)[0]?.object.userData.key; };
  cv.addEventListener('pointerdown', (ev) => { drag = { x: ev.clientX, y: ev.clientY, yaw: goal.yaw, pitch: goal.pitch, moved: false }; });
  addEventListener('pointermove', (ev) => {
    if (!drag) { if (city && ev.target === cv && ev.pointerType === 'mouse') cv.style.cursor = hitAt(ev) ? 'pointer' : 'grab'; return; }
    const dx = ev.clientX - drag.x, dy = ev.clientY - drag.y; if (Math.abs(dx) + Math.abs(dy) > 6) drag.moved = true;
    let yaw = drag.yaw - dx * (city && !key ? 0.0032 : 0.009); if (city && !key) yaw = Math.max(-1, Math.min(0.6, yaw));
    goal.yaw = yaw; if (ev.pointerType === 'mouse') goal.pitch = Math.max(0.1, Math.min(1.5, drag.pitch + dy * 0.004)); wake();
  });
  addEventListener('pointerup', (ev) => { if (drag && !drag.moved && city && ev.target === cv) { const h = hitAt(ev); if (h) onPick?.(h); } drag = null; });
  addEventListener('pointercancel', () => { drag = null; });

  size(); last = performance.now(); wake();
  return {
    focus: (q) => { focus(q); wake(); }, setTime: (t) => { todTo = t === 'dusk' ? 1 : 0; wake(); }, turn: (d) => { goal.yaw += d; wake(); },
    plan: (on) => { plan = on; view.yaw = Math.atan2(Math.sin(view.yaw), Math.cos(view.yaw)); focus(null); wake(); }
  };
}
