// The character portraits are static fictional news cards, separate from world actors.
const guestPools = {
  right: [
    { portrait: "itamar", title: "איתמר בן גביר הגיע" },
    { portrait: "mordechai", title: "מרדכי דוד הגיע" },
    { portrait: "almog", title: "אלמוג כהן הגיע" },
  ],
  left: [
    { portrait: "shikma", title: "שקמה ברסלר הגיעה" },
    { portrait: "eyal", title: "אייל נווה הגיע" },
    { portrait: "yaalon", title: "משה (בוגי) יעלון הגיע" },
  ],
};
let guestDelay,
  guestLeft = 0,
  previousGuest = null,
  remainingGuests = [],
  ignition,
  flameLeft = 0,
  soaked = 0;
let unitTime = 0,
  unitLock = 0,
  reinforcement = 1;
const unitBtn = $("special"),
  warning = $("guest");
unitBtn.onclick = () => {
  callUnit();
  unitBtn.blur();
};
unitBtn.onmousedown = (e) => e.preventDefault();
function resetUnit() {
  unitTime = unitLock = 0;
  for (const o of special) {
    o.x = o.z = 500;
    o.stroke = o.stride = 0;
    poseGuard(o);
  }
}
function callUnit() {
  if (mode !== "play" || unitLock > 0 || unitTime > 0) return;
  unitTime = 12;
  tone(415, 0.24, 0.09);
  report("יחידת מגן נכנסת לצומת בשתי חוליות", "תגבור");
  unitHud();
}
function unitHud() {
  unitBtn.disabled = !!(unitTime || unitLock);
  unitBtn.setAttribute("aria-pressed", String(unitTime > 0));
  unitBtn.querySelector("output").textContent = unitBtn.disabled
    ? Math.ceil(unitTime || unitLock) + " ש׳"
    : "מוכן";
}
function unitStep(dt) {
  unitLock = max(0, unitLock - dt);
  if (!unitTime) return;
  unitTime = max(0, unitTime - dt);
  if (!unitTime) {
    resetUnit();
    unitLock = 15 / reinforcement;
    return;
  }
  const back = unitTime < 3,
    progress = min(1, (12 - unitTime) / 5, unitTime / 3),
    cz = 31 - progress * 25;
  for (let j = 0; j < special.length; j++) {
    const o = special[j],
      side = j < 6 ? -1 : 1;
    let x = side * (0.51 + (j % 6) * 1.31 + 0.7 * (1 - progress)),
      z = cz + 0.15 * (j % 2);
    if (abs(z - base.z) < 3.3 && abs(x - base.x) < 2.1)
      x = base.x + Math.sign(x - base.x || side) * 2.1;
    o.x = x;
    o.z = z;
    o.stride = progress < 1 ? 0.89 : 0.08;
    o.phase += dt * (back ? -12 : 11);
    o.stroke = max(0, o.stroke - 2.75 * dt);
    if (!back)
      for (const p of people) {
        if (
          abs(p.x - x) > 0.81 ||
          p.z > z + 0.15 ||
          p.z < z - 1.18 ||
          p.unitUntil > elapsed ||
          ["Leaving", "Scattering", "Retreating"].includes(p.state)
        )
          continue;
        p.unitUntil = elapsed + 1.3;
        p.vz = -6.9;
        p.vx = (p.x - x) * 1.6;
        state(p, "Retreating", 1.18);
        o.stroke = 1;
      }
    poseGuard(o);
  }
}
const tires = group(),
  rubber = new T.TorusGeometry(0.42, 0.17, 8, 18),
  flames = [],
  plumes = [];
tires.visible = false;
for (let j = 0; j < 3; j++) {
  const dx = (j - 1) * 0.97,
    dz = sin(j * 3.8) * 0.34;
  for (let k = 0; k < (j === 1 ? 2 : 1); k++)
    part(
      tires,
      0x181b21,
      dx,
      0.2 + k * 0.33,
      dz,
      1,
      1,
      1,
      rubber,
      PI / 2,
      k * 0.19,
      0.1,
    );
  for (let k = 0; k < 4; k++)
    flames.push(
      part(
        tires,
        lit([0xf74910, 0xff9221, 0xffd159, 0xfff09d][k]),
        dx + 0.28 * sin(k * 5 + j),
        0.6,
        dz + 0.26 * cos(k * 5 + j),
        0.35,
        1,
        0.35,
        new T.ConeGeometry(0.63, 1, 6),
      ),
    );
}
const burnGlow = new T.PointLight(0xff6316, 0, 8);
burnGlow.position.y = 1.4;
tires.add(burnGlow);
poolLight(tires, 0, 0, 7, 6, 0xff6307, 0.88, 0.092);
for (let i = 0; i < 13; i++) {
  let puff = new T.Sprite(
    new T.SpriteMaterial({
      map: glow,
      transparent: true,
      color: i < 4 ? 0xff7021 : 0x141722,
      depthWrite: false,
      blending: i < 4 ? T.AdditiveBlending : T.NormalBlending,
    }),
  );
  tires.add(puff);
  plumes.push(puff);
}
function createThrows(view, Vector, cameraRef, notify, beep, hurt) {
  const layer = document.createElement("canvas");
  layer.style.cssText = "position:absolute;inset:0;width:100%;height:100%;pointer-events:none";
  layer.setAttribute("aria-hidden", "true");
  view.after(layer);
  const ctx = layer.getContext("2d");
  let shot, delay, count;
  const duration = 2.4;
  function reset() {
    shot = null;
    count = 0;
    delay = 11 + Math.random() * 5;
    layer.hidden = true;
  }
  reset();
  function tick(dt, crowd, truckPos, waveNum, remaining, armor) {
    if (!shot) {
      if (count >= 2 || remaining < 3 || (delay -= dt) > 0) return;
      const candidates = crowd.filter(p => {
        if (p.state !== "Walking" && p.state !== "Protesting") return false;
        const d = Math.hypot(p.x - truckPos.x, p.z - truckPos.z);
        return d >= 5 && d < 29;
      });
      if (!candidates.length) { delay = 1; return; }
      const p = candidates[Math.floor(Math.random() * candidates.length)];
      const fire = waveNum > 1 && Math.random() < 0.3;
      shot = {sx:p.x, sz:p.z, x:truckPos.x, z:truckPos.z, fire, age:0,
        name:fire ? "בקבוק תבערה" : "אבן", radius:fire ? 2.7 : 2};
      count++;
      delay = 15 + Math.random() * 7;
      notify(shot.name + " בדרך! צאו מהסימון", duration);
      beep(650, 0.16, 0.1);
      return;
    }
    const s = shot;
    const before = s.age;
    s.age += dt;
    if (before < duration && s.age >= duration) {
      s.hit = Math.hypot(truckPos.x - s.x, truckPos.z - s.z) <= s.radius;
      if (s.hit) {
        const loss = (s.fire ? 20 : 10) * armor;
        hurt(loss);
        notify("פגיעה ברכב · התקינות ירדה ב־" + loss + "%", 1.6);
      } else notify("התחמקתם!", 1);
      beep(s.fire ? 70 : 130, 0.24, s.hit ? 0.26 : 0.08);
    }
    if (s.age > duration + 0.55) shot = null;
  }
  function draw(active) {
    layer.hidden = !active || !shot;
    if (layer.hidden) return;
    const w = view.clientWidth, h = view.clientHeight;
    if (layer.width !== w || layer.height !== h) { layer.width = w; layer.height = h; }
    ctx.clearRect(0, 0, w, h);
    const project = (x,y,z) => {
      const v = new Vector(x,y,z).project(cameraRef);
      return [(1 + v.x)*w/2, (1 - v.y)*h/2];
    };
    const s = shot, t = Math.min(1, s.age/duration);
    const [cx,cy] = project(s.x,0,s.z);
    const color = s.fire ? "#ff8534" : "#ff4545";
    ctx.save();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = color;
    ctx.fillStyle = color + "44";
    ctx.beginPath();
    for (let i=0; i<=48; i++) {
      const a = Math.PI*i/24;
      ctx.lineTo(...project(s.x+s.radius*Math.cos(a),0,s.z+s.radius*Math.sin(a)));
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    if (t < 1) {
      const u = Math.max(0,(s.age-1.2)/1.2);
      const pos = q => project(s.sx+(s.x-s.sx)*q,1.7*(1-q)+18*q*(1-q),s.sz+(s.z-s.sz)*q);
      const [x,y] = pos(u);
      ctx.beginPath();
      for(let j=0;j<=8;j++) ctx.lineTo(...pos(Math.max(0,u-j*0.012)));
      ctx.stroke();
      ctx.save();
      ctx.translate(x,y);
      ctx.rotate(12*u);
      ctx.fillStyle = s.fire ? "#254d37" : "#c8cbd1";
      ctx.strokeStyle = s.fire ? "#ffc04b" : "#28242a";
      ctx.beginPath();
      if (s.fire) { ctx.rect(-4,-6,8,13); ctx.rect(-2,-12,4,6); }
      else ctx.ellipse(0,0,5,4,0,0,Math.PI*2);
      ctx.fill(); ctx.stroke();
      ctx.restore();
      const bx = Math.max(88,Math.min(w-88,cx)), by = Math.max(34,cy-50);
      ctx.fillStyle = "#17191ef2";
      ctx.fillRect(bx-84,by-22,168,29);
      ctx.fillStyle = color;
      ctx.fillRect(bx-84,by+5,168*(1-t),3);
      ctx.textAlign = "center";
      ctx.font = "bold 15px Arial";
      ctx.fillStyle = "white";
      ctx.fillText(s.name+" · "+(duration-s.age).toFixed(1)+" ש׳",bx,by-3);
    } else {
      const k = (s.age-duration)/0.55;
      ctx.globalAlpha = 1-k;
      ctx.fillStyle = s.fire ? "#ffb537" : "#ded7ca";
      for(let j=0;j<14;j++){
        ctx.beginPath();
        ctx.arc(cx+Math.cos(j*2.4)*k*35,cy+Math.sin(j*2.4)*k*20-(s.fire?40:10)*k, (s.fire?9:4)*(1-k),0,Math.PI*2);
        ctx.fill();
      }
    }
    ctx.restore();
  }
  return { reset, tick, draw };
}
const incoming = createThrows($("view"), V, cam, say, tone, loss => { hp = max(0, hp - loss); });
function clearIncidents() {
  incoming.reset();
  resetUnit();
  warning.hidden = true;
  guestLeft = flameLeft = burnGlow.intensity = 0;
  tires.visible = false;
}
function beginEvents() {
  clearIncidents();
  guestDelay = 4 + r() * 5;
  ignition = rush || wave === 2 || r() < 0.58 ? 20 + 6 * r() : Infinity;
}
function guestEvent() {
  guestDelay = Infinity;
  const pool = guestPools[crowdChoice];
  if (!remainingGuests.length) remainingGuests = pool.slice();
  const guest = pick(remainingGuests.filter((entry) => entry !== previousGuest));
  remainingGuests.splice(remainingGuests.indexOf(guest), 1);
  previousGuest = guest;
  guestLeft = 8;
  warning.hidden = false;
  $("face").className = guest.portrait;
  $("who").textContent = "התכונן! " + guest.title + "!";
  report(
    guest.title + " לצומת. קצב הצעדה עולה ב־25% לשמונה שניות",
    "אירוע חריג",
  );
  tone(540, 0.16, 0.075);
}
function ignited() {
  ignition = Infinity;
  let center = people.filter(
    (p) => abs(p.x) < 3 && p.z > -9 && p.z < 12 && p.state !== "Leaving",
  );
  if (!center.length) return;
  let near = pick(center);
  tires.position.set(clamp(near.x, -1.55, 1.55), 0, near.z + 1.3);
  if (hypot(tires.position.x - base.x, tires.position.z - base.z) < 4)
    tires.position.z -= 5;
  tires.visible = true;
  flameLeft = 16;
  soaked = 0;
  say("צמיגים בוערים · כוונו מים לבסיס האש", 3);
  report(
    "מפגינים הבעירו צמיגים במרכז הכביש. כיבוי מהיר יזכה ב־450 נקודות",
    "חריג",
  );
}
function douse(dt, x, z, wide) {
  if (
    !flameLeft ||
    hypot(x - tires.position.x, z - tires.position.z) > (wide ? 3.5 : 2.35)
  )
    return;
  soaked += dt * (wide ? 0.75 : 1);
  if (soaked >= 1.2) {
    score += 450;
    flameLeft = burnGlow.intensity = 0;
    tires.visible = false;
    say("האש כובתה · 450 נקודות", 2);
    report("האש כובתה והציר נפתח מחדש", "מהשטח");
  }
}
function eventStep(dt) {
  incoming.tick(dt, people, base, wave, time, vehicle().damage || 1);
  unitStep(dt);
  if ((guestDelay -= dt) <= 0) guestEvent();
  if (guestLeft) {
    guestLeft = max(0, guestLeft - dt);
    warning.hidden = !guestLeft;
    $("boostTime").textContent = Math.ceil(guestLeft) + " ש׳";
  }
  if ((ignition -= dt) <= 0) ignited();
  if (!flameLeft) return;
  flameLeft = max(0, flameLeft - dt);
  if (!flameLeft) {
    tires.visible = false;
    burnGlow.intensity = 0;
    report("האש דעכה. הכביש שוב פנוי");
    return;
  }
  const intensity = 1 - soaked * 0.63;
  burnGlow.intensity = (15 + sin(elapsed * 17) * 3) * intensity;
  flames.forEach((o, i) => {
    o.scale.y =
      (1.5 + sin(elapsed * 14 + i) * 0.48 - (i % 4) * 0.2) * intensity;
    o.position.y = 0.36 + o.scale.y * 0.48;
    o.rotation.z = sin(i + elapsed * 12) * 0.24;
  });
  plumes.forEach((o, i) => {
    let t = (elapsed * 0.59 + i * 0.11) % 1;
    o.position.set(
      i < 4 ? (i - 1.5) * 0.65 : sin(i * 2) + 0.77 * t,
      i < 4 ? 0.9 : 1 + 3.6 * t,
      cos(i) * 0.45,
    );
    o.scale.setScalar(i < 4 ? 3.1 : 2.3 + t * 2.6);
    o.material.opacity = (i < 4 ? 0.5 : 0.72 * (1 - t)) * intensity;
  });
}
