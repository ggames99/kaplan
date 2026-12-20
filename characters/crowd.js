const waveSizes = Object.freeze([300, 450, 600, 800, 1000, 1200, 1400, 1600, 1800, 2000]);
let challengeSize = waveSizes.at(-1);
const maxCrowd = Math.max(...waveSizes);
const crowdNumber = (n) => n.toLocaleString("he-IL");
const challengeLabel = () => "אתגר " + crowdNumber(challengeSize);
const challengeSpan = () => challengeSize > 1000 ? 52 : 48;
// Dynamic crowd batches
let people = [],
  fallen = [],
  clock = 0;
const batches = [],
  dummy = new T.Object3D(),
  tint = new T.Color();
function pool(g, m = new T.MeshLambertMaterial(), cap = maxCrowd) {
  let o = new T.InstancedMesh(g, m, cap);
  o.frustumCulled = false;
  o.castShadow = g !== plane;
  o.count = 0;
  scene.add(o);
  batches.push(o);
  return o;
}
let signs = [
  "די כבר!",
  "רוצים שינוי!",
  "לא זזים מפה!",
  "איפה התקציב?",
  "יש לי שלט!",
  "באתי בגלל החברים!",
  "גם אני לא יודע למה!",
  "מחר יש עבודה!",
  "פקק עם מסר",
  "מי הזמין גשם?",
  "רק חיפשתי חניה",
  "קפה לפני הכול",
].map((s, i) =>
  pool(
    plane,
    label(
      s,
      ["#dad2bc", "#b99463", "#adbdad", "#b88271"][i % 4],
      "#172233",
      83,
    ),
  ),
);
const inquirySigns = [
  pool(plane, label("מחדל 7.10", "#fff3d5", "#911e2f", 100)),
  pool(plane, label("וועדת חקירה", "#f2f1de", "#142033", 94)),
];
// Placard text quoted within the fictional right-wing crowd scenario.
const rightSigns = ["מוות למחבלים", "שישרף לכם הכפר"].map((text, i) => {
  const placard = pool(
    plane,
    label(text, i ? "#e2d7b9" : "#f4eedc", "#191d23", 90),
  );
  placard.name = text;
  return placard;
});
// Round per wave and cap even a one-flag wave at half its former count.
function bearsFlag(index, total) {
  const previous = Math.round(total * 0.3);
  const quota = Math.min(Math.floor(previous / 2), Math.round(previous * 0.4));
  if (!quota) return false;
  return (
    Math.round(((index + 1) * quota) / total) !==
    Math.round((index * quota) / total)
  );
}
let actor = null;
function put(o, c, x, y, z, w, h, d, a = 0, b = 0, f = 0) {
  if (actor) {
    x = actor.x + (x - actor.x) * humanSize;
    z = actor.z + (z - actor.z) * humanSize;
    if (o !== spots) y *= humanSize;
    w *= humanSize;
    h *= humanSize;
    d *= humanSize;
  }
  dummy.position.set(x, y, z);
  dummy.scale.set(w, h, d);
  dummy.rotation.set(a, b, f, "YXZ");
  dummy.updateMatrix();
  let i = o.count++;
  o.setMatrixAt(i, dummy.matrix);
  if (c != null) o.setColorAt(i, tint.set(c));
}
const fabric = texture(256, 160, (c, w, h) => {
  c.fillStyle = "#e7f0fc";
  c.fillRect(0, 0, w, h);
  c.fillStyle = c.strokeStyle = "#0a47c3";
  c.fillRect(0, 16, 256, 18);
  c.fillRect(0, 126, 256, 18);
  c.lineWidth = 6;
  for (let s of [-1, 1]) {
    c.beginPath();
    c.moveTo(128, 80 - 37 * s);
    c.lineTo(160, 80 + 18 * s);
    c.lineTo(96, 80 + 18 * s);
    c.closePath();
    c.stroke();
  }
});
const banners = Array.from({ length: 5 }, () =>
  pool(
    new T.PlaneGeometry(1, 1, 10, 2),
    new T.MeshBasicMaterial({
      map: fabric,
      color: 0xc3cbda,
      side: T.DoubleSide,
    }),
    150,
  ),
);
let crowdChoice = "left";
const specialFlags = (gold) => {
  const map = texture(384, 240, (c, w, h) => {
    c.fillStyle = gold ? "#ffe039" : "#ff328e";
    c.fillRect(0, 0, w, h);
    if (gold) {
      c.fillStyle = "#132e71";
      c.beginPath();
      c.moveTo(125, 100);
      c.lineTo(105, 33);
      c.lineTo(158, 62);
      c.lineTo(192, 12);
      c.lineTo(226, 62);
      c.lineTo(279, 33);
      c.lineTo(259, 100);
      c.closePath();
      c.fill();
      c.fillRect(125, 107, 134, 8);
      c.textAlign = "center";
      c.direction = "rtl";
      c.font = "900 131px Rubik,Arial";
      c.fillText("משיח", 192, 213, 355);
    } else {
      c.fillStyle = "#ff87b7";
      c.fillRect(0, 20, w, 8);
      c.fillRect(0, h - 28, w, 8);
      c.fillStyle = "#fff3ed";
      c.beginPath();
      c.moveTo(192, 194);
      c.bezierCurveTo(5, 44, 154, 21, 192, 81);
      c.bezierCurveTo(230, 21, 379, 44, 192, 194);
      c.fill();
    }
  });
  return Array.from({ length: 3 }, () =>
    pool(
      new T.PlaneGeometry(1, 1, 10, 2),
      new T.MeshBasicMaterial({ map, side: T.DoubleSide }),
      180,
    ),
  );
};
const pinkFlags = specialFlags(false),
  goldFlags = specialFlags(true);
const cloths = [...banners, ...pinkFlags, ...goldFlags];
function spawn(n, menu = false) {
  people = [];
  fallen = [];
  // One continuous front on Kaplan. Staggered pockets keep the crowd organic.
  const density = clamp((n - 1000) / 1000, 0, 1);
  const columns =
    n <= 30 ? 11 : n <= 60 ? 15 : n < 200 ? 19 : n <= 500 ? 22 : 24 + Math.round(6 * density);
  const rowSpacing = n < 90 ? 1.24 : n <= 500 ? 0.72 : 0.66 - 0.13 * density;
  const spread = n <= 30 ? 6.2 : n <= 60 ? 7 : 7.55;
  const phase = r() * PI * 2,
    front = menu ? 10.7 : -8.35;
  const pinkCount = Math.round(n / 10),
    goldCandidates = Math.ceil((n - 1) / 7);
  let leftIndex = 0,
    rightIndex = 0;
  for (let i = 0; i < n; i++) {
    const row = Math.floor(i / columns),
      column = i % columns;
    const width = Math.min(columns, n - row * columns);
    const x =
      spread * (((column + 0.5) / width) * 2 - 1) +
      0.17 * sin(row * 2.2) +
      (0.45 * r() - 0.225);
    const z =
      front -
      row * rowSpacing -
      0.54 * r() +
      0.82 * sin(0.83 * x + phase) +
      0.39 * cos(1.43 * x + row * 0.21);
    const lane = clamp(
      0.93 * x + 0.73 * sin(phase + row * 0.51) + 0.84 * (r() - 0.5),
      -7.7,
      7.7,
    );
    let flag =
      crowdChoice === "left" && (i === 5 || i === 23 || (i > 25 && r() < 0.035))
        ? pick(banners)
        : null;
    const pink =
      crowdChoice === "left" && i % 10 === (Math.floor(i / 10) * 7 + 1) % 10;
    const costume = wardrobe();
    if (pink) {
      if (bearsFlag(Math.floor(i / 10), pinkCount)) flag = pick(pinkFlags);
      costume.top = pick([0xff3b8e, 0xf36ea7, 0xf51e7c]);
      costume.trim = 0xffe2ef;
      costume.cap = 0xed288e;
      costume.bag = 0;
    } else if (crowdChoice === "right") {
      if (i % 7 === 1 && bearsFlag(Math.floor(i / 7), goldCandidates))
        flag = pick(goldFlags);
      costume.top = pick([0x16161c, 0x20222a, 0x151619, 0x272930]);
      costume.jeans = pick([0x222639, 0x34343c, 0x19191f]);
      costume.trim = 0x3a3a41;
      costume.cap = 0x191b20;
    }
    let special = null;
    if (!flag) {
      if (crowdChoice === "left" && (i === 0 || i === 2 || i % 23 === 17))
        special = inquirySigns[leftIndex++ % 2];
      if (crowdChoice === "right" && (i === 0 || i === 2 || i % 43 === 16))
        special = rightSigns[rightIndex++ % 2];
    }
    people.push({
      pink,
      x,
      z,
      lane,
      step: r() * 6,
      speed: 0.95 + r() * 0.46,
      h: 0.943 + r() * 0.133,
      w: 0.885 + r() * 0.178,
      motion: menu ? 0 : 1,
      signWidth: rightSigns.includes(special)
        ? 1.73
        : special
          ? 1.48
          : 1.04 + r() * 0.29,
      skin: pick([0xae7252, 0xd8a57e, 0x8b5840, 0xd9aa85, 0xc48d69, 0xf2c79d]),
      ...costume,
      style: r(),
      sign: special
        ? special
        : !flag &&
            (i === 0 || i === 2 || i === 4 || r() < (n > 300 ? 0.105 : 0.18))
          ? pick(signs)
          : null,
      flag,
      angle: (r() - 0.5) * 0.38,
      state: "Walking",
      timer: 0,
      wet: 0,
      scatterX: 0,
      scatterZ: 0,
      soak: 0,
      spray: 0,
      resistance: (0.38 + r() * 0.52) * 0.85,
      limit: r() < 0.58 ? 2 : 3,
      march:
        2.35 +
        0.36 * (Math.floor(column / 4) % 3) +
        0.62 * sin(phase + row * 0.61) +
        r() * 1.3,
      raise: 0,
      vx: 0,
      vz: 0,
    });
  }
  if (crowdChoice === "right" && n >= 30) {
    // Reserve all placards and gold flags. Keep one national flag on the main road.
    const free = people.filter((p) => !p.sign && !p.flag);
    const lead = free[0];
    const quota = max(1, Math.round(n * 0.015));
    for (let i = 0; i < quota && free.length; i++) {
      const chosen = i === 0 && lead ? lead : pick(free);
      chosen.flag = pick(banners);
      free.splice(free.indexOf(chosen), 1);
    }
  }
}
function crowdDraw() {
  updateBodyDetail();
  batches.forEach((o) => (o.count = 0));
  for (let j = 0; j < cloths.length; j++) {
    let attr = cloths[j].geometry.attributes.position;
    for (let i = 0; i < attr.count; i++) {
      let x = attr.getX(i) + 0.5;
      attr.setZ(i, 0.17 * x * sin(x * 7 - clock * 5 + j * 2.7));
      attr.setY(
        i,
        0.5 -
          Math.floor(i / 11) * 0.5 -
          0.16 * x +
          0.09 * x * sin(x * 5 - clock * 6 + j * 2.7),
      );
    }
    attr.needsUpdate = true;
  }
  const centerU = isoX(focus.x, focus.z),
    centerV = isoY(focus.x, focus.z);
  for (let p of people) {
    actor = p;
    if (
      mode !== "map" &&
      (abs(isoX(p.x, p.z) - centerU) > cam.right + 3 ||
        abs(isoY(p.x, p.z) - centerV) > cam.top + 3)
    )
      continue;
    person(p);
  }
  actor = null;
  for (let f of fallen)
    put(
      f.sign,
      null,
      f.x,
      0.072,
      f.z,
      1.3 * humanSize,
      0.54 * humanSize,
      1,
      -PI / 2,
      f.a,
    );
  for (let o of batches) {
    if (!o.count) continue;
    o.instanceMatrix.clearUpdateRanges();
    o.instanceMatrix.addUpdateRange(0, 16 * o.count);
    o.instanceMatrix.needsUpdate = true;
    if (o.instanceColor) {
      o.instanceColor.clearUpdateRanges();
      o.instanceColor.addUpdateRange(0, 3 * o.count);
      o.instanceColor.needsUpdate = true;
    }
  }
}

// Brief camera glints and dim phone screens in a dense gathering.
const phones = new T.InstancedMesh(
  plane,
  new T.MeshBasicMaterial({
    map: glow,
    color: 0xbee1ff,
    transparent: true,
    opacity: 0.74,
    blending: T.AdditiveBlending,
    depthWrite: false,
  }),
  Math.ceil(maxCrowd / 4),
);
phones.frustumCulled = false;
scene.add(phones);
function updatePhones() {
  phones.count = 0;
  for (let i = 0; i < people.length; i += 4) {
    let p = people[i];
    if (p.sign || p.flag || p.state === "Leaving") continue;
    let q = (p.style * 17 + clock * 0.16) % 1;
    let d = q < 0.018 ? 1.83 : q < 0.3 ? 0.38 : 0;
    if (!d) continue;
    dummy.position.set(
      p.x + 0.32 * cos(p.angle) + 0.14,
      p.h * 1.49 * humanSize,
      p.z + 0.12,
    );
    dummy.quaternion.copy(cam.quaternion);
    dummy.scale.setScalar(d);
    dummy.updateMatrix();
    phones.setMatrixAt(phones.count++, dummy.matrix);
  }
  phones.instanceMatrix.needsUpdate = true;
}
