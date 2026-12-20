// Two protected units facing the march. Keep the supply lane clear.
const guardLine = group(),
  guardRig = new T.Group();
const patrols = [];
const badge = label("משטרה", "#1a2b41", "#fff9ea", 93);
const midnight = 0x122238,
  padding = 0x1b2533,
  armor = 0x33445a,
  boots = 0x151920;
function officer(x, z, rotation, number) {
  const g = group(guardRig, x, 0, z);
  let bone = g;
  const legs = [],
    torso = group(g),
    shield = group(torso);
  patrols.push({
    x,
    z,
    g,
    legs,
    torso,
    shield,
    rotation,
    homeX: x,
    homeZ: z,
    slot: patrols.length % 11,
    phase: number * 1.9,
    stride: 0,
    stroke: 0,
    ready: 0,
  });
  g.rotation.y = rotation;
  g.scale.setScalar(humanSize * (1.025 + sin(13 * number) * 0.04));
  const block = (...props) => part(bone, ...props);
  const pipe = (col, start, end, d) => {
    const a = new V(...start),
      b = new V(...end),
      mid = a.clone().lerp(b, 0.5);
    const m = block(col, mid.x, mid.y, mid.z, d, a.distanceTo(b), d, tube);
    m.quaternion.setFromUnitVectors(new V(0, 1, 0), b.sub(a).normalize());
  };
  shadow(g, 0, 0, 1.7, 1.2);
  for (const k of [-1, 1]) {
    const d = k * 0.155,
      dz = k * 0.089 * cos(number);
    bone = group(g, 0, 0.886, 0);
    legs.push(bone);
    const limb = group(bone, 0, -0.886, 0);
    bone = limb;
    block(boots, d, 0.086, dz - 0.051, 0.175, 0.164, 0.325, round);
    pipe(midnight, [k * 0.093, 0.88, 0], [d, 0.486, dz - 0.037], 0.207);
    pipe(boots, [d, 0.49, dz - 0.037], [d, 0.1, dz], 0.162);
    block(armor, d, 0.438, dz - 0.12, 0.164, 0.211, 0.094, round);
    block(padding, d, 0.275, dz - 0.076, 0.143, 0.199, 0.069, round);
  }
  bone = torso;
  block(midnight, 0, 0.917, 0, 0.415, 0.294, 0.347, round);
  block(boots, 0, 1, 0, 0.477, 0.086, 0.376, round);
  block(midnight, 0, 1.244, 0, 0.477, 0.506, 0.324, round);
  block(padding, 0, 1.232, 0, 0.502, 0.439, 0.397, round);
  block(armor, 0, 1.242, 0.178, 0.425, 0.361, 0.091, round);
  block(badge, 0, 1.299, 0.228, 0.39, 0.111, 1, plane);
  block(badge, 0, 1.31, -0.205, 0.375, 0.104, 1, plane, 0, PI);
  block(0x4ea9de, 0, 1.19, 0.232, 0.361, 0.024, 0.012);
  for (let k of [-1, 1]) {
    block(padding, 0.143 * k, 1.105, -0.204, 0.127, 0.168, 0.105, round);
    block(armor, 0.278 * k, 1.415, 0, 0.205, 0.21, 0.287, round);
    pipe(midnight, [0.27 * k, 1.408, 0], [0.338 * k, 1.105, -0.032], 0.166);
    block(boots, k * 0.338, 1.11, -0.047, 0.167, 0.156, 0.174, round);
    block(0x638bc1, k * 0.357, 1.384, 0, 0.031, 0.072, 0.137, round);
  }
  block(boots, 0, 1.522, 0, 0.235, 0.215, 0.213, tube);
  block(0x111d2d, 0, 1.684, -0.008, 0.359, 0.394, 0.381, ball);
  block(0x354963, 0, 1.754, -0.005, 0.385, 0.28, 0.425, ball);
  block(0x1b293c, 0, 1.718, -0.066, 0.391, 0.074, 0.412, round);
  block(0x81a4b2, 0, 1.634, -0.18, 0.318, 0.155, 0.081, round);
  block(0x243847, 0, 1.643, -0.214, 0.287, 0.09, 0.021, round);
  block(0x89a5bd, 0, 1.732, 0.185, 0.228, 0.029, 0.019);
  // Left hand holds the grip of the shield, right hand carries a lowered baton.
  bone = shield;
  pipe(midnight, [0.338, 1.11, -0.049], [0.209, 1.186, -0.366], 0.126);
  block(0x34495f, 0.16, 1.011, -0.449, 0.59, 1.055, 0.087, round, -0.058);
  block(0x728f9d, 0.16, 1.304, -0.501, 0.506, 0.291, 0.032, round);
  block(0x2a567a, 0.16, 0.975, -0.502, 0.574, 0.203, 0.029);
  block(badge, 0.16, 0.97, -0.522, 0.518, 0.143, 1, plane, 0, PI);
  for (let q of [-1, 1])
    block(0x9aabb6, 0.16 + q * 0.26, 1.04, -0.5, 0.026, 0.88, 0.025);
  bone = torso;
  pipe(midnight, [-0.336, 1.12, -0.02], [-0.407, 0.904, -0.205], 0.136);
  block(boots, -0.413, 0.904, -0.207, 0.144, 0.151, 0.166, round);
  pipe(0x10141b, [-0.354, 0.802, -0.31], [-0.74, 1.34, 0.387], 0.068);
  pipe(0x565b60, [-0.45, 0.957, -0.142], [-0.466, 0.979, -0.111], 0.097);
  block(0x20232d, -0.743, 1.344, 0.39, 0.078, 0.087, 0.086, ball);
}
for (const side of [-1, 1]) {
  for (let i = 0; i < 6; i++) {
    officer(
      side * (2.64 + i * 0.86),
      barrierZ + 0.84 + 0.09 * cos(i * 7),
      side * 0.079 + 0.055 * sin(i),
      i,
    );
    if (i < 5)
      officer(
        side * (3.07 + i * 0.86),
        barrierZ + 1.85 + 0.083 * sin(i),
        side * 0.16 + 0.11 * cos(i),
        i + 9,
      );
  }
}

// Animate the joint hierarchy on the CPU, then upload one matrix per part.
// The 22 articulated officers share geometry and materials.
const regularCount = patrols.length;
for (let i = 0; i < 12; i++) officer(500, 500, 0, i);
const special = patrols.splice(regularCount);
for (let o of special) {
  part(o.shield, 0xf5aa24, 0.16, 1.16, -0.54, 0.61, 0.091, 0.044);
  part(o.shield, 0xf5aa24, 0.16, 0.62, -0.54, 0.61, 0.091, 0.044);
  part(o.torso, 0xf5aa24, 0, 1.77, 0, 0.395, 0.059, 0.44, tube);
  part(o.torso, 0xf5aa24, 0, 1.32, 0.21, 0.46, 0.11, 0.045);
}
const guardSets = new Map();
guardRig.traverse((o) => {
  if (!o.isMesh) return;
  const key = o.geometry.id + ":" + (o.material.map ? o.material.id : "paint");
  if (!guardSets.has(key)) guardSets.set(key, { pieces: [] });
  guardSets.get(key).pieces.push(o);
});
for (const set of guardSets.values()) {
  const v = set.pieces[0],
    painted = !v.material.map;
  const m = (set.mesh = new T.InstancedMesh(
    v.geometry,
    painted ? instancePaint : v.material,
    set.pieces.length,
  ));
  if (painted)
    set.pieces.forEach((piece, i) => m.setColorAt(i, piece.material.color));
  m.instanceMatrix.setUsage(T.DynamicDrawUsage);
  m.frustumCulled = false;
  m.castShadow = m.receiveShadow = v.castShadow;
  guardLine.add(m);
}
let guardDirty = true,
  guardOrder = "auto",
  guardStatus = "",
  defendUntil = 0,
  lastContact = -10,
  lastCoverage = -10;
function syncGuardMeshes() {
  if (!guardDirty) return;
  guardRig.updateMatrixWorld(true);
  for (const { pieces, mesh } of guardSets.values()) {
    pieces.forEach((o, i) => mesh.setMatrixAt(i, o.matrixWorld));
    mesh.instanceMatrix.needsUpdate = true;
  }
  guardDirty = false;
}
function poseGuard(o) {
  const { g, torso, shield, legs, stride, phase, stroke } = o;
  const lean = sin(PI * stroke),
    step = sin(phase) * stride;
  g.position.set(o.x, 0, o.z);
  g.rotation.y = o.rotation + 0.042 * step;
  legs[0].rotation.x = 0.43 * step + 0.13 * lean;
  legs[1].rotation.x = -0.43 * step - 0.12 * lean;
  torso.position.y = -0.044 * abs(step) - 0.043 * lean;
  torso.rotation.x = -0.119 * lean - 0.039 * stride;
  shield.position.z = -0.195 * lean;
  shield.position.y = 0.058 * lean;
  guardDirty = true;
}
function resetGuards() {
  guardOrder = "auto";
  guardStatus = "בהמתנה";
  defendUntil = 0;
  lastCoverage = lastContact = -10;
  for (const o of patrols) {
    o.x = o.homeX;
    o.z = o.homeZ;
    o.stride = o.stroke = o.ready = 0;
    poseGuard(o);
  }
  syncGuardMeshes();
}
function issueOrder(order) {
  if (mode !== "play" || guardOrder === order) return;
  guardOrder = order;
  defendUntil = 0;
  guardStatus =
    order === "front" ? "מתקדמים" : order === "back" ? "נסוגים" : "בהמתנה";
  const text = {
    front: "השוטרים מתקדמים עם המגנים",
    back: "השוטרים מפסיקים לדחוף וחוזרים לעמדות",
    auto: "השוטרים יגיבו להתקרבות לקו החסימה",
  }[order];
  say(text, 1.65);
  report(text, "כוחות בשטח");
  tone(order === "back" ? 375 : 560, 0.13, 0.09);
  refreshOrders();
}
function guardClear(x, z) {
  for (const n of [-2.56, 0, 2.43]) {
    if (
      hypot(
        x - base.x - n * truckSize * sin(yaw),
        z - base.z - n * truckSize * cos(yaw),
      ) <
      1.47 * truckSize + 0.34
    )
      return false;
  }
  return true;
}
function guardStep(dt) {
  // A crowded frame can involve dozens of simultaneous contacts.
  // Limit sudden jumps so the player can respond to a warning.
  const manual = guardOrder === "front";
  if (
    guardOrder === "auto" &&
    people.some(
      (p) =>
        p.z > barrierZ - 6.8 &&
        p.state !== "Leaving" &&
        p.state !== "Retreating",
    )
  ) {
    if (elapsed >= defendUntil && elapsed - lastCoverage > 6) {
      report("הקהל מתקרב לקו. השוטרים יוצאים מעמדותיהם", "מהשטח");
      lastCoverage = elapsed;
    }
    defendUntil = elapsed + 2.6;
  }
  const activeLine = manual || (guardOrder === "auto" && elapsed < defendUntil);
  let moving = false,
    blocked = false,
    pushed = 0;
  for (const o of patrols) {
    const targetX = activeLine
      ? Math.sign(o.homeX) * (1.78 + o.slot * 0.682)
      : o.homeX;
    const targetZ = activeLine
      ? barrierZ -
        (manual ? 8.45 : 3.36) +
        0.21 * (o.slot % 2) +
        0.08 * cos(o.slot)
      : o.homeZ;
    const dx = targetX - o.x,
      dz = targetZ - o.z,
      len = hypot(dx, dz);
    let walk = false;
    if (len > 0.001) {
      const dist = min(len, dt * (activeLine ? 2.5 : 2.88));
      const x = o.x + (dist * dx) / len,
        z = o.z + (dist * dz) / len;
      if (guardClear(x, z)) {
        o.x = x;
        o.z = z;
        o.phase += dist * (activeLine ? 4.9 : -4.9);
        moving = walk = true;
      } else blocked = true;
    }
    const posing = walk || o.stride > 0 || o.stroke > 0;
    o.stride = clamp(o.stride + (walk ? 1 : -1) * dt * 8, 0, 1);
    o.stroke = max(0, o.stroke - dt * 2.1);
    if (activeLine && o.z <= barrierZ + 0.24 && o.ready <= elapsed) {
      let closest = null,
        best = 1;
      for (const p of people) {
        const gap = o.z - p.z,
          side = abs(o.x - p.x);
        if (
          gap < 0.06 ||
          gap > 0.94 ||
          side > 0.5 ||
          p.state === "Retreating" ||
          p.state === "Stunned" ||
          p.state === "Scattering" ||
          p.state === "Leaving" ||
          p.shieldUntil > elapsed
        )
          continue;
        const d = side * side + gap * gap;
        if (d < best) {
          closest = p;
          best = d;
        }
      }
      if (closest) {
        const p = closest;
        state(p, "Retreating", 1.05 + r() * 0.32);
        p.vz = -4.7;
        p.vx = clamp((p.x - o.x) * 2.3, -1, 1);
        p.shieldUntil = elapsed + 4.65;
        o.stroke = 1;
        o.ready = elapsed + 1.27;
        pushed++;
      }
    }
    if (posing || o.stroke) poseGuard(o);
  }
  if (pushed) {
    if (elapsed - lastContact > 0.6) tone(115, 0.11, 0.12);
    if (elapsed - lastCoverage > 4.2) {
      report("המגנים נכנסו לפעולה. חלק מהקהל נסוג", "מהשטח");
      lastCoverage = elapsed;
    }
    lastContact = elapsed;
  }
  guardStatus =
    activeLine && elapsed - lastContact < 0.75
      ? "דוחפים"
      : moving
        ? activeLine
          ? "מתקדמים"
          : "נסוגים"
        : blocked
          ? "הרכב חוסם"
          : activeLine
            ? "מחזיקים קו"
            : guardOrder === "auto"
              ? "בהמתנה"
              : "בעמדת מוצא";
}
