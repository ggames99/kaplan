// Controls and simulation
let mode = "home",
  wave,
  time,
  water,
  heat,
  hp,
  score,
  crossed,
  siren,
  cool,
  lock,
  used,
  power,
  tank,
  pa,
  hitTimer,
  headline,
  notice,
  until,
  speed = 0,
  yaw = 0,
  steer = 0,
  fire = 0,
  jet = 0,
  zoom = startSpan,
  angle = nightAngle,
  dist = startSpan,
  keys = {},
  mouse = new T.Vector2(0, 0.25),
  aim = new V(),
  ray = new T.Raycaster(),
  floor = new T.Plane(new V(0, 1, 0), 0),
  base = truck.position,
  active = false;
const key = (k) => +!!keys["Key" + k],
  diff = (a, b) => atan2(sin(a - b), cos(a - b)),
  supply = () => abs(base.x) < 4.8 && abs(base.z - depotZ) < 3.4;
function say(s, t = 2) {
  notice = s;
  until = clock + t;
}
let rush = false;
function reset(instant = false, survival = false) {
  rush = instant;
  endless = survival;
  beginRun();
  initDispatch();
  resetGuards();
  wave = rush ? waveSizes.indexOf(challengeSize) + 1 : 1;
  water = hp = 100;
  heat = score = crossed = used = cool = speed = yaw = steer = hitTimer = 0;
  lock = siren = false;
  power = tank = pa = 1;
  recentre();
  truck.visible = true;
  dist = zoom = rush ? challengeSpan() : startSpan;
  base.set(0, 0, startZ);
  overviewMix = 0;
  truck.rotation.y = 0;
  gun.rotation.y = 0;
  particles = [];
  jet = 0;
  mist.count = drops.count = 0;
  body.rotation.z = 0;
  barrel.position.z = 0;
  wet.forEach((o) => (o.visible = false));
  startWave();
}
function startWave() {
  resetSupport();
  beginEvents();
  rallyDelay = 17 + r() * 11;
  rallyLeft = 0;
  time = 46 + min(wave, waveSizes.length) * 2;
  used = 0;
  nextRecoil.fill(0);
  spawn(waveCount(wave));
  beginMission();
  mode = "play";
  playUI();
  camera(1);
  say(
    (rush
      ? challengeLabel()
      : "גל " + wave + " · " + crowdNumber(people.length) + " מפגינים") +
      " · שמרו על הקו הכחול",
    2,
  );
  hud();
  report(
    [
      "",
      "המפגינים מגיעים מכיוון קפלן. כתבנו עדיין מחפש חניה",
      "המארגנים מכחישים שהזמינו גשם",
      "עומס בצומת. גם המחאה תקועה בפקק",
      "הוועדה לבחינת הצפיפות לא מצאה מקום לשבת",
      "שיא משתתפים בעצרת למען קצת שקט",
    ][wave] || "גל " + wave + " · " + crowdNumber(people.length) + " מפגינים נכנסים לזירה",
  );
  if (rush && challengeSize === 1000) voiceClip(14);
  else if (!rush && wave <= 5) voiceClip(15 + wave);
}
function truckDamage(scale) {
  hp = max(0, hp - abs(speed) * scale * (vehicle().damage || 1));
  hitTimer = 0.7;
  say("התנגשות · נגרם נזק לרכב");
  tone(75, 0.33, 0.3);
}
function impact() {
  if (hitTimer <= 0 && abs(speed) > 2) truckDamage(1.5);
  speed *= -0.16;
}
function local(x, z) {
  let a = x - base.x,
    b = z - base.z;
  return [a * cos(yaw) - b * sin(yaw), b * cos(yaw) + a * sin(yaw)];
}
function drive(dt) {
  hitTimer -= dt;
  cool = max(0, cool - dt);
  let force = key("W") - key("S");
  speed +=
    force *
    (force * speed < 0 ? 10 : 5 * engine * (vehicle().acceleration || 1)) *
    dt;
  speed = clamp(speed, -6, 11);
  speed *= Math.exp(-dt * (keys.Space ? 10 : force ? 0.17 : 1.13));
  steer += (0.56 * (key("A") - key("D")) - steer) * min(1, dt * 6);
  let old = yaw,
    x = base.x,
    z = base.z;
  yaw += steer * speed * dt * 0.27;
  base.x -= speed * sin(yaw) * dt;
  base.z -= speed * cos(yaw) * dt;
  let blocked = false;
  for (let offset of [-2.56, 0, 2.43]) {
    let n = offset * truckSize;
    let X = base.x + n * sin(yaw),
      Z = base.z + n * cos(yaw);
    if (
      (flameLeft && hypot(X - tires.position.x, Z - tires.position.z) < 2.1) ||
      abs(X) > roadEdge(Z) - 1.47 * truckSize ||
      Z > depotZ + 3.9 ||
      Z < -26 ||
      patrols.some((o) => hypot(o.x - X, o.z - Z) < 1.47 * truckSize + 0.32) ||
      obstacles.some(
        ([a, b, w, h]) =>
          hypot(max(0, abs(X - a) - w), max(0, abs(Z - b) - h)) <
          1.47 * truckSize,
      )
    )
      blocked = true;
  }
  if (blocked) {
    base.set(x, 0, z);
    yaw = old;
    impact();
  }
  truck.rotation.y = yaw;
  body.rotation.z = steer * speed * 0.008;
  for (let o of wheels) {
    o.wheel.rotation.x -= (speed * dt) / (0.58 * truckSize);
    if (o.z < 0) o.pivot.rotation.y = steer;
  }
  serviceTruck(dt);
}
function serviceTruck(dt) {
  if (!supply()) return;
  const manual = key("R");
  if (mobileDevice.matches || manual) water = min(100, water + dt * 32);
  if (manual) {
    hp = min(100, hp + dt * 6 * repair);
    heat = max(0, heat - dt * 40);
  }
}
function state(p, s, t) {
  p.state = s;
  p.timer = t;
}
function announce() {
  if (cool > 0) return;
  cool = 11;
  tone(810, 0.17, 0.13);
  voiceClip(15);
  let count = 0;
  const audioPower = pa * (vehicle().radio || 1);
  const distance = (p) => hypot(p.x - base.x, p.z - base.z);
  for (let p of people
    .filter(
      (p) =>
        !p.heard &&
        ["Walking", "Protesting", "Waiting"].includes(p.state) &&
        distance(p) < 20 * audioPower,
    )
    .sort((a, b) => distance(a) - distance(b))
    .slice(0, Math.round(40 * audioPower))) {
    p.heard = true;
    if (r() < (rallyLeft ? 0.34 : 0.2)) {
      state(p, "Leaving", 6);
      count++;
      score += 22;
    } else state(p, "Waiting", 0.9);
  }
  say("כריזה · מספר המתפזרים " + count);
  if (count) report("בעקבות הכריזה חלק מהקהל נזכר שמחר יש עבודה", "כריזה");
  else report("הכריזה הסתיימה. בינתיים איש לא עזב את הצומת", "כריזה");
}
// One group chant per wave at a variable time. The simulation keeps running.
const rallyLength = 5;
let rallyDelay = Infinity,
  rallyLeft = 0;
function rallyStep(dt) {
  if (rallyLeft > 0) {
    rallyLeft = max(0, rallyLeft - dt);
    if (!rallyLeft) {
      for (const p of people)
        if (p.state === "Protesting") {
          state(p, "Walking", 0);
          // Count the chant in place of an individual stop so the group
          // gets a clear stretch of marching before smaller pauses return.
          p.march = 6.4 + r() * 2.8;
        }
      report("הקריאות נחלשו והצעדה התחדשה", "מהשטח");
    }
  } else if ((rallyDelay -= dt) <= 0) {
    rallyDelay = Infinity;
    rallyLeft = rallyLength;
    report("הקהל עצר לקריאות משותפות. השלטים באוויר", "מהשטח");
  }
}
function crowdStep(dt) {
  rallyStep(dt);
  let shouts = 0;
  const paceFactor = marchRate(people.length);
  let grid = new Map(),
    alive = [];
  for (let p of people) {
    let { x, z } = p;
    p.timer -= dt;
    if (p.timer <= 0) {
      if (p.state === "Leaving") continue;
      if (p.state === "Stunned") state(p, "Scattering", 1.32 + r() * 0.85);
      else if (p.state === "Scattering") {
        if (p.dispersing) state(p, "Leaving", 3.5);
        else state(p, "Regrouping", 1.3 + r() * 1.5);
      } else if (p.state === "Retreating") {
        if (p.wet >= p.limit) {
          state(p, "Leaving", 4);
          score += 9;
        } else state(p, "Regrouping", 1 + r() * 1.6);
      } else if (p.state !== "Walking") state(p, "Walking", 0);
      else if ((p.march -= dt) <= 0) {
        state(p, "Protesting", 1.72 + r() * 1.31);
        p.march = 3.32 + r() * 2.24;
      }
    }
    if (rallyLeft > 0 && (p.state === "Walking" || p.state === "Protesting")) {
      state(p, "Protesting", rallyLeft);
    }
    if (p.state === "Protesting") shouts++;
    p.raise +=
      ((p.state === "Protesting" ? 1 : 0) - p.raise) * min(1, dt * 7.1);
    p.spray = max(0, p.spray - dt);
    if (!p.spray) p.soak = max(0, p.soak - dt * 0.19);
    let leaving = p.state === "Leaving",
      runningAway = p.state === "Scattering",
      walking = p.state === "Walking",
      dx = 0,
      dz = 0;
    if (runningAway) {
      dx = p.scatterX;
      dz = p.scatterZ;
      // Route the fleeing crowd around the truck and away from the finish.
      if (z > barrierZ - 3 && dz > 0) dz = -Math.abs(dz);
      if (abs(x) > marchEdge(z) - 0.28 && dx * x > 0) dx *= -0.55;
    } else if (leaving) {
      dx = Math.sign(x || 1) * 2.2;
      dz = -1.9;
      if (abs(x) > marchEdge(z) - 0.09 || z < -32) continue;
    } else if (walking) {
      const sway = sin((p.style * 7 + z) * 0.64) * 0.36;
      dx =
        clamp((p.lane + sway - x) * 0.46, -1.14, 1.14) +
        0.11 * sin(p.step * 0.33);
      dz = p.speed * (1.09 + min(35, wave) * 0.034);
      const pace =
        paceFactor * (guestLeft > 0 ? 1.25 : 1) * mountedPace(p) * smokePace(p);
      dx *= pace;
      dz *= pace;
      if (siren && hypot(x - base.x, z - base.z) < 13) {
        dz *= 0.55;
        dx += 0.33 * Math.sign(x - base.x);
        if (r() < dt * 0.09) state(p, "Waiting", 1.6);
      }
    }
    if (walking && p.spray) {
      dx *= 0.47;
      dz *= 0.47;
    }
    let ix = Math.floor(x),
      iz = Math.floor(z),
      id = ix + iz * 128,
      near = 0;
    for (let u = -1; u <= 1; u++)
      for (let v = -1; v <= 1; v++) {
        let list = grid.get(id + u + v * 128);
        if (list)
          for (let q of list) {
            let a = x - q.x,
              b = z - q.z,
              d = hypot(a, b) || 0.01;
            if (d < 0.81 * humanSize) {
              near++;
              let f = ((0.81 * humanSize - d) * 0.44) / d;
              x += a * f;
              z += b * f;
              q.x -= a * f;
              q.z -= b * f;
            }
          }
      }
    if (!grid.has(id)) grid.set(id, []);
    grid.get(id).push(p);
    if (walking || runningAway)
      p.angle += diff(atan2(dx, dz || 0.001), p.angle) * min(1, dt * 5);
    if (leaving) p.angle = atan2(dx, dz);
    const backStep = p.state === "Retreating";
    const strideSpeed = backStep
      ? hypot(p.vx, p.vz)
      : hypot(dx, dz / (1 + 0.065 * near));
    p.motion +=
      ((walking || leaving || runningAway || backStep
        ? clamp(strideSpeed / 0.9, 0, 1)
        : 0) -
        p.motion) *
      min(1, dt * 8);
    p.step +=
      dt *
      (walking || leaving || runningAway || backStep
        ? min(
            13.4,
            (PI * strideSpeed) /
              (2 * (leaving ? 0.345 : 0.287) * p.stride * p.h * humanSize),
          )
        : 2.27);
    x += (dx + p.vx) * dt;
    z += (dz / (1 + 0.065 * near) + p.vz) * dt;
    const drag = Math.exp(-3 * dt);
    p.vx *= drag;
    p.vz *= drag;
    for (let [a, b, w, h] of obstacles)
      if (abs(x - a) < w + 0.3 && abs(z - b) < h + 0.3) {
        if (z < b - h && !leaving) {
          z = b - h - 0.39;
          x += (a > 0 ? -1 : 1) * dt * 1.5;
        } else x = a + Math.sign(x - a || 1) * (w + 0.4);
      }
    if (flameLeft) {
      const fx = x - tires.position.x,
        fz = z - tires.position.z;
      if (abs(fx) < 1.85 && abs(fz) < 1.2) {
        if (fz <= 0) z = tires.position.z - 1.2;
        x += Math.sign(fx || 1) * dt * 2.7;
      }
    }
    let [a, b] = local(x, z);
    if (abs(a) < 1.82 * truckSize && abs(b) < 4.12 * truckSize) {
      speed *= 0.83;
      if (1.82 * truckSize - abs(a) < 4.12 * truckSize - abs(b))
        a = Math.sign(a || 1) * 1.84 * truckSize;
      else {
        b = Math.sign(b || 1) * 4.14 * truckSize;
        a += Math.sign(a || 1) * dt * 1.65;
      }
      x = base.x + a * cos(yaw) + b * sin(yaw);
      z = base.z - a * sin(yaw) + b * cos(yaw);
    }
    if (riders.visible && !leaving) {
      for (const rider of mounts) {
        const d = hypot(x - rider.position.x, z - rider.position.z);
        if (d < 0.87 && d > 0.001) {
          const f = (0.87 - d) / d;
          x += (x - rider.position.x) * f;
          z += (z - rider.position.z) * f;
        }
      }
    }
    p.heldZ = undefined;
    if (
      holdingLine() &&
      (walking || p.state === "Protesting" || p.state === "Waiting")
    ) {
      p.heldZ = riderLimit(x, p.z);
      z = min(z, p.heldZ);
    }
    x = clamp(x, -marchEdge(z), marchEdge(z));
    if (z > barrierZ && (runningAway || p.state === "Stunned" || backStep)) {
      z = barrierZ - 0.18;
      p.vz = min(0, p.vz);
    }
    if (z > barrierZ) {
      crossed = min(career.hard ? 10 : 30, crossed + 1);
      say("חצו את הקו · " + crossed + " מתוך " + (career.hard ? 10 : 30));
      if (crossed % 5 === 0)
        report("כתבנו מעבר לקו מדווח שכבר יש כאן מניין לקפה");
      continue;
    }
    p.x = x;
    p.z = z;
    alive.push(p);
  }
  // Separation can nudge an already processed neighbor. Reapply the stop
  // after the last collision pair so the back rows cannot leak through.
  if (holdingLine()) {
    for (const p of alive) {
      if (p.heldZ !== undefined) p.z = min(p.z, p.heldZ);
    }
  }
  people = alive;
  crowdVolume = shouts / max(1, people.length);
  soundDispatch(shouts);
}
// Water arc, airborne foam and transient road sheen
let particles = [],
  wet = [],
  wetIndex = 0,
  wetTime = 0;
for (let i = 0; i < 65; i++) {
  let o = part(
    scene,
    new T.MeshStandardMaterial({
      color: 0x173857,
      map: glow,
      transparent: true,
      depthWrite: false,
      roughness: 0.09,
    }),
    0,
    0.07,
    0,
    1,
    1,
    1,
    plane,
    -PI / 2,
  );
  o.visible = false;
  wet.push(o);
}
const drops = new T.InstancedMesh(
  leaf,
  new T.MeshBasicMaterial({
    transparent: true,
    opacity: 0.68,
    depthWrite: false,
  }),
  6100,
);
drops.count = 0;
drops.frustumCulled = false;
scene.add(drops);
const mist = new T.InstancedMesh(
  plane,
  new T.MeshBasicMaterial({
    map: glow,
    color: 0xe5faff,
    transparent: true,
    opacity: 0.19,
    depthWrite: false,
  }),
  144,
);
mist.frustumCulled = false;
mist.count = 0;
scene.add(mist);
function particle(x, y, z, vx, vy, vz, t, d, c) {
  if (particles.length < 2600) particles.push({ x, y, z, vx, vy, vz, t, d, c });
}
function stream(dt, channel, x, z, dir, reach, start, fan, wide, triple) {
  const sx = -sin(dir),
    sz = -cos(dir),
    endX = x + sx * reach,
    endZ = z + sz * reach;
  pressure(dt, sx, sz, x, z, reach, wide, channel, fan);
  douse(dt, endX, endZ, wide);
  if (wetTime <= 0) {
    const patch = wet[wetIndex++ % wet.length];
    patch.visible = true;
    patch.position.set(endX, 0.061, endZ);
    patch.scale.set(wide ? (triple ? 7 : 13) : 5, 5, 1);
    patch.rotation.order = "YXZ";
    patch.rotation.y = dir;
    patch.material.opacity = 0.8;
  }
  const count = triple ? 26 : 48,
    splash = wide ? fan : 0.045;
  for (let i = 0; i < count; i++) {
    const f = (i / count + clock * 1.9) % 1,
      q = dir + sin(i * 23) * splash,
      l = reach + cos(i * 7) * 1.2;
    dummy.position.set(x - sin(q) * l, 0.25 + f * 1.4, z - cos(q) * l);
    dummy.quaternion.copy(cam.quaternion);
    dummy.scale.setScalar(1.2 + f * 1.8);
    dummy.updateMatrix();
    mist.setMatrixAt(mist.count++, dummy.matrix);
  }
  for (let i = 0; i < dt * (triple ? 240 : 470); i++) {
    const q = dir + (r() - 0.5) * splash * 2,
      l = reach + r() - 0.5;
    particle(
      x - sin(q) * l,
      0.12,
      z - cos(q) * l,
      r() * 7 - 3.5,
      r() * 5,
      r() * 7 - 3.5,
      0.2 + r() * 0.49,
      0.05 + r() * 0.16,
      white,
    );
  }
  const strips = wide ? (triple ? 7 : 11) : 4;
  for (let j = 0; j < strips; j++)
    for (let i = 0; i < 98; i++) {
      const f = i / 97,
        t = (start + f * reach) / (start + reach);
      const q =
        dir +
        ((j / (strips - 1)) * 2 - 1) * fan +
        0.01 * sin(i * 0.17 - clock * 21 + channel);
      const d = 0.074 + r() * 0.075 + f * 0.083;
      put(
        drops,
        j % 3 ? 0x75b7e5 : 0xffffff,
        x - sin(q) * reach * f,
        truckSize * (3.92 * (1 - t) + 4.8 * t * (1 - t) + r() * 0.13),
        z - cos(q) * reach * f,
        d,
        d,
        d * 1.68,
        0,
        q,
      );
    }
}
function pump(dt) {
  ray.setFromCamera(mouse, cam);
  ray.ray.intersectPlane(floor, aim);
  let X = base.x - 0.87 * truckSize * sin(yaw),
    Z = base.z - 0.87 * truckSize * cos(yaw),
    maxReach = fire === 2 ? 19 : 31;
  const analog = stickDirection.lengthSq() > 0;
  if (analog) {
    const scale = maxReach - 4 + 4 / stickDirection.length();
    aim.set(X + stickDirection.x * scale, 0, Z + stickDirection.y * scale);
  }
  const a = atan2(X - aim.x, Z - aim.z);
  gun.rotation.y += diff(a - yaw, gun.rotation.y) * min(1, dt * 20);
  let dir = gun.rotation.y + yaw,
    wide = fire === 2,
    L = clamp(hypot(aim.x - X, aim.z - Z), 4, maxReach);
  if (analog) {
    impactPoint.set(X - sin(dir)*L, 0, Z - cos(dir)*L).project(cam);
    mouse.set(impactPoint.x, impactPoint.y);
  }
  jet = fire && !lock && water > 0 ? fire : 0;
  barrel.rotation.x = Math.atan((truckSize * 0.88) / L);
  barrel.position.z = jet ? 0.075 * sin(clock * 43) : 0;
  heat = clamp(
    heat + dt * (jet ? 14 / power : -21 * (vehicle().cooling || 1)),
    0,
    100,
  );
  if (heat >= 100) {
    lock = true;
    say("המשאבה התחממה מדי · המתינו לקירור", 3);
  }
  if (heat < 32) lock = false;
  mist.count = 0;
  if (jet) {
    const capacity = tank * (vehicle().capacity || 1);
    const loss = (dt * (wide ? 5.3 : 3.7) * (vehicle().cost || 1)) / capacity;
    used += min(water, loss);
    totalWater += min(water, loss) * capacity;
    water = max(0, water - loss);
    if (!water) report("המים נגמרו. העירייה ממליצה להמתין לגשם");
  }
  for (let o of wet)
    if (o.visible && (o.material.opacity -= dt * 0.08) <= 0) o.visible = false;
  drops.count = 0;
  if (jet) {
    const triple = vehicle().jets === 3;
    const fan = wide ? (triple ? 0.16 : 0.385) : 0.021;
    wetTime -= dt;
    // Each barrel has a separate muzzle, hit cone, impulse clock and spray trail.
    for (let j = 0; j < (triple ? 3 : 1); j++) {
      const side = [0, -1, 1][j],
        offset = 0.29 * truckSize * side;
      const angle = dir - side * (wide ? 0.36 : 0.165);
      const start = truckSize * (side ? 2.12 : 2.05);
      const x = X + offset * cos(dir) - sin(dir) * start,
        z = Z - offset * sin(dir) - cos(dir) * start;
      stream(dt, j, x, z, angle, L - start, start, fan, wide, triple);
    }
    if (wetTime <= 0) wetTime = 0.14;
    mist.instanceMatrix.needsUpdate = true;
  }
  if (r() < dt * 9)
    particle(
      base.x + 3.5 * truckSize * sin(yaw),
      0.74,
      base.z + 3.5 * truckSize * cos(yaw),
      0.3,
      0.55,
      0.2,
      0.76,
      0.19,
      0x878993,
    );
  particles = particles.filter((p) => {
    p.t -= dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.z += p.vz * dt;
    if (p.c === white) p.vy -= 12 * dt;
    if (p.t < 0 || p.y < 0) return false;
    put(drops, p.c, p.x, p.y, p.z, p.d, p.d, p.d);
    return true;
  });
  drops.instanceMatrix.needsUpdate = true;
  if (drops.instanceColor) drops.instanceColor.needsUpdate = true;
}
// Audio
let ac,
  master,
  motor,
  hiss,
  smokeHiss,
  wail,
  muted = false,
  beat = 0,
  music = true;
function audio() {
  if (ac) {
    ac.resume();
    return;
  }
  ac = new AudioContext();
  master = ac.createGain();
  master.connect(ac.destination);
  loadVoices();
  master.gain.value = muted ? 0 : 0.31;
  function loop(freq, type, noise = false) {
    let o = noise ? ac.createBufferSource() : ac.createOscillator(),
      g = ac.createGain(),
      f = ac.createBiquadFilter();
    if (noise) {
      let buf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate),
        data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = r() * 2 - 1;
      o.buffer = buf;
      o.loop = true;
    } else {
      o.type = type;
      o.frequency.value = freq;
    }
    f.type = noise ? "bandpass" : "lowpass";
    f.frequency.value = freq * 2;
    g.gain.value = 0;
    o.connect(f).connect(g).connect(master);
    o.start();
    return { o, g: g.gain };
  }
  motor = loop(65, "sawtooth");
  hiss = loop(1800, "", true);
  smokeHiss = loop(850, "", true);
  wail = loop(780, "sine");
}
function tone(f, d, v) {
  if (!ac) return;
  let o = ac.createOscillator(),
    g = ac.createGain();
  o.frequency.value = f;
  g.gain.value = v;
  g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + d);
  o.connect(g).connect(master);
  o.start();
  o.stop(ac.currentTime + d);
}
function sound() {
  if (!ac) return;
  let on = mode === "play";
  if (!on && (playingVoice || playingField)) stopVoice();
  motor.o.frequency.value = 42 + abs(speed) * 5;
  motor.g.value = on ? 0.16 : 0;
  hiss.g.value = on && jet ? 0.47 : 0;
  smokeHiss.g.setTargetAtTime(
    on && smokeZone.visible ? 0.14 * smokeStrength : 0,
    ac.currentTime,
    0.045,
  );
  wail.g.value = on && siren ? 0.15 : 0;
  wail.o.frequency.value = 720 + 230 * sin(clock * 6);
  if (on && clock > beat) {
    beat = clock + 0.37;
    if (music) tone(pick([55, 55, 82, 110]), 0.35, 0.175);
    if (r() < 0.035) tone(355, 0.34, 0.07);
  }
}
