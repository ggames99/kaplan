// The camera and mouse picking ray share the orthographic map projection.
const focus = new V();
let overview = false,
  overviewMix = 0,
  shiftU = 0,
  shiftV = 0,
  navU = 0,
  navV = 0,
  dragging = false,
  backU = 0,
  backV = 0,
  tracked = null;
let studioPose = 0,
  studioTurn = 0,
  studioTime = 0;
const isoX = (x, z) => originU + axisX * x - axisZ * z,
  isoY = (x, z) => originV + (axisZ * x + axisX * z) * sine;
function recentre() {
  shiftU = shiftV = navU = navV = 0;
  tracked = null;
  zoom = rush ? challengeSpan() : startSpan;
  dragging = false;
}
function camera(dt) {
  let u,
    v,
    span,
    f = min(1, dt * 10);
  if (mode === "home") {
    u = 1.55 + 0.52 * sin(clock * 0.135);
    v = -0.54;
    span = 34.2;
  } else if (mode === "studio") {
    span = 4.12;
    u = isoX(0, 1.45);
    v = isoY(0, 1.45) - 0.885;
  } else {
    if (overview || mode === "play") {
      const right =
        key("E") - key("Q") + +!!keys.ArrowRight - +!!keys.ArrowLeft;
      const down = +!!keys.ArrowDown - +!!keys.ArrowUp;
      if (right || down) tracked = null;
      shiftU = clamp(shiftU + right * dt * dist * 0.71, -42, 42);
      shiftV = clamp(shiftV + down * dt * dist * 0.71, -23, 23);
    }
    dist += ((overview ? tourZoom : zoom) - dist) * f;
    overviewMix += ((overview ? 1 : 0) - overviewMix) * f;
    span = dist;
    const offset =
      (rush ? min(dist * 0.42, 20) : min(dist * 0.34, 12.4)) *
      clamp((base.z + 22) / 15, 0.15, 1);
    let centerX = isoX(base.x, base.z - offset),
      centerY = isoY(base.x, base.z - offset) - 0.32;
    if (!overview && tracked) {
      if (!people.includes(tracked)) {
        tracked = null;
        zoom = rush ? challengeSpan() : startSpan;
      } else {
        centerX = isoX(tracked.x, tracked.z);
        centerY = isoY(tracked.x, tracked.z) - 0.66;
      }
    }
    navU += (shiftU - navU) * f;
    navV += (shiftV - navV) * f;
    u = centerX * (1 - overviewMix) + navU;
    v = centerY * (1 - overviewMix) + navV;
    if (jet && mode === "play") {
      u += (r() - 0.5) * 0.043;
      v += (r() - 0.5) * 0.037;
    }
  }
  span = min(span * max(1, 1.54 / cam.aspect), 58.7, 93.8 / cam.aspect);
  if (touchLayout.matches && mode !== "studio") {
    span = min(span * (cam.aspect < 1 ? 1.42 : 1), 92 / cam.aspect, 57);
    if (mode === "play" && !overview) v += span * 0.035;
  }
  const w = span * cam.aspect;
  u = clamp(u, -46.94 + w * 0.5, 46.94 - w * 0.5);
  v = clamp(v, -29.38 + span * 0.5, 29.38 - span * 0.5);
  // Exact inverse of isoX/isoY for the artwork's current camera.
  const du = u - originU,
    dv = (v - originV) / sine;
  focus.set(du * axisX + dv * axisZ, 0, dv * axisX - du * axisZ);
  cam.left = -(cam.right = w / 2);
  cam.bottom = -(cam.top = span / 2);
  cam.position
    .set(cosine * axisZ * 107, sine * 107, cosine * axisX * 107)
    .add(focus);
  cam.updateProjectionMatrix();
  cam.lookAt(focus);
  cam.updateMatrixWorld();
  guardLine.visible = mode !== "studio";
  alignMap(u, v);
  uniforms.windowSize.value.set(u, v, w, span);
  const extent = span < 10 ? max(8, w * 0.83) : 34;
  if (sun.shadow.camera.right !== extent) {
    const lens = sun.shadow.camera;
    lens.left = lens.bottom = -extent;
    lens.right = lens.top = extent;
    lens.updateProjectionMatrix();
  }
  const anchor = span < 10 ? focus : { x: 0, z: 3 };
  sun.target.position.set(anchor.x, 0, anchor.z);
  sun.position.set(anchor.x + -24, 42, anchor.z + -14);
}
function trackPerson() {
  if (tracked) {
    recentre();
    return;
  }
  let cost = Infinity;
  for (let p of people) {
    const v = new V(p.x, 0.66, p.z).project(cam),
      d = hypot((v.x - mouse.x) * cam.aspect, v.y - mouse.y);
    if (d < cost) {
      tracked = p;
      cost = d;
    }
  }
  if (tracked) {
    shiftU = shiftV = 0;
    zoom = 7.8;
    say("תקריב קהל · לחצו שוב על Z לחזרה");
  }
}
function studio() {
  mode = "studio";
  overview = false;
  studioTime = 0;
  studioPose = 0;
  studioTurn = 0;
  keys = {};
  jet = fire = 0;
  truck.visible = false;
  $("view").style.cursor = "default";
  $("shade").style.cssText = "opacity:0;pointer-events:none";
  $("studio").hidden = false;
  $("stances").firstElementChild.click();
  newCast();
}
function newCast() {
  spawn(6, true);
  people.forEach((p, i) => {
    p.slim = i % 2 === 0;
    p.hip = p.slim ? 1.07 : 1;
    p.h = 0.955 + r() * 0.073 + (p.slim ? -0.024 : 0.015);
    p.sign = i === 4 ? pick(signs) : null;
    p.flag =
      i === 0 ? (crowdChoice === "right" ? goldFlags[1] : banners[2]) : null;
    p.long = i === 0 || i === 4;
    p.bun = i === 2;
    p.hat = i === 5;
    p.facialHair = i === 3;
    p.shades = i === 1 || i === 2;
    p.style = max(0.1, p.style);
    p.short = false;
    p.motion = 0;
    p.state = "Waiting";
    p.x = (i - 2.5) * 0.815 + ((i % 2) - 0.5) * 0.39;
    p.z = 1.45 - (i - 2.5) * 0.815 + ((i % 2) - 0.5) * 0.39;
    p.bearing = PI / 4 + [0.104, 0.58, -0.33, -0.74, 0.21, 0.57][i];
    if (i === 0 || i === 4) {
      p.bag = 0;
      p.cut = "tee";
      p.trim = p.top;
    }
    if (i === 2) {
      p.top = 0xe3e6da;
      p.cut = "tshirt";
      p.sleeve = false;
    }
    if (i === 3) {
      p.cut = "denim";
      p.sleeve = true;
      p.top = 0x465e78;
      p.trim = 0x586880;
      p.jeans = 0x27272b;
    }
    if (i === 1) {
      p.cut = "tshirt";
      p.top = 0x993d35;
      p.sleeve = false;
    }
    if (i === 4) p.top = 0x527761;
    if (i === 5) {
      p.top = 0xc3aa78;
      p.cut = "tshirt";
      p.sleeve = false;
    }
  });
}
function showCast(dt) {
  studioTime += dt;
  studioTurn += dt * (key("E") - key("Q")) * 1.7;
  for (let p of people) {
    p.angle =
      p.bearing + studioTurn + sin(studioTime * 0.6 + p.style * 7) * 0.067;
    p.motion += ((studioPose === 1 ? 1 : 0) - p.motion) * min(1, dt * 8);
    p.state = ["Waiting", "Walking", "Protesting", "Retreating"][studioPose];
    p.step += dt * (studioPose === 1 ? 6.7 / p.stride : 1.4 + p.style);
  }
}
function step(dt) {
  if (mode === "break") {
    time -= dt;
    $("count").textContent = "נותרו " + Math.ceil(time) + " שניות";
    if (time <= 0) upgrade(0);
    return;
  }
  if (mode !== "play") return;
  time -= dt;
  dispatchTick(dt);
  drive(dt);
  pump(dt);
  supportStep(dt);
  guardStep(dt);
  eventStep(dt);
  crowdStep(dt);
  if (crossed >= (career.hard ? 10 : 30) || hp <= 0)
    finish(
      false,
      crossed >= (career.hard ? 10 : 30)
        ? (career.hard ? 10 : 30) + " מפגינים חצו את קו החסימה."
        : "המכת״זית יצאה מכלל פעולה.",
    );
  else if (time <= 0 || !people.length) interval();
}
document.addEventListener("visibilitychange", () => {
  if (document.hidden && mode === "play") pause();
});
let frameSeconds = 0,
  frameCount = 0,
  displayFPS = 0;
function resetFrameCounter() {
  frameSeconds = frameCount = displayFPS = 0;
}
let prev = performance.now(),
  slow = 0,
  nextHUD = 0;
function frame(now) {
  // Also catch viewport changes when the browser misses a resize event.
  syncOrientation();
  if (orientationHold) {
    prev = now;
    requestAnimationFrame(frame);
    return;
  }
  let raw = Math.max(0, now - prev) / 1000,
    dt = min(0.1, raw);
  prev = now;
  if (mode === "play" && rush) {
    frameSeconds += raw;
    frameCount++;
    if (frameSeconds >= 0.8) {
      displayFPS = Math.max(
        0.1,
        Math.round((10 * frameCount) / frameSeconds) / 10,
      );
      frameSeconds = frameCount = 0;
    }
  }
  clock += dt;
  if (auto && mode === "play" && quality > 0.69) {
    // Weight persistent stalls by elapsed time, with a cap for tab switches.
    slow = max(0, slow + (raw > 0.031 ? min(raw, 0.22) : -raw * 1.75));
    if (slow > 1.1) {
      quality -= 0.16;
      slow = 0;
      renderer.shadowMap.enabled = quality > 0.7 && !(auto && touchLayout.matches);
      resize();
    }
  }
  camera(dt);
  if (overview) mapPins();
  for (let i = 0, n = Math.ceil(dt / 0.033); i < n; i++) step(dt / n);
  syncGuardMeshes();
  syncHorses();
  if (mode === "home")
    people.forEach((p) => {
      p.step += dt * 2.3;
      p.state =
        sin(p.style * 52 + clock * 1.2) > 0.58 ? "Protesting" : "Waiting";
    });
  if (mode === "studio") showCast(dt);
  if (mode === "play" || mode === "home" || mode === "studio") crowdDraw();
  for (let l of lights) {
    let on = sin(clock * 14) * l.s > 0;
    l.m.color.set(l.color).multiplyScalar(on ? 3 : 0.4);
    l.sprite.visible = on;
    l.light.intensity = on ? 16 : 0;
    l.spill.visible = on;
  }
  if (mode === "play" && clock >= nextHUD) {
    hud();
    nextHUD = clock + 0.066;
  }
  sound();

  updatePhones();

  drawFrame();
  incoming.draw(mode === "play");
  if (loading.isConnected) loading.remove();
  requestAnimationFrame(frame);
}
const loading = $("loading");
flatMapReady
  .then(() => {
    home();
    requestAnimationFrame(frame);
  })
  .catch(() => {
    $("error").innerText =
      "טעינת תמונת העיר נכשלה. נסו לפתוח מחדש את קובץ המשחק.";
  });
