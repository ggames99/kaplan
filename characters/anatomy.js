// Each profile contains [height, lateral radius, depth radius, offset, shading].
// The indexed mesh shares normals at the seam. Each body part is instanced.
// Keep the same poses, colors, animation and head count at both detail levels.
const bodyProfiles = [];
let compactBodies = false;
function updateBodyDetail() {
  const compact = quality < 0.7 && dist >= 19 && mode !== "studio";
  if (compact === compactBodies) return;
  compactBodies = compact;
  for (const { mesh, full, light } of bodyProfiles) {
    mesh.geometry = compact ? light : full;
    mesh.boundingSphere = null;
  }
}
function sculpt(rows, n = 9, cap = 2 * maxCrowd) {
  const full = bodyGeometry(rows, n);
  const profile =
    rows.length <= 3
      ? rows
      : [rows[0], rows[Math.floor(rows.length / 2)], rows.at(-1)];
  const light = bodyGeometry(profile, n >= 10 ? 6 : 4);
  const mesh = pool(
    full,
    new T.MeshLambertMaterial({ vertexColors: true }),
    cap,
  );
  bodyProfiles.push({ mesh, full, light });
  return mesh;
}
function bodyGeometry(rows, n) {
  const pos = [],
    rgb = [],
    idx = [];
  rows.forEach(([y, rx, rz, z = 0, ao = 1], j) => {
    for (let i = 0; i < n; i++) {
      const a = (i * 2 * PI) / n,
        l = j * n + i,
        k = j * n + ((i + 1) % n);
      pos.push(sin(a) * rx, y, cos(a) * rz + z);
      rgb.push(ao, ao, ao);
      if (j) idx.push(l - n, k - n, l, k - n, k, l);
    }
  });
  const end = (rows.length - 1) * n;
  for (let i = 1; i < n - 1; i++)
    idx.push(0, i + 1, i, end, end + i, end + i + 1);
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new T.Float32BufferAttribute(rgb, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
const makeChest = (slim) =>
  sculpt(
    [
      [-0.028, 0.171, 0.143, 0, 0.6],
      [0.024, 0.174, 0.14, 0, 0.92],
      [0.084, 0.165, 0.125, 0, 0.85],
      [0.15, slim ? 0.128 : 0.146, 0.101, 0, 0.96],
      [0.269, 0.15, 0.11, 0.003, 0.86],
      [0.37, slim ? 0.165 : 0.182, 0.126, slim ? 0.017 : 0.009, 1],
      [0.436, slim ? 0.172 : 0.196, 0.113, 0, 0.95],
      [0.486, slim ? 0.165 : 0.186, 0.096, 0, 1.06],
      [0.531, 0.094, 0.084, 0.001, 0.7],
      [0.537, 0.07, 0.071, 0.004, 0.48],
    ],
    10,
    maxCrowd,
  );
const trunk = [makeChest(0), makeChest(1)];
const pelvis = sculpt(
  [
    [-0.09, 0.135, 0.089, 0, 0.62],
    [0.023, 0.151, 0.112, -0.005, 0.75],
    [0.09, 0.133, 0.096, 0, 0.55],
  ],
  8,
  maxCrowd,
);
const skull = sculpt(
  [
    [-0.121, 0.026, 0.038, 0.043, 0.76],
    [-0.098, 0.057, 0.061, 0.022, 0.85],
    [-0.058, 0.08, 0.088, 0.002, 1],
    [-0.019, 0.087, 0.1, 0.001, 0.95],
    [0.023, 0.09, 0.105, -0.004, 0.89],
    [0.075, 0.083, 0.096, -0.008, 1],
    [0.11, 0.064, 0.071, -0.005, 0.94],
    [0.13, 0.032, 0.039, -0.005, 1],
  ],
  12,
  maxCrowd,
);
const haircut = sculpt(
  [
    [-0.063, 0.063, 0.046, -0.056, 0.48],
    [-0.024, 0.092, 0.066, -0.049, 0.72],
    [0.039, 0.099, 0.107, -0.004, 0.72],
    [0.079, 0.094, 0.108, -0.008, 0.91],
    [0.116, 0.078, 0.087, -0.005, 1.14],
    [0.145, 0.036, 0.042, -0.012, 1.02],
  ],
  10,
  maxCrowd,
);
const longerHair = sculpt(
  [
    [-0.291, 0.121, 0.065, -0.094, 0.71],
    [-0.22, 0.123, 0.093, -0.086, 0.9],
    [-0.131, 0.107, 0.104, -0.06, 0.61],
    [-0.022, 0.105, 0.091, -0.04, 0.9],
    [0.061, 0.091, 0.093, -0.017, 1],
  ],
  9,
  maxCrowd,
);
const collar = sculpt(
  [
    [0, 0.092, 0.076, 0, 0.61],
    [0.008, 0.088, 0.079, 0, 0.73],
    [0.026, 0.075, 0.069, 0, 0.99],
  ],
  10,
  maxCrowd,
);
const outsole = sculpt(
  [
    [-0.006, 0.059, 0.144, 0.05, 0.4],
    [0.009, 0.059, 0.145, 0.05, 1],
  ],
  8,
);
const cuff = sculpt(
  [
    [0, 0.052, 0.055, 0, 0.76],
    [0.027, 0.053, 0.056, 0, 0.93],
  ],
  7,
);
const beard = sculpt(
  [
    [-0.137, 0.033, 0.034, 0.036, 0.73],
    [-0.105, 0.066, 0.064, 0.026, 0.96],
    [-0.076, 0.077, 0.079, 0.014, 0.85],
    [-0.055, 0.079, 0.037, 0.015, 0.68],
  ],
  9,
  maxCrowd,
);
const thigh = sculpt(
  [
    [0, 0.063, 0.068, 0, 0.75],
    [0.12, 0.065, 0.071, 0.004, 0.96],
    [0.36, 0.069, 0.078, 0.003, 0.85],
    [0.79, 0.081, 0.094, -0.004, 0.96],
    [1.02, 0.078, 0.086, -0.012, 0.6],
  ],
  7,
);
const shin = sculpt(
  [
    [-0.019, 0.057, 0.061, 0.002, 0.58],
    [0.042, 0.064, 0.072, 0.003, 0.89],
    [0.112, 0.056, 0.064, 0.005, 0.69],
    [0.57, 0.064, 0.081, -0.012, 0.92],
    [0.79, 0.067, 0.082, -0.014, 0.94],
    [1.012, 0.066, 0.072, 0.005, 0.83],
    [1.08, 0.058, 0.051, 0.007, 0.78],
  ],
  7,
);
const shoes = sculpt(
  [
    [-0.05, 0.057, 0.143, 0.05, 0.44],
    [-0.024, 0.058, 0.146, 0.051, 0.75],
    [0.008, 0.054, 0.134, 0.05, 0.98],
    [0.051, 0.052, 0.079, -0.003, 0.91],
    [0.079, 0.047, 0.061, -0.009, 0.71],
  ],
  8,
);
const upperArm = sculpt(
  [
    [-0.021, 0.042, 0.051, 0, 0.79],
    [0.22, 0.056, 0.06, 0, 0.94],
    [0.59, 0.065, 0.07, 0, 0.98],
    [0.94, 0.066, 0.069, 0.001, 1.05],
    [1.115, 0.054, 0.045, 0, 0.88],
  ],
  7,
);
const foreArm = sculpt(
  [
    [-0.007, 0.034, 0.031, 0, 0.95],
    [0.29, 0.039, 0.038, 0, 0.9],
    [0.71, 0.053, 0.052, 0, 1],
    [0.94, 0.05, 0.053, 0, 0.93],
    [1.085, 0.043, 0.047, 0, 0.74],
  ],
  7,
);
const palms = sculpt(
  [
    [-0.117, 0.023, 0.027, 0.006, 0.75],
    [-0.067, 0.031, 0.045, 0.009, 1],
    [-0.009, 0.034, 0.041, 0.004, 0.9],
    [0.021, 0.029, 0.027],
  ],
  6,
);
const bits = pool(new T.SphereGeometry(0.5, 7, 5), undefined, 20 * maxCrowd);
bodyProfiles.push({
  mesh: bits,
  full: bits.geometry,
  light: new T.IcosahedronGeometry(0.5, 0),
});
const extras = pool(box, undefined, 18 * maxCrowd),
  spots = pool(plane, shade, 3 * maxCrowd);
for (const m of [bits, extras, palms, beard, foreArm, shoes])
  m.castShadow = false;
function person(p) {
  const {
    x,
    z,
    h,
    w,
    step: t,
    angle: b,
    skin,
    style,
    top,
    jeans,
    motion: pace,
  } = p;
  const running = p.state === "Leaving" || p.state === "Scattering",
    raising = p.state === "Protesting",
    cover = p.state === "Retreating" || p.state === "Stunned";
  const held = p.sign || p.flag;
  const s = sin(b),
    c = cos(b),
    near = mode === "studio" || (mode !== "map" && dist < 17),
    close = mode === "studio" || dist < 9;
  const bob =
    (0.013 - 0.021 * cos(2 * t)) * pace +
    (1 - pace) * (0.002 * cos(t * 1.13) + 0.046);
  const hip = 0.91 + bob,
    roll = 0.012 * cos(t) * pace,
    pitch =
      p.state === "Retreating"
        ? 0.1 - 0.24 * min(1, hypot(p.vx, p.vz) / 3)
        : cover
          ? 0.21
          : running
            ? 0.18
            : 0.047 + sin(t) * 0.018 * pace;
  const lean = 0.53 * sin(pitch),
    offsetX = x + lean * h * s,
    offsetZ = z + lean * h * c;
  const twist = b + 0.095 * pace * cos(t);
  put(spots, null, x, 0.051, z, 1.13, 0.94, 1, -PI / 2);
  put(pelvis, jeans, x, hip * h, z, p.hip * w, h, w, 0, b);
  put(trunk[+p.slim], top, x, hip * h, z, w, h, w, pitch, twist, roll);
  if (near || p.bag || p.cut === "denim" || p.cut === "stripes")
    tailor(p, hip, pitch, twist, near);
  put(
    bits,
    skin,
    offsetX,
    (hip + 0.554) * h,
    offsetZ,
    0.117 * w,
    0.192 * h,
    0.119 * w,
    0,
    b,
  );
  const face =
    b + 0.22 * sin(0.49 * t + style * 31) + 0.13 * cos(0.34 * t + style * 10);
  const ds = sin(face),
    dc = cos(face);
  const hx = offsetX + ds * 0.035,
    hy = (hip + 0.687 + 0.0027 * sin(t * 0.8)) * h,
    hz = offsetZ + dc * 0.035;
  const size = p.headSize;
  function facial(
    o,
    color,
    lateral,
    up,
    forward,
    width,
    height,
    depth,
    a = 0,
    turn = 0,
  ) {
    put(
      o,
      color,
      hx + (dc * lateral + ds * forward) * size,
      hy + up * size,
      hz + (dc * forward - ds * lateral) * size,
      width * size,
      height * size,
      depth * size,
      a,
      face,
      turn,
    );
  }
  facial(skull, skin, 0, 0, 0, 1, 1, 1);
  if (style > 0.048)
    facial(
      haircut,
      p.hair,
      0,
      0.012,
      -0.004,
      1.024,
      p.hat || style < 0.28 ? 1.01 : max(1.005, p.hairVolume),
      1.024,
    );
  if (p.long) {
    facial(longerHair, p.hair, 0, 0.005, -0.005, 1, p.hairLength, 1, -0.08);
    if (near)
      for (const k of [-1, 1])
        facial(
          bits,
          p.hair,
          k * 0.083,
          -0.083,
          0.013,
          0.069,
          0.332 * p.hairLength,
          0.097,
          0.045,
          k * 0.11,
        );
  }
  if (near && style > 0.048 && !p.hat) {
    facial(bits, p.hair, 0.021, 0.087, 0.035, 0.157, 0.099, 0.143, 0.01, -0.17);
    for (const k of [-1, 1])
      facial(bits, p.hair, 0.078 * k, 0.024, 0.001, 0.044, 0.112, 0.107);
  }
  if (p.bun) facial(bits, p.hair, 0, 0.07, -0.112, 0.124, 0.136, 0.143);
  if (p.facialHair) facial(beard, p.hair, 0, 0, 0.004, 1, 1, 1);
  if (p.hat) {
    facial(bits, p.cap, 0, 0.095, -0.006, 0.236, 0.179, 0.267);
    facial(bits, p.cap, 0, 0.055, 0.098, 0.199, 0.024, 0.184, 0.1);
  }
  if (near) {
    put(
      collar,
      top,
      offsetX,
      (hip + 0.508) * h,
      offsetZ,
      w,
      h,
      w,
      pitch,
      twist,
    );
    facial(bits, skin, 0, -0.035, 0.1, 0.033, 0.057, 0.044, -0.25);
    for (const k of [-1, 1]) {
      facial(bits, skin, 0.085 * k, -0.03, -0.001, 0.026, 0.059, 0.032);
      if (p.shades) {
        facial(bits, 0x171a20, 0.04 * k, -0.017, 0.096, 0.078, 0.052, 0.027);
        facial(extras, 0x282124, 0.086 * k, -0.004, 0.036, 0.011, 0.011, 0.115);
      } else if (close) {
        facial(extras, 0x39261d, 0.037 * k, -0.015, 0.092, 0.022, 0.009, 0.012);
        facial(
          extras,
          p.hair,
          0.036 * k,
          0.002,
          0.092,
          0.041,
          0.009,
          0.014,
          0,
          k * 0.083,
        );
      }
    }
    if (p.shades)
      facial(extras, 0x25252b, 0, -0.008, 0.104, 0.052, 0.009, 0.012);
    if (close) facial(extras, 0x764438, 0, -0.072, 0.092, 0.047, 0.007, 0.012);
  }
  for (const k of [-1, 1]) {
    // Keep one foot planted and solve the hip, knee, ankle triangle.
    const u = (t / (2 * PI) + (k < 0 ? 0.5 : 0)) % 1,
      phase = u * 2 - 1,
      flight = max(0, sin(phase * PI));
    const reach = (running ? 0.345 : 0.287) * p.stride;
    const toe =
      pace *
        (p.state === "Retreating" ? -1 : 1) *
        reach *
        (phase < 0 ? 1 - 4 * u : -cos(PI * phase)) +
      (1 - pace) * k * 0.045;
    const ankle = 0.059 + flight * pace * (running ? 0.195 : 0.1);
    const distance = hypot(hip - ankle, toe),
      line = atan2(toe, hip - ankle);
    const bend = Math.acos(clamp(distance / 0.905, 0, 1)),
      a = line + bend,
      f = line - bend,
      len = ((distance * 0.5) / cos(bend)) * h;
    const shift = k * (0.084 + 0.019 * (1 - pace)) * w;
    let X = x + c * shift,
      Z = z - s * shift;
    const ky = hip * h - len * cos(a),
      kf = len * sin(a),
      ft = toe * h;
    put(thigh, jeans, X + s * kf, ky, Z + c * kf, w, len, w, -a, b);
    put(
      shin,
      p.short ? skin : jeans,
      X + s * ft,
      ankle * h,
      Z + c * ft,
      p.short ? w * 0.78 : w,
      len,
      p.short ? w * 0.8 : w,
      -f,
      b,
    );
    put(
      shoes,
      p.shoe,
      X + s * ft,
      ankle * h,
      Z + c * ft,
      w,
      h,
      w,
      flight * pace * 0.32,
      b,
    );
    if (near) {
      put(
        outsole,
        p.shoe === 0xcfcbbd ? 0xb6b7b4 : 0x1d1a1b,
        X + s * ft,
        (ankle - 0.052) * h,
        Z + c * ft,
        w,
        h,
        w,
        flight * pace * 0.32,
        b,
      );
      put(
        spots,
        null,
        X + s * ft + s * 0.045,
        0.054,
        Z + c * ft + c * 0.045,
        0.34,
        0.52,
        1,
        -PI / 2,
        b,
      );
    }
    const shout =
      mode === "studio" || mode === "home" ? Number(raising) : p.raise;
    const grip = k === 1 && held,
      salute = raising && (k === 1 || held || style > 0.52);
    const A = cover
      ? 1.12
      : grip
        ? 1.2 + shout * (1.36 + 0.24 * sin(t * 3))
        : salute
          ? 1.97 + 0.19 * sin(t)
          : -0.12 - k * cos(t) * pace * 0.45;
    const B = cover
      ? 3.23
      : grip
        ? 3.05 + shout * 0.1
        : salute
          ? 2.92 + 0.19 * cos(t)
          : A + (running ? 1.19 : 0.4) + 0.087 * sin(t + 0.6 * k);
    const spread = (p.slim ? 0.18 : 0.199) * w * k;
    X = offsetX + cos(twist) * spread;
    Z = offsetZ - sin(twist) * spread;
    const sy = (hip + 0.422 + k * roll) * h;
    const ex = X + 0.309 * h * s * sin(A),
      ez = Z + 0.309 * h * c * sin(A),
      ey = sy - 0.309 * h * cos(A);
    const wx = ex + 0.261 * h * s * sin(B),
      wz = ez + 0.261 * h * c * sin(B),
      wy = ey - 0.261 * h * cos(B);
    put(upperArm, top, ex, ey, ez, w, 0.309 * h, w, -A, b);
    if (near) {
      put(bits, top, X, sy, Z, 0.14 * w, 0.151 * h, 0.154 * w, 0, twist);
      if (p.sleeve) put(cuff, top, wx, wy, wz, 0.86 * w, h, 0.86 * w, -B, b);
      else put(cuff, top, ex, ey, ez, 0.97 * w, h, 0.97 * w, -A, b);
      put(
        bits,
        skin,
        wx + s * 0.045 * sin(B) - k * 0.021 * c,
        wy - 0.045 * cos(B),
        wz + c * 0.045 * sin(B) + k * 0.021 * s,
        0.04,
        0.065,
        0.037,
        -B,
        b,
      );
    }
    put(foreArm, p.sleeve ? top : skin, wx, wy, wz, w, 0.261 * h, w, -B, b);
    put(palms, skin, wx, wy, wz, w, h, w, -B, b);
    if (grip) {
      const X = wx + s * 0.032,
        Z = wz + c * 0.032,
        pole = wy + 0.06 * h;
      const turn = angle + 0.45 * sin(b - angle) + 0.16 * sin(t * 0.67);
      put(
        extras,
        p.flag ? 0xcbc7b4 : 0x91653b,
        X,
        pole + (p.flag ? 0.376 : 0.02),
        Z,
        0.034,
        p.flag ? 2.02 : 0.83,
        0.034,
        0,
        b,
      );
      if (p.sign)
        put(
          p.sign,
          null,
          X + sin(turn) * 0.024,
          pole + 0.685,
          Z + cos(turn) * 0.024,
          p.signWidth,
          0.544,
          1,
          0,
          turn,
          (0.046 + 0.11 * shout) * cos(t * (raising ? 2.3 : 0.72)),
        );
      else {
        const yaw = 0.52 + 0.2 * sin(t * 0.47 + style * 8);
        put(
          p.flag,
          null,
          X + 0.644 * cos(yaw),
          pole + 1.074,
          Z - 0.644 * sin(yaw),
          1.288,
          0.799,
          1,
          0,
          yaw,
        );
      }
    }
  }
}
