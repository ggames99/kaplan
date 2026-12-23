// Mounted unit. A rig is separate from its instanced draw list.
const riders = group(),
  cavalcade = new T.Group(),
  mounts = [];
riders.visible = false;
const leather = 0x34201d,
  navy = 0x172131,
  metal = 0xcad3d4;
function horse(coat, main, blaze) {
  const root = group(cavalcade),
    trunk = group(root),
    neck = group(trunk, 0, 1.37, -0.46),
    rider = group(trunk, 0, 1.66, 0.06),
    legs = [];
  root.scale.setScalar(humanSize * 1.13);
  const form = (p, col, x, y, z, w, h, l, rx = 0, g = ball) =>
    part(p, col, x, y, z, w, h, l, g, rx);
  function link(p, col, a, b, w, d = w, g = tube) {
    const p1 = new V(...a),
      p2 = new V(...b),
      center = p1.clone().lerp(p2, 0.5);
    const m = part(
      p,
      col,
      center.x,
      center.y,
      center.z,
      w,
      p1.distanceTo(p2),
      d,
      g,
    );
    m.quaternion.setFromUnitVectors(new V(0, 1, 0), p2.sub(p1).normalize());
  }
  shadow(root, 0, 0, 1.8, 3.4);
  form(trunk, coat, 0, 1.22, 0, 0.76, 0.83, 1.93);
  form(trunk, coat, 0, 1.24, 0.61, 0.8, 0.84, 0.91);
  form(trunk, coat, 0, 1.26, -0.57, 0.71, 0.84, 0.76);
  form(neck, coat, 0, 0.33, -0.29, 0.535, 1.22, 0.635, -0.59);
  form(neck, main, 0, 0.47, -0.145, 0.22, 1.16, 0.35, -0.61);
  form(neck, coat, 0, 0.74, -0.72, 0.43, 0.57, 0.68, 0.27);
  form(neck, coat, 0, 0.57, -0.98, 0.319, 0.393, 0.63, -0.68);
  form(neck, main, 0, 0.39, -1.16, 0.296, 0.275, 0.32, -0.59);
  if (blaze) form(neck, 0xe1d1ac, 0, 0.698, -1.062, 0.124, 0.068, 0.665, -0.74);
  form(neck, leather, 0, 0.504, -1.084, 0.348, 0.42, 0.062, -0.68, tube);
  form(neck, leather, 0, 0.78, -0.675, 0.453, 0.58, 0.077, 0.16, tube);
  const tail = group(trunk, 0, 1.49, 1);
  form(tail, main, 0, -0.388, 0.176, 0.224, 1.05, 0.233, -0.32);
  form(tail, main, 0, -0.748, 0.25, 0.177, 0.59, 0.204, 0.05);
  form(trunk, navy, 0, 1.43, 0.035, 0.817, 0.566, 0.952, 0, round);
  form(trunk, leather, 0, 1.635, 0.08, 0.726, 0.298, 0.806, 0, round);
  form(rider, navy, 0, 0.203, 0, 0.463, 0.578, 0.325, -0.16, round);
  form(rider, 0x303e54, 0, 0.28, 0.044, 0.486, 0.431, 0.346, -0.16, round);
  form(rider, 0x89ccff, 0, 0.19, 0.238, 0.46, 0.053, 0.025, -0.16, round);
  part(rider, badge, 0, 0.32, 0.218, 0.435, 0.139, 1, plane, -0.16);
  form(rider, 0xab7860, 0, 0.63, -0.079, 0.288, 0.338, 0.298);
  form(rider, 0x142336, 0, 0.733, -0.063, 0.382, 0.335, 0.415);
  form(rider, 0x486885, 0, 0.683, -0.236, 0.361, 0.178, 0.095, -0.16, round);
  form(rider, 0xcee1e6, 0, 0.707, 0.121, 0.221, 0.04, 0.03);
  for (const k of [-1, 1]) {
    form(neck, coat, k * 0.136, 1.025, -0.68, 0.116, 0.266, 0.126, -0.18, cone);
    form(neck, 0x191319, k * 0.2, 0.784, -0.866, 0.05, 0.075, 0.087);
    form(neck, metal, k * 0.17, 0.499, -1.053, 0.049, 0.072, 0.06);
    link(
      neck,
      leather,
      [k * 0.18, 0.5, -1.053],
      [k * 0.227, 0.736, -0.784],
      0.04,
    );
    link(
      trunk,
      leather,
      [k * 0.18, 1.87, -1.51],
      [k * 0.24, 1.83, -0.493],
      0.025,
    );
    form(trunk, 0x69bddf, k * 0.412, 1.474, 0.018, 0.02, 0.092, 0.93, 0, round);
    link(
      rider,
      navy,
      [k * 0.134, 0.054, 0.067],
      [k * 0.423, -0.232, -0.182],
      0.224,
    );
    link(
      rider,
      0x111722,
      [k * 0.423, -0.232, -0.182],
      [k * 0.408, -0.612, 0.015],
      0.166,
    );
    form(
      rider,
      0x15191c,
      k * 0.408,
      -0.636,
      -0.057,
      0.167,
      0.135,
      0.331,
      0,
      round,
    );
    form(rider, metal, k * 0.41, -0.695, -0.109, 0.202, 0.034, 0.072);
    link(
      rider,
      navy,
      [k * 0.22, 0.416, -0.038],
      [k * 0.296, 0.153, -0.096],
      0.164,
    );
    link(
      rider,
      navy,
      [k * 0.296, 0.153, -0.096],
      [k * 0.221, 0.192, -0.452],
      0.128,
    );
    form(rider, 0x222226, k * 0.221, 0.192, -0.462, 0.139, 0.14, 0.15);
    for (const j of [-1, 1]) {
      const fore = j === -1;
      const leg = group(root, k * 0.219, 1.179, j * 0.593),
        shank = group(leg, 0, -0.573, 0.057 * j);
      form(
        leg,
        coat,
        0,
        -0.219,
        0,
        fore ? 0.273 : 0.349,
        0.716,
        fore ? 0.322 : 0.42,
      );
      link(leg, coat, [0, -0.249, 0], [0, -0.587, 0.057 * j], 0.188);
      form(leg, coat, 0, -0.566, 0.057 * j, 0.188, 0.195, 0.178);
      link(shank, main, [0, 0, 0], [0, -0.48, 0], 0.129);
      form(
        shank,
        blaze ? 0xe7ddc4 : main,
        0,
        -0.414,
        0,
        0.134,
        0.138,
        0.131,
        0,
        tube,
      );
      form(shank, 0x242226, 0, -0.523, -0.029, 0.175, 0.151, 0.218, 0, round);
      legs.push({ leg, shank, phase: j * k === 1 ? 0 : PI, fore });
    }
  }
  root.userData = { trunk, neck, legs, tail, rider };
  mounts.push(root);
}
horse(0x804326, 0x2b1b1a, true);
horse(0x3a2925, 0x151319, false);
horse(0xa55b36, 0x301d1a, false);
horse(0xc4bdb1, 0x554b45, true);
horse(0x613526, 0x231819, true);
horse(0x8b7968, 0x362620, false);
const rideSets = new Map();
cavalcade.traverse((o) => {
  if (!o.isMesh) return;
  const key = o.geometry.id + ":" + (o.material.map ? o.material.id : "paint");
  if (!rideSets.has(key)) rideSets.set(key, { pieces: [] });
  rideSets.get(key).pieces.push(o);
});
for (const set of rideSets.values()) {
  const v = set.pieces[0],
    tinted = !v.material.map;
  const m = (set.mesh = new T.InstancedMesh(
    v.geometry,
    tinted ? instancePaint : v.material,
    set.pieces.length,
  ));
  if (tinted)
    set.pieces.forEach((piece, i) => m.setColorAt(i, piece.material.color));
  m.instanceMatrix.setUsage(T.DynamicDrawUsage);
  m.frustumCulled = false;
  m.castShadow = m.receiveShadow = v.castShadow;
  riders.add(m);
}
function syncHorses() {
  if (!riders.visible) return;
  cavalcade.updateMatrixWorld(true);
  for (const { pieces, mesh } of rideSets.values()) {
    pieces.forEach((o, i) => mesh.setMatrixAt(i, o.matrixWorld));
    mesh.instanceMatrix.needsUpdate = true;
  }
}
let rideTime = 0,
  rideRest = 0,
  nextHoof = 0;
const rideLength = 14,
  rideTravel = 3.5;
function holdingLine() {
  return (
    riders.visible &&
    rideTime >= rideTravel &&
    rideTime < rideLength - rideTravel
  );
}
function callRiders() {
  if (mode !== "play" || rideRest > 0 || riders.visible) return;
  rideTime = nextHoof = 0;
  riders.visible = true;
  for (let i = 0; i < mounts.length; i++) positionHorse(i, 0);
  syncHorses();
  supportUI();
  report("שישה פרשים מתפרסים לרוחב הכביש", "מהשטח");
  say("פרשים בדרך לצומת");
  tone(332, 0.18, 0.15);
}
// The six riders enter in pairs, hold a staggered line, then clear the road.
function horsePath(i, t) {
  const side = i < 3 ? -1 : 1,
    rank = i % 3;
  const u = clamp(min(t, rideLength - t) / rideTravel, 0, 1);
  const spread = sin((u * PI) / 2);
  const target = 1.46 + 2.92 * rank;
  const x = side * ((22 + rank * 1.1) * (1 - spread) + target * spread);
  const z = (6.1 + 1.18 * rank) * (1 - spread) + (10.8 + 0.22 * rank) * spread;
  return { x, z };
}
function positionHorse(i, t) {
  const horse = mounts[i],
    here = horsePath(i, t),
    ahead = horsePath(i, t + 0.02);
  const { trunk, neck, legs, tail, rider } = horse.userData;
  const dx = ahead.x - here.x,
    dz = ahead.z - here.z,
    pace = clamp((hypot(dx, dz) * 50) / 3, 0.22, 1);
  const phase = t * 12.4 + i * 1.62;
  // Keep the horses clear of the vehicle if the player drives into the plaza.
  const separation = hypot(here.x - base.x, here.z - base.z);
  const avoid = clamp(1 - separation / 5, 0, 1);
  horse.position.set(here.x, 0, here.z - avoid * 3.9);
  const target = holdingLine() ? 0 : atan2(-dx, -dz);
  if (!t) horse.rotation.y = target;
  else horse.rotation.y += clamp(diff(target, horse.rotation.y), -0.1, 0.1);
  trunk.position.y = 0.05 * pace * sin(phase * 2);
  rider.position.y = 1.66 + 0.046 * pace * sin(phase * 2 - 0.8);
  tail.rotation.z = 0.23 * sin(t * 4 + i);
  neck.rotation.x = 0.054 * sin(phase * 2 - 0.6);
  for (const { leg, shank, phase: p, fore } of legs) {
    const angle = phase + p;
    leg.rotation.x = 0.51 * pace * sin(angle);
    shank.rotation.x = (fore ? -0.77 : 0.7) * pace * max(0, cos(angle));
    leg.position.y = 1.179 - 0.122 * pace * pace * sin(angle) ** 2;
  }
}
function mountedPace(p) {
  if (!riders.visible) return 1;
  let nearest = 49;
  for (const h of mounts)
    nearest = min(
      nearest,
      (h.position.x - p.x) ** 2 + (h.position.z - p.z) ** 2,
    );
  return 0.15 + 0.85 * clamp((Math.sqrt(nearest) - 3.4) / 3.6, 0, 1);
}
// Only hold marchers approaching from the front. Do not move people who have
// already passed the formation, or interfere with a retreat.
function riderLimit(x, previousZ) {
  if (previousZ < 5 || previousZ > 12) return Infinity;
  let limit = Infinity;
  for (const h of mounts) {
    const dx = abs(x - h.position.x);
    if (dx > 1.62 || previousZ > h.position.z) continue;
    const stop = h.position.z - 1.27 + 0.19 * dx;
    limit = min(limit, max(stop, previousZ));
  }
  return limit;
}
function rideStep(dt) {
  rideRest = max(0, rideRest - dt);
  if (!riders.visible) return;
  const entering = rideTime < rideTravel;
  rideTime += dt;
  if (entering && holdingLine()) report("הפרשים התייצבו לרוחב הכביש", "מהשטח");
  if (rideTime >= rideLength) {
    riders.visible = false;
    rideRest = 16 / reinforcement;
    report("יחידת הפרשים יצאה מהצומת", "מהשטח");
    return;
  }
  for (let i = 0; i < mounts.length; i++) positionHorse(i, rideTime);
  if (!holdingLine() && rideTime >= nextHoof) {
    tone(105 + r() * 45, 0.083, 0.085);
    nextHoof = rideTime + (r() < 0.5 ? 0.085 : 0.155);
  }
}
// Local arcade burst. Never flash the full screen.
let selectedGrenade = null,
  flashUses = 0,
  flashCooldown = 0,
  burstTime = -1;
const flashBase = 9,
  smokeBase = 12,
  reloadStep = 3;
const reloadSeconds = (kind, uses) =>
  (kind === "smoke" ? smokeBase : flashBase) + reloadStep * uses;
const blastRadius = 4.25,
  marker = group(),
  burst = group();
const ringGeometry = new T.RingGeometry(0.952, 1, 64);
const ringPaint = (c, opacity) =>
  new T.MeshBasicMaterial({
    color: c,
    transparent: true,
    opacity,
    depthWrite: false,
    side: T.DoubleSide,
  });
const markerRing = part(
  marker,
  ringPaint(0xffc166, 0.95),
  0,
  0.07,
  0,
  blastRadius,
  blastRadius,
  1,
  ringGeometry,
  -PI / 2,
);
const markerFill = part(
  marker,
  ringPaint(0xffbc4f, 0.16),
  0,
  0.055,
  0,
  blastRadius,
  blastRadius,
  1,
  new T.CircleGeometry(1, 64),
  -PI / 2,
);
const shock = part(
  burst,
  ringPaint(0xffe4ab, 0.98),
  0,
  0.077,
  0,
  1,
  1,
  1,
  ringGeometry,
  -PI / 2,
);
const bloom = new T.Sprite(
  new T.SpriteMaterial({
    map: glow,
    transparent: true,
    depthWrite: false,
    color: 0xffefb3,
    blending: T.AdditiveBlending,
  }),
);
burst.add(bloom);
bloom.position.y = 0.84;
// Mesh lighting for the people and vehicles, plus a matching pool on the flat road.
const flashLight = new T.PointLight(0xffefd0, 0, 11, 1.6);
scene.add(flashLight);
const spillGlow = part(
  burst,
  new T.MeshBasicMaterial({
    map: glow,
    transparent: true,
    opacity: 0,
    blending: T.AdditiveBlending,
    depthWrite: false,
    color: 0xffdfaa,
  }),
  0,
  0.068,
  0,
  18,
  18,
  1,
  plane,
  -PI / 2,
);
function illuminate(time) {
  const power =
    Math.exp(-max(0, time - 0.075) * 8) * clamp((0.72 - time) / 0.19, 0, 1);
  flashLight.intensity = 116 * power;
  spillGlow.material.opacity = 0.92 * power;
}
let blastSample;
// An original noise transient, descending bass and short stereo street reflections.
function createBlastSample(ctx) {
  const rate = ctx.sampleRate,
    b = ctx.createBuffer(2, Math.ceil(rate * 1.52), rate);
  for (let ch = 0; ch < 2; ch++) {
    const data = b.getChannelData(ch);
    let bass = 0,
      mid = 0,
      phase = 0;
    const echoA = Math.floor(rate * (ch ? 0.088 : 0.074)),
      echoB = Math.floor(rate * (ch ? 0.167 : 0.192));
    for (let i = 0; i < data.length; i++) {
      const t = i / rate,
        noise = 2 * r() - 1;
      bass += (noise - bass) * (1 - Math.exp(-1050 / rate));
      mid += (noise - mid) * (1 - Math.exp(-11200 / rate));
      phase += (2 * PI * (47 + 116 * Math.exp(-25 * t))) / rate;
      const crack =
        noise * 0.95 * Math.exp(-62 * t) + mid * 1.8 * Math.exp(-14 * t);
      const body =
        sin(phase) * 0.87 * Math.exp(-7.8 * t) + bass * 4 * Math.exp(-3.9 * t);
      const echo =
        (i >= echoA ? data[i - echoA] * 0.29 : 0) +
        (i >= echoB ? data[i - echoB] * 0.17 : 0);
      data[i] =
        Math.tanh((crack + body) * min(1, t * 1400) + echo) *
        min(1, (b.length - i) / (0.05 * rate));
    }
  }
  return b;
}
function playBlast() {
  if (muted || !ac) return;
  if (ac.state === "suspended") ac.resume();
  blastSample ??= createBlastSample(ac);
  const source = ac.createBufferSource();
  source.buffer = blastSample;
  source.connect(master);
  source.start();
}
const sparks = [];
for (let i = 0; i < 18; i++) {
  const dust = new T.Sprite(
    new T.SpriteMaterial({
      map: glow,
      transparent: true,
      depthWrite: false,
      color: 0xffefcd,
    }),
  );
  sparks.push(dust);
  burst.add(dust);
}
markerRing.castShadow = markerFill.castShadow = false;
marker.visible = burst.visible = false;
function resetSupport() {
  rideRest =
    rideTime =
    flashCooldown =
    smokeCooldown =
    smokeTime =
    smokeStrength =
      0;
  selectedGrenade = null;
  smokeZone.visible = marker.visible = burst.visible = riders.visible = false;
  flashUses = smokeUses = 0;
  burstTime = -1;
  flashLight.intensity = 0;
}
function cancelGrenade() {
  selectedGrenade = null;
  marker.visible = false;
  say("הפעולה בוטלה", 1.3);
  supportUI();
}
function toggleGrenade(kind) {
  if (mode !== "play") return;
  if (selectedGrenade === kind) return cancelGrenade();
  const smoke = kind === "smoke";
  if ((smoke ? smokeCooldown : flashCooldown) > 0) return;
  for (const [id, control] of held) {
    if (control === "waterStick" || control === "view") releaseControl(id);
  }
  fire = jet = 0;
  selectedGrenade = kind;
  marker.visible = true;
  marker.scale.setScalar(smoke ? smokeRadius / blastRadius : 1);
  pointGrenade();
  say(
    (smoke ? "רימון עשן" : "רימון הלם") +
      (touchLayout.matches ? " · נגיעה בכביש לבחירת יעד" : " · בחרו יעד בכביש · לחיצה ימנית לביטול"),
    2,
  );
  supportUI();
}
function pointGrenade() {
  ray.setFromCamera(mouse, cam);
  ray.ray.intersectPlane(floor, aim);
  const valid =
    abs(aim.x) <= roadEdge(aim.z) && aim.z >= -37 && aim.z <= barrierZ;
  marker.position.set(aim.x, 0, aim.z);
  const color = !valid
    ? 0xff4b42
    : selectedGrenade === "smoke"
      ? 0x86e3ff
      : 0xffc166;
  markerRing.material.color.setHex(color);
  markerFill.material.color.setHex(color);
  return valid;
}
function deployGrenade() {
  if (mode !== "play" || !selectedGrenade) return;
  if (!pointGrenade()) {
    say("בחרו נקודה על הכביש לפני הקו");
    return;
  }
  const type = selectedGrenade;
  selectedGrenade = null;
  marker.visible = false;
  if (type === "smoke") releaseSmoke();
  else releaseFlash();
  supportUI();
}
function releaseFlash() {
  burst.position.copy(marker.position);
  burstTime = 0;
  burst.visible = true;

  flashCooldown = reloadSeconds("flash", flashUses++);
  let count = 0;
  for (const p of people) {
    if (p.state === "Leaving" || hypot(p.x - aim.x, p.z - aim.z) > blastRadius)
      continue;
    const away = atan2(p.x - aim.x, p.z - aim.z) + (r() - 0.5) * 0.32;
    const escape = 2.75 + r() * 1.65;
    p.scatterX = sin(away) * escape;
    p.scatterZ = cos(away) * escape;
    p.dispersing = r() < 0.45;
    state(p, "Stunned", 0.15 + r() * 0.33);
    p.vx = p.vz = 0;
    count++;
  }
  flashLight.position.copy(burst.position);
  flashLight.position.y = 2.65;
  illuminate(0);
  playBlast();
  report(
    count
      ? "רימון הלם בצומת. " + count + " מפגינים מתפזרים מהאזור"
      : "הד פיצוץ נשמע בצומת. הצעדה נמשכת",
    "מהשטח",
  );
  say("רימון הלם · מתפזרים " + count + " מפגינים");
}
function supportStep(dt) {
  rideStep(dt);
  flashCooldown = max(0, flashCooldown - dt);
  updateSmoke(dt);
  if (selectedGrenade) pointGrenade();
  if (!burst.visible) return;
  burstTime += dt;
  illuminate(burstTime);
  const t = min(1, burstTime / 1.15);
  const radius = blastRadius * min(1, Math.sqrt(t * 2.8));
  shock.scale.set(radius, radius, 1);
  shock.material.opacity = max(0, 1 - t * 2);
  bloom.scale.setScalar(7.9 + 9 * t);
  bloom.material.opacity = max(0, 1 - t * 4.6);
  sparks.forEach((dust, i) => {
    const a = i * 2.399,
      d = (1 - Math.exp(-t * 5)) * (1.3 + (i % 5) * 0.54);
    dust.position.set(
      cos(a) * d,
      0.35 + t * (1.5 + (i % 4) * 0.61),
      sin(a) * d,
    );
    dust.material.opacity = 0.67 * (1 - t) ** 2;
    dust.scale.setScalar(1.52 + t * 3.63);
  });
  if (t === 1) burst.visible = false;
}
const mountedButton = $("mounted"),
  flashButton = $("flash"),
  smokeButton = $("smoke");
for (const b of [mountedButton, flashButton, smokeButton]) {
  b.onmousedown = (e) => e.preventDefault();
  b.onclick = () => {
    if (b === mountedButton) callRiders();
    else toggleGrenade(b.id);
    b.blur();
  };
}
function supportUI() {
  const seconds = (t) => Math.ceil(t) + " ש׳";
  mountedButton.disabled = riders.visible || rideRest > 0;
  mountedButton.setAttribute("aria-pressed", String(riders.visible));
  mountedButton.querySelector("output").textContent = riders.visible
    ? holdingLine()
      ? "חסימה"
      : seconds(rideLength - rideTime)
    : rideRest
      ? seconds(rideRest)
      : "מוכנים";
  function grenadeStatus(b, uses, cooldown) {
    const selected = selectedGrenade === b.id,
      next = reloadSeconds(b.id, uses);
    b.disabled = cooldown > 0;
    b.setAttribute("aria-pressed", String(selected));
    b.style.setProperty(
      "--charged",
      (cooldown ? 100 * (1 - cooldown / (next - reloadStep)) : 100) + "%",
    );
    const out = b.querySelector("output");
    out.textContent = selected ? "ביטול" : cooldown ? seconds(cooldown) : "∞";
    b.title =
      (cooldown
        ? "זמין בעוד " + seconds(cooldown) + " · "
        : "ללא הגבלת מלאי · ") +
      "טעינה אחרי השימוש הבא " +
      seconds(next);
    out.setAttribute(
      "aria-label",
      selected
        ? "ביטול"
        : cooldown
          ? "בטעינה " + seconds(cooldown)
          : "מוכן ללא הגבלת מלאי",
    );
  }
  grenadeStatus(flashButton, flashUses, flashCooldown);
  grenadeStatus(smokeButton, smokeUses, smokeCooldown);
  smokeButton.classList.toggle("emitting", smokeZone.visible);
  $("cursor").classList.toggle("flash", selectedGrenade === "flash");
  $("cursor").classList.toggle("smoke", selectedGrenade === "smoke");
}
