// Six-wheel carrier, nose points towards local -Z.
const truck = group(),
  body = group(truck),
  shell = group(body),
  P = (...a) => part(shell, ...a),
  police = label("משטרה", "#144695", "white", 91),
  wheels = [],
  lights = [];
truck.scale.setScalar(truckSize);
shadow(truck, 0, 0, 5.8, 10);
P(black, 0, 0.85, 0, 2.48, 0.56, 6.9, round);
P(white, 0, 1.98, -2.18, 2.72, 2.13, 2.52, round);
P(white, 0, 2.03, 1.25, 2.65, 2.28, 4.28, round);
P(blue, 0, 1.76, 0, 2.743, 0.61, 6.77);
P(black, 0, 2.53, -3.41, 2.48, 0.93, 0.18, round, -0.14);
P(glass, 0, 2.55, -3.46, 2.31, 0.72, 0.15, round, -0.14);
P(white, 0, 3.06, -2.24, 2.86, 0.17, 2.66, round);
P(black, 0, 0.73, -3.58, 2.95, 0.57, 0.44, round);
P(black, 0, 1.31, -3.49, 1.53, 0.7, 0.13);
for (let i = 0; i < 7; i++)
  P(steel, 0, 1.02 + i * 0.092, -3.57, 1.43, 0.041, 0.035);
P(police, 0, 1.88, -3.59, 2.32, 0.42, 1, plane, 0, PI);
P(police, 0, 1.79, 3.41, 2.26, 0.52, 1, plane);
P(
  label("07", "#f3f4ef", "#183656"),
  0,
  3.19,
  1.16,
  1.45,
  1.14,
  1,
  plane,
  -PI / 2,
);
P(steel, 0, 2.55, -3.56, 0.1, 0.92, 0.06);
const lamp = new T.MeshBasicMaterial({ color: 0xfff4be });
for (let s of [-1, 1]) {
  P(police, s * 1.38, 1.75, 1.24, 2.51, 0.58, 1, plane, 0, (s * PI) / 2);
  P(
    label("07", "#164892"),
    s * 1.38,
    1.76,
    -2.18,
    1,
    0.5,
    1,
    plane,
    0,
    (s * PI) / 2,
  );
  P(glass, s * 1.343, 2.55, -2.36, 0.1, 0.75, 1.49, round);
  P(black, s * 1.54, 2.8, -2.99, 0.49, 0.07, 0.08);
  P(black, s * 1.78, 2.52, -2.99, 0.26, 0.6, 0.22, round);
  P(black, s * 1.38, 2.1, -1.68, 0.06, 0.09, 0.36);
  P(steel, s * 0.97, 3.72, -1.3, 0.035, 1.46, 0.035, tube);
  P(black, s * 1.08, 1.27, -3.46, 0.56, 0.46, 0.2, round);
  P(lamp, s * 1.08, 1.3, -3.58, 0.43, 0.23, 0.12, round);
  P(orange, s * 1.1, 1.08, -3.58, 0.35, 0.08, 0.08);
  P(0xff2424, s * 1.05, 1.23, 3.4, 0.35, 0.22, 0.12);
  P(steel, s * 0.83, 1.01, -3.83, 0.14, 0.92, 0.14, tube);
  P(steel, 0, 1.4, -3.83, 2.86, 0.12, 0.12);
  P(steel, s * 1.09, 3.25, 1.26, 0.09, 0.12, 4.22);
  P(black, s * 1.34, 1.13, 1, 0.15, 0.17, 4.4);
  for (let i = 0; i < 9; i++) {
    P(steel, s * 1.33, 2.62, 2.51 + i * 0.075, 0.055, 0.43, 0.032);
    P(steel, s * 0.9, 1.15 + i * 0.25, 3.51, 0.46, 0.047, 0.08);
  }
  for (let a of [0.69, 1.11]) P(steel, s * a, 2.17, 3.5, 0.056, 2.48, 0.07);
  for (let i = 0; i < 48; i++)
    P(
      0x807a71,
      s * 1.337,
      1.23 + r() * 0.2,
      r() * 3.8 - 0.65,
      0.012,
      r() * 0.065,
      r() * 0.08,
    );
  for (let z of [-2.38, 1.03, 2.52]) {
    let pivot = group(truck, s * 1.23, 0.58, z),
      wheel = group(pivot);
    wheels.push({ pivot, wheel, z });
    for (let [c, d, x] of [
      [0x101623, 1.18, 0],
      [steel, 0.76, 0.24],
      [black, 0.55, 0.27],
      [0x94a3ac, 0.36, 0.3],
    ])
      part(
        wheel,
        c,
        s * x,
        0,
        0,
        d,
        0.46 - abs(x) * 1.35,
        d,
        tube,
        0,
        0,
        PI / 2,
      );
    for (let i = 0; i < 8; i++)
      part(
        wheel,
        white,
        s * 0.344,
        0.25 * sin((i * PI) / 4),
        0.25 * cos((i * PI) / 4),
        0.072,
        0.072,
        0.072,
        ball,
      );
    batch(wheel);
  }
  for (let z of [-2.94, 2.94]) {
    let color = s === 1 ? 0x0055ff : 0xff122a,
      m = new T.MeshBasicMaterial({ color }),
      flash = part(body, m, s * 0.89, 3.29, z, 0.78, 0.22, 0.38, round),
      sprite = new T.Sprite(
        new T.SpriteMaterial({
          map: glow,
          color,
          blending: T.AdditiveBlending,
          depthWrite: false,
        }),
      );
    flash.add(sprite);
    sprite.scale.set(4, 13, 1);
    let light = new T.PointLight(color, 3, 8);
    light.position.set(s * 1, 3.54, z);
    body.add(light);
    lights.push({ m, color, sprite, s, light });
  }
}
const gun = group(body, 0, 3.3, -0.87),
  barrel = group(gun, 0, 0.62, 0);
part(gun, black, 0, 0, 0, 1.32, 0.31, 1.32, tube);
part(gun, blue, 0, 0.32, 0, 0.88, 0.61, 0.84, round);
part(barrel, steel, 0, 0, -0.74, 0.28, 2.25, 0.28, tube, PI / 2);
part(barrel, white, 0, 0, -0.39, 0.43, 1.23, 0.43, tube, PI / 2);
part(barrel, black, 0, 0, -1.85, 0.36, 0.45, 0.36, tube, PI / 2);
part(barrel, orange, 0, 0, -1.72, 0.39, 0.12, 0.39, tube, PI / 2);
// Tactical details, hatch, hose spools and beams
const fittings = group(body),
  D = (...args) => part(fittings, ...args);
D(black, 0, 3.185, 2.49, 1.23, 0.15, 1.23, tube);
D(0x596979, 0, 3.27, 2.49, 1.05, 0.1, 1.05, tube);
D(black, 0, 3.345, 2.49, 0.31, 0.108, 0.1);
D(steel, 0, 3.195, -2.31, 1, 0.22, 0.73, round);
for (let i = -3; i <= 3; i++) D(black, i * 0.118, 3.31, -2.31, 0.06, 0.02, 0.5);
for (let s of [-1, 1]) {
  D(black, s * 0.86, 3.21, 0.91, 0.12, 0.12, 2.71, tube, PI / 2);
  for (let j = 0; j < 8; j++)
    D(steel, s * 1.11, 3.25, -0.6 + j * 0.54, 0.1, 0.23, 0.052);
  D(steel, s * 1.26, 3.33, 1.23, 0.074, 0.074, 4.12);
  D(lit(0xe73918), s * 1.09, 1.24, 3.47, 0.32, 0.14, 0.08);
  let o = poolLight(
    truck,
    s * 1.06,
    -8.14,
    4.7,
    9.23,
    0xffe8b2,
    0.48,
    0.087,
    0,
    headlight,
  );
  flare(truck, s * 1.06, 1.27, -3.76, 2.68, 0xffe7ac, 0.64);
  let f = poolLight(
    truck,
    s * 1.88,
    0,
    8.1,
    13,
    s === 1 ? 0x073aff : 0xff132f,
    0.27,
    0.093,
  );
  for (let l of lights) if (l.s === s) l.spill = f;
}
batch(fittings);
