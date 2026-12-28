/**
 * 3D描画の土台
 * カメラ、光、色つき部品を1つの形にまとめる関数
 */

/* ---------- 描画の土台 ---------- */
const gl = $('gl'),
  ui = $('ui'),
  g = ui.getContext('2d');
let ren;
try {
  ren = new T.WebGLRenderer({ canvas: gl, antialias: true, powerPreference: 'high-performance' });
} catch (e) {
  $('go').textContent = 'この端末では3Dを表示できません';
  throw e;
}
ren.shadowMap.enabled = true;
ren.shadowMap.type = T.PCFShadowMap;
const scene = new T.Scene();
scene.background = C('#7d9a6a');
const cam = new T.PerspectiveCamera(34, 1, 5, 240);
const hemi = new T.HemisphereLight('#eaf4ff', '#8a7a55', 1.7);
scene.add(hemi);
const presentG = new T.Group();
scene.add(presentG); // 今の世界にだけあるもの
const sun = new T.DirectionalLight('#fff0cf', 2.3);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 26, bottom: -26, near: 1, far: 80 });
sun.shadow.bias = -0.002;
sun.shadow.normalBias = 0.04;
scene.add(sun, sun.target);
let VW = 1,
  VH = 1,
  DPR = 1,
  dist = 40,
  inset = 0;
const probe = document.createElement('i');
probe.style.cssText = 'position:fixed;height:env(safe-area-inset-top,0px);width:0';
document.body.append(probe);
const resize = () => {
  VW = innerWidth;
  VH = innerHeight;
  DPR = min(devicePixelRatio || 1, 2);
  ren.setPixelRatio(DPR);
  ren.setSize(VW, VH, false);
  ui.width = VW * DPR;
  ui.height = VH * DPR;
  cam.aspect = VW / VH;
  dist = clamp(8.2 / (Math.tan((17 * PI) / 180) * cam.aspect), 30, 58);
  cam.updateProjectionMatrix();
  inset = probe.offsetHeight;
};
addEventListener('resize', resize);
resize();

/* 部品を色つきで1つの形にまとめる(面ごとの陰影=ローポリ) */
const box = (w, h, d) => new T.BoxGeometry(w, h, d),
  cyl = (a, b, h, n = 6) => new T.CylinderGeometry(a, b, h, n),
  ico = (r, d = 0) => new T.IcosahedronGeometry(r, d),
  cone = (r, h, n = 6) => new T.ConeGeometry(r, h, n);
const dm = new T.Object3D();
const merge = (parts) => {
  const P = [],
    K = [];
  for (const [geo, col, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx] of parts) {
    const q = geo.index ? geo.toNonIndexed() : geo.clone();
    dm.position.set(x, y, z);
    dm.rotation.set(rx, ry, rz);
    dm.scale.set(sx, sy, sz);
    dm.updateMatrix();
    q.applyMatrix4(dm.matrix);
    const c = C(col),
      a = q.attributes.position.array;
    for (let i = 0; i < a.length; i += 3) {
      P.push(a[i], a[i + 1], a[i + 2]);
      K.push(c.r, c.g, c.b);
    }
  }
  const o = new T.BufferGeometry();
  o.setAttribute('position', new T.Float32BufferAttribute(P, 3));
  o.setAttribute('color', new T.Float32BufferAttribute(K, 3));
  o.computeVertexNormals();
  return o;
};
const VM = new T.MeshLambertMaterial({ vertexColors: true });
const mesh = (geo, m = VM, cast = true) => {
  const o = new T.Mesh(geo, m);
  o.castShadow = cast;
  o.receiveShadow = true;
  return o;
};
const inst = (geo, n, m = VM, cast = true) => {
  const o = new T.InstancedMesh(geo, m, n);
  o.castShadow = cast;
  o.receiveShadow = true;
  o.frustumCulled = false;
  o.count = 0;
  scene.add(o);
  return o;
};
const put = (im, x, y, z, ry, s, sy = s, col, ax = 0, az = 0) => {
  dm.position.set(x, y, z);
  dm.rotation.set(ax, ry, az, 'ZXY');
  dm.scale.set(s, sy, s);
  dm.updateMatrix();
  im.setMatrixAt(im.count, dm.matrix);
  if (col) im.setColorAt(im.count, col);
  im.count++;
};
const flush = (...a) =>
  a.forEach((i) => {
    i.instanceMatrix.needsUpdate = true;
    if (i.instanceColor) i.instanceColor.needsUpdate = true;
  });
