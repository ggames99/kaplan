const nightImage = new Image();
nightImage.src = "MAPNIGHTDATA";
const nightTexture = new T.Texture(nightImage);
nightTexture.colorSpace = T.SRGBColorSpace;
nightTexture.minFilter = T.LinearFilter;
nightTexture.generateMipmaps = false;
const flatMapReady = nightImage.decode().then(() => {
  nightTexture.needsUpdate = true;
});
// Night: the bridge is centred near (752,506) in the 1585 x 992 plate.
// Road slope -0.695 and transverse slope +0.55 determine elevation and yaw.
const nightPitch = Math.sqrt(0.695 * 0.55);
const nightAngle = Math.atan(Math.sqrt(0.55 / 0.695));
const sine = nightPitch,
  cosine = Math.sqrt(1 - sine * sine),
  axisX = Math.cos(nightAngle),
  axisZ = Math.sin(nightAngle),
  originU = (752 / 1585 - 0.5) * 96,
  originV = (506 / 992 - 0.5) * 60;
const roadEdge = (z) => clamp(9.14 + 0.019 * z, 8.42, 9.82);
const marchEdge = (z) => roadEdge(z) - 0.55;
const lineHalf = 9.55,
  wingX = 8.42,
  wingHalf = 1.08;
const nightPlate = new T.PlaneGeometry(96, 60);
const background = new T.Mesh(
  nightPlate,
  new T.MeshBasicMaterial({
    map: nightTexture,
    fog: false,
    depthWrite: false,
  }),
);
background.renderOrder = -20;
background.frustumCulled = false;
scene.add(background);
obstacles.push(...[-1, 1].map((s) => [s * wingX, barrierZ, wingHalf, 0.27]));
// Invisible receiver for the moving crowd and truck.
const shadowPaint = new T.ShadowMaterial({
  color: 0x100f1a,
  opacity: 0.39,
  depthWrite: false,
});
const catcher = part(
  scene,
  shadowPaint,
  0,
  0.012,
  0,
  80,
  90,
  1,
  plane,
  -PI / 2,
);
catcher.receiveShadow = true;
catcher.renderOrder = -2;
function alignMap(u, v) {
  background.quaternion.copy(cam.quaternion);
  background.position.set(-u, v, -175).applyMatrix4(cam.matrixWorld);
  catcher.visible = renderer.shadowMap.enabled;
}
const headlight = texture(128, 256, (c, w, h) => {
  let g = c.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, "#fff3c900");
  g.addColorStop(0.55, "#fff1ba39");
  g.addColorStop(1, "#ffffffde");
  c.fillStyle = g;
  c.beginPath();
  c.moveTo(0, 0);
  c.lineTo(w, 0);
  c.lineTo(72, 256);
  c.lineTo(56, 256);
  c.fill();
});
const line = new T.MeshBasicMaterial({
  color: 0x219aff,
  transparent: true,
  opacity: 0.32,
  depthWrite: false,
});
// A continuous cordon across the six lanes with a drive-through gap for supply.
const policeStripe = group(scene, 0, 0, barrierZ);
part(policeStripe, line, 0, 0.045, 0, 2 * lineHalf, 0.019, 1.02);
for (const edge of [-0.51, 0.51])
  part(policeStripe, lit(0x5ed9ff), 0, 0.055, edge, 2 * lineHalf, 0.02, 0.068);
for (const side of [-1, 1])
  for (let i = 3; i <= 9; i++)
    part(
      policeStripe,
      lit(0x5bb7fe),
      i * side,
      0.06,
      0,
      0.12,
      0.018,
      1.19,
      box,
      0,
      -0.59,
    );
part(
  policeStripe,
  label("קו החסימה", "#1256a3"),
  0,
  0.067,
  0,
  4.55,
  1,
  1,
  plane,
  -PI / 2,
);
poolLight(scene, 0, barrierZ, 22, 2.6, 0x0d60ff, 0.35);
// Short portable police barricades at the two curb ends only.
const nightWings = group(),
  wingLabel = label("משטרה", "#113b90", "#f5faff", 100);
for (const s of [-1, 1]) {
  const wing = group(nightWings, s * wingX, 0, barrierZ);
  shadow(wing, 0, 0, 2.75, 1);
  part(wing, 0x14408b, 0, 0.62, 0, wingHalf * 2, 0.54, 0.11);
  part(wing, wingLabel, 0, 0.62, 0.058, 1.25, 0.33, 1, plane);
  for (const side of [-1, 1]) {
    const x = side * 0.88;
    part(wing, steel, x, 0.46, 0, 0.067, 0.92, 0.067);
    part(wing, steel, x, 0.056, 0, 0.19, 0.098, 0.59);
    part(
      wing,
      lit(0xe5f5ff),
      x,
      0.63,
      0.063,
      0.13,
      0.43,
      0.02,
      box,
      0,
      0,
      -0.32,
    );
    part(wing, lit(0xff9a2e), x, 0.965, 0, 0.13, 0.11, 0.12, round);
  }
}
part(
  scene,
  label("+   אספקה   +", "#11695d"),
  0,
  0.05,
  depotZ,
  7,
  2.1,
  1,
  plane,
  -PI / 2,
);
for (let i of [-1, 1])
  part(scene, lit(0x55ffcc), i * 4.65, 0.05, depotZ, 0.12, 0.04, 6.75);
const intersectionLight = new T.PointLight(0xffad55, 72, 18, 1.88);
intersectionLight.position.set(-4.4, 6, -2);
scene.add(intersectionLight);
const plazaLight = new T.PointLight(0x447aff, 98, 20, 1.89);
plazaLight.position.set(7.9, 5.4, -8);
scene.add(plazaLight);
// Align the alternate night illustration to the same walkable bridge.
const beginImage = new Image();
beginImage.src = "MAPBEGINDATA";
const beginTexture = new T.Texture(beginImage);
beginTexture.colorSpace = T.SRGBColorSpace;
beginTexture.minFilter = T.LinearFilter;
beginImage.onload = () => (beginTexture.needsUpdate = true);
const beginPlate = nightPlate.clone(),
  mapUV = beginPlate.attributes.uv;
for (let j = 0; j < mapUV.count; j++) {
  let u = (mapUV.getX(j) - 0.5) * 96 - originU,
    v = (0.5 - mapUV.getY(j)) * 60 - originV;
  mapUV.setXY(
    j,
    273 / 530 + (u * 0.84) / 96,
    1 - 150 / 331 - (0.75 * v + 0.05 * u) / 60,
  );
}
function streetTexture(src) {
  const img = new Image(), tex = new T.Texture(img);
  tex.colorSpace = T.SRGBColorSpace;
  tex.minFilter = T.LinearFilter;
  tex.generateMipmaps = false;
  img.onload = () => (tex.needsUpdate = true);
  img.src = src;
  return tex;
}
const streetBySide = {
  left: streetTexture("MAPLEFTDATA"),
  right: streetTexture("MAPRIGHTDATA"),
};
function selectStreet(which, selected = false) {
  background.geometry = which ? beginPlate : nightPlate;
  background.material.map = which ? beginTexture : (selected && streetBySide[crowdChoice]) || nightTexture;
}
