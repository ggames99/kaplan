const barrierZ = 28,
  startZ = 20,
  depotZ = 34;
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
const $ = (id) => document.getElementById(id),
  { sin, cos, PI, abs, hypot, atan2, min, max, random: r } = Math,
  clamp = (v, a, b) => max(a, min(v, b)),
  pick = (a) => a[Math.floor(r() * a.length)],
  V = T.Vector3;
const truckSize = 0.71,
  humanSize = 0.77,
  startSpan = 36.5;
const renderer = new T.WebGLRenderer({
    canvas: $("view"),
    antialias: false,
    powerPreference: "high-performance",
  }),
  scene = new T.Scene(),
  cam = new T.OrthographicCamera(-22, 22, 12, -12, 0.1, 260);
scene.background = new T.Color(0x0d1429);
scene.fog = new T.Fog(0x172444, 118, 188);
const sun = new T.DirectionalLight(0x92abf9, 1.08);
sun.position.set(-24, 42, -14);
scene.add(sun.target, sun, new T.HemisphereLight(0xb2caff, 0x8191b5, 0.99));
let rim = new T.DirectionalLight(0xffcc89, 0.69);
rim.position.set(8, 7, 15);
scene.add(rim);
renderer.shadowMap.enabled = sun.castShadow = true;
renderer.shadowMap.type = T.PCFShadowMap;
Object.assign(sun.shadow.camera, {
  left: -42,
  right: 42,
  bottom: -45,
  top: 45,
  near: 0.1,
  far: 116,
});
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.normalBias = 0.012;
sun.shadow.bias = -0.00028;
// Shade at a virtual pixel resolution. Depth discontinuities ink silhouettes, never UI.
const buffer = new T.WebGLRenderTarget(1, 1, {
  minFilter: T.NearestFilter,
  magFilter: T.NearestFilter,
  depthTexture: new T.DepthTexture(1, 1),
});
const post = new T.Scene(),
  screenCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const uniforms = {
  windowSize: { value: new T.Vector4() },
  picture: { value: buffer.texture },
  depthTex: { value: buffer.depthTexture },
  pixel: { value: new T.Vector2() },
  intensity: { value: 1 },
};
const grade = new T.ShaderMaterial({
  uniforms,
  depthWrite: false,
  depthTest: false,
  vertexShader: `varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,
  fragmentShader: `
uniform sampler2D picture,depthTex;
uniform vec2 pixel;
uniform vec4 windowSize;
uniform float intensity;
varying vec2 v;
float Z(vec2 p){return texture2D(depthTex,p).r*260.;}
void main(){
 vec2 uv=(floor(v/pixel)+.5)*pixel;
 vec3 c=texture2D(picture,uv).rgb;
 vec2 x=vec2(pixel.x,0.),y=vec2(0.,pixel.y);
 float z=Z(uv);
 vec4 d=vec4(Z(uv+x),Z(uv-x),Z(uv+y),Z(uv-y))-z;
 float edge=max(max(-d.x,-d.y),max(-d.z,-d.w));
 float occlusion=clamp((z*4.-Z(uv+x*2.)-Z(uv-x*2.)-Z(uv+y*2.)-Z(uv-y*2.))*.22,0.,1.);
 vec3 halo=vec3(0.);
 for(int i=0;i<8;i++){
 float a=float(i)*2.4;
 vec2 shift=vec2(cos(a),sin(a))*(1.+float(i)*.73);
 vec3 l=texture2D(picture,uv+shift*pixel).rgb;
 halo+=max(l-.55,0.);
 }
 c*=1.-intensity*(smoothstep(.22,1.12,edge)*.3+.13*occlusion);
 c+=halo*.057;
 c=pow(max(vec3(.0),c),vec3(.45455));
 c=(c-.3)*1.045+.289;
 c+=vec3(.008,.009,.015);
 c*=1.-.48*dot(v-.5,v-.5);
 float grain=fract(52.982*fract(dot(floor(uv/pixel),vec2(.06711056,.00583715))));
 c+=(.023+intensity*.024)*(grain-.5);
 if(z>230.&&windowSize.w<32.){
  vec2 roadCoord=windowSize.xy+(uv-.5)*windowSize.zw*vec2(1.,-1.);
  vec2 cell=floor(roadCoord*vec2(82.,123.));
  float pebble=fract(52.982*fract(dot(cell,vec2(.06711056,.00583715))));
  float sand=fract(117.15*fract(dot(floor(roadCoord*29.),vec2(.13483,.015715))));
  c+=(1.-smoothstep(5.,32.,windowSize.w))*((pebble-.5)*.067+(sand-.5)*.033);
 }
 // Alternating pixel pairs soften colour bands without softening the silhouettes.
 vec2 cell=mod(floor(uv/pixel),2.);
 float screenDot=(mod(cell.x+cell.y,2.)*.5 + cell.y*.25 - .375);
 c=mix(c,floor(c*34.+.5+.54*screenDot)/34.,intensity);
 gl_FragColor=vec4(c,1.);
}`,
});
post.add(new T.Mesh(new T.PlaneGeometry(2, 2), grade));
let quality = 1,
  look = 2;
function resize() {
  cam.aspect = innerWidth / innerHeight;
  let scale =
    look === 0
      ? min(1, 1420 / innerWidth)
      : look === 1
        ? min(1, 720 / innerWidth)
        : min(devicePixelRatio, 1.4, 2000 / innerWidth);
  let w = Math.round(innerWidth * scale * quality),
    h = Math.round(innerHeight * scale * quality);
  renderer.setSize(w, h, false);
  buffer.setSize(w, h);
  uniforms.pixel.value.set(1 / w, 1 / h);
  uniforms.intensity.value = look === 2 ? 0.26 : 0.84;
}
function drawFrame() {
  renderer.setRenderTarget(buffer);
  renderer.render(scene, cam);
  renderer.setRenderTarget(null);
  renderer.render(post, screenCam);
}
onresize = resize;
resize();
function group(parent = scene, x = 0, y = 0, z = 0) {
  let o = new T.Group();
  parent.add(o);
  o.position.set(x, y, z);
  return o;
}
const box = new T.BoxGeometry(),
  round = new RoundedBoxGeometry(1, 1, 1, 1, 0.12),
  ball = new T.IcosahedronGeometry(0.5, 1),
  tube = new T.CylinderGeometry(0.5, 0.5, 1, 12),
  plane = new T.PlaneGeometry(),
  leaf = new T.DodecahedronGeometry(0.5),
  cone = new T.CylinderGeometry(0.1, 0.5, 1, 8);
const mats = new Map(),
  black = 0x182333,
  glass = 0x183c53,
  white = 0xf3f5ee,
  blue = 0x1254ad,
  steel = 0x465468,
  orange = 0xff641e;
function mat(c) {
  if (c.isMaterial) return c;
  if (!mats.has(c))
    mats.set(c, new T.MeshStandardMaterial({ color: c, roughness: 0.76 }));
  return mats.get(c);
}
function part(p, c, x, y, z, w, h, d, g = box, a = 0, b = 0, f = 0) {
  let o = new T.Mesh(g, mat(c));
  o.position.set(x, y, z);
  o.scale.set(w, h, d);
  o.rotation.set(a, b, f);
  o.castShadow = o.receiveShadow = g !== plane;
  p.add(o);
  return o;
}
function texture(w, h, draw) {
  let c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d"), w, h);
  let t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
function label(s, bg = "#103f88", fg = "white", size = 88) {
  return new T.MeshBasicMaterial({
    map: texture(512, 128, (c) => {
      c.fillStyle = bg;
      c.fillRect(0, 0, 512, 128);
      c.fillStyle = fg;
      c.textAlign = "center";
      c.direction = "rtl";
      c.font = "900 " + size + "px Rubik,Arial";
      c.fillText(s, 256, 96, 495);
    }),
    side: T.DoubleSide,
  });
}
const glow = texture(128, 128, (c) => {
  let g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "white");
  g.addColorStop(0.4, "#ffffff70");
  g.addColorStop(1, "#ffffff00");
  c.fillStyle = g;
  c.fillRect(0, 0, 128, 128);
});
const shade = new T.MeshBasicMaterial({
  map: glow,
  color: 0x080f20,
  transparent: true,
  opacity: 0.73,
  depthWrite: false,
});
function shadow(p, x, z, w, d, y = 0.035) {
  return part(p, shade, x, y, z, w, d, 1, plane, -PI / 2);
}
// Batch static geometry by material and primitive.
// Compact small colored parts into one vertex-colored draw per surface type.
// Large repeated sets stay instanced with a per-instance tint.
const flatPaint = new T.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.77,
  }),
  litPaint = new T.MeshBasicMaterial({ vertexColors: true });
const instancePaint = new T.MeshStandardMaterial({ roughness: 0.77 }),
  instanceLit = new T.MeshBasicMaterial();
function batch(p) {
  p.updateWorldMatrix(true, true);
  const inv = p.matrixWorld.clone().invert(),
    sets = new Map(),
    matrix = new T.Matrix4();
  p.traverse((o) => {
    if (!o.isMesh) return;
    let colorOnly = !o.material.map && !o.material.transparent;
    let key = colorOnly
      ? o.material.isMeshBasicMaterial
        ? "basic"
        : "paint"
      : "texture" + o.material.id;
    if (!sets.has(key)) sets.set(key, []);
    sets.get(key).push(o);
  });
  p.clear();
  for (let [kind, items] of sets) {
    let colorOnly = kind === "basic" || kind === "paint",
      selfLit = kind === "basic",
      groups = new Map();
    for (let o of items) {
      let id = o.geometry.id;
      if (!groups.has(id)) groups.set(id, []);
      groups.get(id).push(o);
    }
    let small = [];
    for (let list of groups.values()) {
      if (list.length < 20 && colorOnly) {
        small.push(...list);
        continue;
      }
      let o = list[0],
        m = new T.InstancedMesh(
          o.geometry,
          colorOnly ? (selfLit ? instanceLit : instancePaint) : o.material,
          list.length,
        );
      list.forEach((v, i) => {
        m.setMatrixAt(i, matrix.multiplyMatrices(inv, v.matrixWorld));
        if (colorOnly) m.setColorAt(i, v.material.color);
      });
      m.castShadow = m.receiveShadow = o.castShadow && !selfLit;
      p.add(m);
    }
    if (small.length) {
      const geometries = small.map((o) => {
        let g = o.geometry.clone();
        g.applyMatrix4(matrix.multiplyMatrices(inv, o.matrixWorld));
        if (!g.index) {
          const indices = Array.from(
            { length: g.attributes.position.count },
            (_, i) => i,
          );
          g.setIndex(indices);
        }
        let rgb = new Float32Array(g.attributes.position.count * 3);
        for (let j = 0; j < rgb.length; j += 3)
          o.material.color.toArray(rgb, j);
        g.setAttribute("color", new T.BufferAttribute(rgb, 3));
        return g;
      });
      let m = new T.Mesh(
        mergeGeometries(geometries),
        selfLit ? litPaint : flatPaint,
      );
      m.castShadow = m.receiveShadow = !selfLit;
      p.add(m);
      for (let g of geometries) g.dispose();
    }
  }
}
// Stable procedural scenery independent of the crowd RNG
let seed = 31717;
function rand() {
  seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
  return seed / 4294967296;
}
const choose = (a) => a[Math.floor(rand() * a.length)];
const brightMap = new Map();
function lit(c) {
  if (!brightMap.has(c))
    brightMap.set(c, new T.MeshBasicMaterial({ color: c }));
  return brightMap.get(c);
}
const obstacles = [];
const halos = new Map();
function flare(p, x, y, z, d, color, alpha = 0.6) {
  let id = color + "_" + alpha;
  if (!halos.has(id))
    halos.set(
      id,
      new T.SpriteMaterial({
        map: glow,
        color,
        transparent: true,
        blending: T.AdditiveBlending,
        depthWrite: false,
        opacity: alpha,
      }),
    );
  let o = new T.Sprite(halos.get(id));
  o.scale.set(d, d, 1);
  o.position.set(x, y, z);
  p.add(o);
  return o;
}
function poolLight(p, x, z, w, d, c, opacity, y = 0.08, rot = 0, tex = glow) {
  let m = new T.MeshBasicMaterial({
    map: tex,
    color: c,
    transparent: true,
    blending: T.AdditiveBlending,
    depthWrite: false,
    opacity,
  });
  let o = part(p, m, x, y, z, w, d, 1, plane, -PI / 2);
  o.rotation.order = "YXZ";
  o.rotation.y = rot;
  return o;
}
