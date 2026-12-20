// Hand-set fabric palettes. Each row pairs a garment cut, shirts, jeans and trim.
const outfits = [
  [
    "tshirt",
    [0x8d4744, 0xd0cab5, 0x416970, 0xe4e4db, 0x242329],
    [0x29445b, 0x40516c, 0x383537],
    0x77736b,
  ],
  [
    "denim",
    [0x49647e, 0x34465c, 0x627788, 0x364752],
    [0x242632, 0x514d49, 0x242020],
    0xb1b0ac,
  ],
  [
    "field",
    [0x636647, 0x4d523a, 0x7b6950, 0x3b5149],
    [0x32313a, 0x465973, 0x453b36],
    0x373a2e,
  ],
  [
    "tee",
    [0xf1e8ce, 0xa59675, 0x68464b, 0x3d4a59, 0x343439],
    [0x303345, 0x272728, 0x56657d],
    0xb5a98c,
  ],
  [
    "sweater",
    [0x844c49, 0x463541, 0x818290, 0x202531, 0xa9a69a],
    [0x314055, 0x223041, 0x403738],
    0x332d30,
  ],
  [
    "sports",
    [0xd8dcde, 0xe1e4e0, 0x31506c, 0x242b2f],
    [0x303847, 0x28282c, 0x373634],
    0x767e81,
  ],
  [
    "stripes",
    [0xc6c8bf, 0xbdb8a5, 0x998f8c, 0xe0dbca],
    [0x3d4253, 0x363032],
    0x353b46,
  ],
];
function wardrobe() {
  const [cut, tops, bottoms, trim] = pick(outfits);
  const slim = r() < 0.43,
    baseHair = r();
  return {
    slim,
    hip: slim ? 1.07 : 1,
    headSize: 0.93 + r() * 0.12,
    hairLength: 0.72 + r() * 0.63,
    hairVolume: 0.86 + r() * 0.32,
    hat: r() < 0.12,
    long: slim ? baseHair < 0.55 : baseHair < 0.064,
    bun: slim && baseHair > 0.65 && baseHair < 0.84,
    shades: r() < 0.25,
    facialHair: !slim && r() < 0.36,
    shoe: pick([0xcfcbbd, 0x292729, 0x412c24, 0x242024, 0x333a42, 0x191823]),
    cut,
    top: pick(tops),
    jeans: pick(bottoms),
    trim,
    hair: pick([
      0x51372b, 0x19191c, 0x7d4936, 0x967946, 0x353139, 0x9a988d, 0x231f1f,
    ]),
    cap: pick([0x302922, 0x304467, 0x97645a, 0xb0aa86, 0x483a3f]),
    bag:
      r() < 0.23 ? pick([0x302925, 0x524533, 0x2c353c, 0x474d35, 0x432f33]) : 0,
    short: cut === "sports" && r() < 0.45,
    stride: 0.88 + r() * 0.21,
    sleeve: ["denim", "field", "sweater"].includes(cut),
  };
}
function tailor(p, hip, pitch, b, near) {
  const { w, h, cut, trim, bag } = p,
    c = cos(b),
    s = sin(b);
  function patch(col, side, y, front, width, height, depth, rz = 0) {
    let f = front * w + y * h * sin(pitch);
    put(
      extras,
      col,
      p.x + c * side * w + s * f,
      (hip + y) * h,
      p.z - s * side * w + c * f,
      width * w,
      height * h,
      depth * w,
      pitch,
      b,
      rz,
    );
  }
  if (cut === "denim" || cut === "field") {
    const lining = cut === "denim" ? 0xd7d4bf : 0x282922;
    patch(lining, 0, 0.316, 0.127, 0.073, 0.36, 0.019);
    patch(lining, 0, 0.089, 0.131, 0.073, 0.107, 0.018);
    if (near)
      for (let i = -1; i <= 1; i += 2)
        patch(trim, i * 0.053, 0.432, 0.122, 0.027, 0.164, 0.023, -i * 0.2);
    patch(trim, -0.096, 0.319, 0.111, 0.073, 0.082, 0.021);
  } else if (cut === "stripes") {
    for (let i = 0; i < 4; i++)
      patch(
        trim,
        0,
        0.162 + 0.065 * i,
        0.009,
        0.245 + 0.012 * i,
        0.023,
        0.207 + 0.015 * i,
      );
  } else if (cut === "tee" && near)
    patch(trim, 0.073, 0.333, 0.115, 0.066, 0.065, 0.018);
  else if (cut === "sports" && near)
    patch(trim, 0, 0.326, 0.122, 0.129, 0.059, 0.019);
  if (near) patch(trim, 0.069, 0.027, 0.132, 0.045, 0.026, 0.014);
  if (bag) {
    patch(bag, 0, 0.263, -0.166, 0.268, 0.378, 0.14);
    patch(0x272527, 0, 0.179, -0.233, 0.227, 0.146, 0.048);
    for (const k of [-1, 1])
      patch(bag, k * 0.117, 0.372, 0.095, 0.034, 0.248, 0.04, k * 0.039);
  }
}
