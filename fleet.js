// A separate batched body for each loadout. Wheels, aiming and lights remain live.
const fleetNames = ["ברק", "נחשול", "רעם", "להבה"],
  fleetColors = ["#76beff", "#2fead4", "#d0d9ec", "#ffce34"],
  shells = [shell];
let skin = 0;
for (let i = 1; i < 4; i++) {
  const g = shell.clone(),
    paint = [0, 0x103650, 0x111419, 0xffd000][i],
    stripe = [0, 0x13decf, 0x34383f, 0x202630][i];
  const plate = label(["", "12", "24", "36"][i], "#132639"),
    unit = label("משטרה", "#172639");
  body.add(g);
  shells.push(g);
  for (const o of g.children) {
    if (o.material === mat(white)) o.material = mat(paint);
    else if (o.material === mat(blue)) o.material = mat(stripe);
    else if (o.material.map) o.material = o.material === police ? unit : plate;
  }
  const add = (...a) => part(g, ...a);
  for (const s of [-1, 1]) {
    add(
      lit(i === 1 ? stripe : 0xfff4da),
      s * 1.383,
      2.08,
      0,
      0.035,
      0.063,
      6.71,
    );
    if (i === 1) {
      add(0x237d90, s * 0.86, 3.47, 1.54, 0.73, 3.32, 0.73, tube, PI / 2);
      for (let z of [0.01, 0.53, 2.5, 3.09])
        add(
          z === 0.53 || z === 2.5 ? steel : stripe,
          s * 0.86,
          3.47,
          z,
          0.79,
          0.12,
          0.79,
          tube,
          PI / 2,
        );
      add(stripe, s * 1.38, 2.94, 1.2, 0.08, 0.12, 4.17);
      for (let j = 0; j < 5; j++)
        add(
          0x081827,
          s * 1.365,
          2.56,
          0.16 + j * 0.41,
          0.09,
          0.48,
          0.17,
          box,
          -0.39,
        );
    } else if (i === 2) {
      add(black, s * 1.44, 1.39, 1.22, 0.25, 0.15, 4.41);
      add(black, s * 1.39, 2.91, 1.04, 0.24, 0.19, 4.08);
      for (let j = 0; j < 6; j++)
        add(
          0x292d35,
          s * 1.42,
          2.47,
          -0.53 + j * 0.55,
          0.18,
          0.74,
          0.15,
          box,
          -0.39,
        );
      add(
        black,
        s * 0.77,
        0.74,
        -4.04,
        1.62,
        0.92,
        0.2,
        round,
        0.13,
        -s * 0.23,
      );
      for (let j = 0; j < 4; j++)
        add(
          0x555b62,
          s * (0.21 + j * 0.36),
          0.74,
          -4.22 + j * 0.085,
          0.175,
          0.78,
          0.03,
          box,
          0.12,
          -s * 0.23,
          -s * 0.47,
        );
      for (let j = 0; j < 3; j++)
        add(black, s * 0.65, 2.26 + j * 0.245, -3.64, 1.21, 0.045, 0.09);
      add(black, s * 1.21, 3.46, 1.23, 0.18, 0.4, 4.24);
    } else {
      add(0x242a39, s * 1.34, 2.72, 1.27, 0.31, 0.94, 4.14, round);
      for (let j = 0; j < 4; j++) {
        add(paint, s * 1.51, 2.74, -0.31 + j * 1.04, 0.11, 0.72, 0.91, round);
        add(white, s * 1.573, 2.65, -0.31 + j * 1.04, 0.025, 0.12, 0.91);
      }
      add(0x282c39, s * 1.38, 1.22, -2.25, 0.29, 0.37, 2.42, round);
      add(black, s * 1.46, 0.84, -3.72, 0.4, 1.01, 0.52, round);
      add(white, s * 0.83, 3.24, -2.32, 0.24, 0.03, 1.31);
      for (let j = 0; j < 3; j++)
        add(lamp, s * (0.55 + j * 0.27), 3.25, -3.39, 0.21, 0.17, 0.18, round);
    }
  }
  if (i === 3) {
    add(0x3a3930, 0, 3.6, 1.52, 2.35, 0.92, 3.4, round);
    for (let z of [0.12, 1.5, 2.89])
      add(paint, 0, 3.62, z, 2.4, 0.95, 0.18, round);
    for (let x of [-0.55, 0.55]) add(steel, x, 4.1, 1.58, 0.12, 0.09, 3.05);
  }
  batch(g);
  g.visible = false;
}
batch(shell);
const twins = group(barrel);
for (const s of [-1, 1]) {
  part(twins, 0xffd000, s * 0.29, 0, -1.05, 0.27, 1.98, 0.27, tube, PI / 2);
  part(twins, black, s * 0.29, 0, -1.94, 0.33, 0.39, 0.33, tube, PI / 2);
}
twins.visible = false;
function setSkin(id) {
  skin = id;
  shells.forEach((o, j) => (o.visible = j === id));
  twins.visible = id === 3;
}
// Bonuses are independent of the upgrades bought between waves.
const profiles = [
  {
    title: "תגובה מהירה",
    benefit: "תאוצה גבוהה ב־30% וקירור מהיר ב־25%",
    acceleration: 1.3,
    cooling: 1.25,
  },
  { title: "מכל מוגדל", benefit: "50% יותר מים בכל מילוי", capacity: 1.5 },
  {
    title: "מיגון וכריזה",
    benefit: "40% פחות נזק מכל פגיעה. טווח הכריזה גדל ב־50% והיא משפיעה על עד 60 איש",
    damage: 0.6,
    radio: 1.5,
  },
  {
    title: "כיסוי משולש",
    benefit: "שלושה זרמים בו־זמנית בצריכת מים גבוהה ב־60%",
    jets: 3,
    cost: 1.6,
  },
];
const vehicle = () => profiles[skin];
// Visible upgrade stripes on roof corners and side panels retain the chosen model.
const gradeBars = Array.from({ length: 4 }, (_, n) => {
  const g = group(body);
  for (const sign of [-1, 1]) {
    part(
      g,
      lit(0x8aeaff),
      sign * 1.035,
      3.16,
      -2.86 + 0.19 * n,
      0.49,
      0.025,
      0.105,
      box,
      0,
      sign * 0.18,
    );
    part(
      g,
      lit(0x8aeaff),
      sign * 1.39,
      1.83,
      -1.48 + 0.149 * n,
      0.03,
      0.39,
      0.078,
      box,
      -0.24,
    );
  }
  g.visible = false;
  return g;
});
function showLevel(v) {
  gradeBars.forEach((g, i) => (g.visible = i < min(4, v)));
}
