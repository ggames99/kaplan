// The smoke field uses the same simulation time as the march, including pause.
const smokeRadius = 5.2,
  smokeDuration = 8;
let smokeUses = 0,
  smokeCooldown = 0,
  smokeTime = 0,
  smokeStrength = 0;
const smokeZone = group();
smokeZone.visible = false;
const smokeEdge = part(
  smokeZone,
  ringPaint(0xa1ecff, 0.7),
  0,
  0.067,
  0,
  smokeRadius,
  smokeRadius,
  1,
  new T.RingGeometry(0.984, 1, 84),
  -PI / 2,
);
smokeEdge.castShadow = false;
const smokeClock = part(
  smokeZone,
  ringPaint(0xb6f1ff, 0.88),
  0,
  0.084,
  0,
  smokeRadius,
  smokeRadius,
  1,
  new T.RingGeometry(0.955, 0.981, 96, 1, PI / 2),
  -PI / 2,
);
smokeClock.castShadow = false;
const canister = group(smokeZone, 0, 0.15, 0);
part(canister, 0x263543, 0, 0, 0, 0.25, 0.53, 0.25, tube, 0, 0, PI / 2);
part(canister, lit(0x83e8ff), 0, 0, 0, 0.26, 0.27, 0.26, tube, 0, 0, PI / 2);
// A small procedural opacity texture, rendered on camera-facing quads in one draw call.
const smokeAtlas = texture(128, 128, (ctx, w, h) => {
  const data = ctx.createImageData(w, h),
    noise = Float32Array.from({ length: 64 * 64 }, () => r());
  const sample = (x, y) => {
    const i = Math.floor(x),
      j = Math.floor(y);
    const a = x - i,
      b = y - j;
    const n = (u, v) => noise[(u & 63) + ((v & 63) << 6)];
    return (
      (n(i, j) * (1 - a) + n(i + 1, j) * a) * (1 - b) +
      (n(i, j + 1) * (1 - a) + n(i + 1, j + 1) * a) * b
    );
  };
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const u = i / w,
        v = j / h,
        dist = hypot(u - 0.5, v - 0.5) * 2;
      let f = 0;
      for (let k = 0; k < 5; k++)
        f += sample(u * 3 * (1 << k), v * 3 * (1 << k)) * 0.48 ** k;
      const ix = (j * w + i) * 4;
      const shade = clamp(142 + f * 68 - 38 * v, 90, 232);
      data.data.set(
        [
          shade,
          shade + 9,
          shade + 21,
          255 *
            clamp((1 - dist * dist) * 1.36 + f * 0.74 - 0.98, 0, 1) *
            clamp(4 * (1 - dist), 0, 1),
        ],
        ix,
      );
    }
  ctx.putImageData(data, 0, 0);
});
const smokeCloud = new T.InstancedMesh(
  plane,
  new T.MeshBasicMaterial({
    map: smokeAtlas,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    fog: false,
  }),
  56,
);
smokeCloud.frustumCulled = false;
smokeCloud.renderOrder = 7;
smokeCloud.instanceMatrix.setUsage(T.DynamicDrawUsage);
smokeZone.add(smokeCloud);
const puffMatrix = new T.Object3D();
function smokePace(p) {
  if (!smokeZone.visible) return 1;
  const dx = p.x - smokeZone.position.x,
    dz = p.z - smokeZone.position.z;
  const falloff = clamp((1 - (dx * dx + dz * dz) / smokeRadius ** 2) * 5, 0, 1);
  return 1 - 0.95 * falloff * smokeStrength;
}
function releaseSmoke() {
  smokeCooldown = reloadSeconds("smoke", smokeUses++);
  smokeZone.position.copy(marker.position);
  smokeTime = 0;
  smokeZone.visible = true;
  updateSmoke(0);
  tone(156, 0.21, 0.23);
  say("רימון עשן · האטה של עד 95% ל־8 שניות");
  report("עשן על הכביש. קצב הצעדה בתוך הענן ירד", "מהשטח");
}
function updateSmoke(dt) {
  smokeCooldown = max(0, smokeCooldown - dt);
  if (!smokeZone.visible) return;
  smokeTime += dt;
  const t = smokeTime;
  if (t >= smokeDuration) {
    smokeStrength = 0;
    smokeZone.visible = false;
    return;
  }
  const spread = 1 - Math.exp(-3.4 * t);
  smokeStrength = min(1, 0.25 + t * 1.8, (smokeDuration - t) * 1.25);
  smokeEdge.material.opacity = 0.26 * smokeStrength;
  smokeClock.geometry.setDrawRange(
    0,
    6 * Math.ceil(96 * (1 - t / smokeDuration)),
  );
  smokeCloud.material.opacity = 0.29 * smokeStrength;
  for (let i = 0; i < smokeCloud.count; i++) {
    const age = (t * (0.22 + 0.011 * (i % 8)) + i * 0.618) % 1;
    const a = i * 2.39996 + t * 0.073 + 0.13 * sin(i + t * 0.73);
    const d =
      (0.25 + 0.73 * Math.sqrt((i + 0.5) / smokeCloud.count)) *
      smokeRadius *
      spread;
    const w =
      (2.3 + 1.8 * age + 0.5 * sin(i * 7)) *
      (0.24 + 0.76 * spread) *
      (0.34 + 0.66 * sin(age * PI));
    puffMatrix.position.set(
      cos(a) * d + 0.39 * age,
      0.16 + spread * (0.25 + 1.66 * age),
      sin(a) * d + 0.28 * sin(t + i),
    );
    puffMatrix.quaternion.copy(cam.quaternion);
    puffMatrix.rotateZ(i + 0.17 * t * (i % 2 ? 1 : -1));
    puffMatrix.scale.set(w * 1.15, w, 1);
    puffMatrix.updateMatrix();
    smokeCloud.setMatrixAt(i, puffMatrix.matrix);
  }
  smokeCloud.instanceMatrix.needsUpdate = true;
}
