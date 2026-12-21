// The news feed follows the simulation clock and pauses with play.
let elapsed = 0,
  nextDispatch = 0,
  lastReport = 0,
  story = 0;
const nextRecoil = [0, 0, 0];
let crowdVolume = 0;
const editions = [
  "המשטרה מבקשת מהנהגים לבחור ציר חלופי. גם הציר החלופי ביקש ציר חלופי",
  "מארגני המחאה מחלקים שלטים למי ששכח למה הגיע",
  "הקיוסק בצומת מדווח על מחסור בקפה ועל עודף דעות",
  "נהג בקצה הפקק שואל אם זאת ההפגנה של אתמול",
  "העירייה בודקת אם אפשר לסמן נתיב מיוחד לשלטים",
  "השלט ״יש לי שלט״ זכה למחיאות כפיים משני צדי הכביש",
  "בעלי העסקים בקפלן מבקשים שההפסקה הבאה תהיה ליד הקופה",
];
function initDispatch() {
  elapsed = 0;
  story = 0;
  nextDispatch = 3.8;
  lastReport = -3;
  resetVoices();
  $("wire").replaceChildren();
  report("שתי קבוצות שוטרים התפרסו מאחורי קו החסימה", "שטח");
}
function clockText() {
  const t = 22 * 3600 + 17 * 60 + Math.floor(elapsed);
  return [Math.floor(t / 3600) % 24, Math.floor(t / 60) % 60, t % 60]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
}
function report(s, type = "דיווח") {
  headline = s;
  lastReport = elapsed;
  const feed = $("wire"),
    row = document.createElement("div");
  row.className = "dispatch" + (type === "חריג" || type === "אירוע חריג" ? " urgent" : "");
  const tag = document.createElement("em"),
    stamp = document.createElement("time"),
    copy = document.createElement("div");
  stamp.textContent = clockText();
  tag.textContent = type;
  copy.textContent = s;
  row.append(stamp, tag, copy);
  feed.append(row);
  if (feed.children.length > 5) feed.firstElementChild.remove();
  // Translate the strip by exactly the height of the arriving story.
  if (mode === "play" && feed.offsetWidth)
    feed.animate(
      [
        { transform: "translateY(" + row.offsetHeight + "px)" },
        { transform: "translateY(0)" },
      ],
      { duration: 510, easing: "cubic-bezier(.18,.68,.25,1)" },
    );
}
// Values are evaluated against the live headcount, equally in both scenarios.
const waterThreshold = (p, n) =>
  p.resistance * 0.5 * 0.3 * (n < 400 ? 0.85 : 1) * 0.7;
const marchRate = (n) => (n > 400 ? 0.8 : 1);
function dispatchTick(dt) {
  if (crowdChoice === "right" && elapsed < 7 && elapsed + dt >= 7)
    report(
      "המארגנים גינו קריאות לאלימות וביקשו מהקהל להוריד שלטים מסיתים",
      "מהשטח",
    );
  elapsed += dt;
  if (rallyLeft > 0 || elapsed < nextDispatch || elapsed - lastReport < 2.5)
    return;
  nextDispatch = elapsed + 4.45;
  const chanting = people.reduce((n, p) => n + (p.state === "Protesting"), 0);
  switch (story++ % 5) {
    case 0:
      if (chanting > 1) {
        report(chanting + " מפגינים עצרו את הצעדה ומניפים שלטים", "מהצומת");
        return;
      }
      break;
    case 1:
      report(
        people.length +
          " מפגינים נותרו בקפלן. " +
          (crossed
            ? crossed + " חצו את הקו מתחילת המשמרת"
            : "קו החסימה נשמר עד כה"),
        "תמונת מצב",
      );
      return;
    case 3:
      report(
        siren
          ? "הסירנה נשמעת ברחוב. חלק מהצועדים עוצרים"
          : water < 30
            ? "מכל המים כמעט ריק. צוות האספקה ממתין מאחורי הקו"
            : "בין סבבי הקריאות הקהל חוזר לצעוד לעבר המחסום",
        "שטח",
      );
      return;
  }
  report(nextHeadline(), "כתבנו בקפלן");
}
function pressure(dt, sx, sz, X, Z, L, wide, channel, fan) {
  const hits = [];
  for (const p of people) {
    const dx = p.x - X,
      dz = p.z - Z,
      d = dx * sx + dz * sz,
      k = dx * sz - dz * sx;
    if (
      d < max(1.8, L * (wide ? 0.52 : 0.61)) ||
      d > L + 1.25 ||
      abs(k) > (wide ? fan * d + 0.57 : 1.14)
    )
      continue;
    if (
      p.state === "Leaving" ||
      p.state === "Retreating" ||
      p.state === "Scattering"
    )
      continue;
    hits.push({ p, weight: abs(d - L) + abs(k) * 0.86 });
  }
  if (!hits.length) return;
  hits.sort((a, b) => a.weight - b.weight);
  const direct = hits.slice(0, wide ? 7 : 3);
  for (const { p } of direct) {
    p.spray = 0.3;
    p.soak = min(p.resistance + 0.3, p.soak + dt * (wide ? 0.81 : 1.16));
  }
  if (elapsed < nextRecoil[channel]) return;
  const target = direct.find(
    ({ p }) => p.soak >= waterThreshold(p, people.length),
  );
  if (!target) return;
  const p = target.p;
  nextRecoil[channel] = elapsed + (wide ? 0.115 : 0.095);
  p.wet++;
  p.soak = 0;
  // Horizontal impulse. Stride and lean follow its decaying speed.
  const recoil = (wide ? 3.7 : 5.1) + r() * 0.45,
    side = (r() - 0.5) * 1.15;
  p.vx = sx * recoil + sz * side;
  p.vz = sz * recoil - sx * side;
  p.angle = atan2(-sx, -sz);
  state(p, "Retreating", 1.25 + r() * 0.55);
  if (p.sign && r() < 0.19) {
    fallen.push({ ...p, a: r() * PI });
    p.sign = null;
  }
  if (p.wet >= p.limit) p.timer = 0.87;
}
const newsLines = [
    "בוטל הדיון בקיצור דיונים",
    "הוכרז על נתיב מהיר להולכי רגל איטיים",
    "הקפה בקפלן התייקר שוב",
    "הרמזור התחלף שלוש פעמים בלי לזוז",
    "הוחלט לדחות את ההחלטה",
    "שלוש ועדות התכנסו לדון בעומס הוועדות",
    "אושר תקציב לקיצוץ בתקציב",
    "נמצא מקום חניה בתל אביב",
    "הפקק הוכרז כיישוב קבע",
    "הקו האדום עבר למצב טיסה",
    "נפתח מסלול עוקף מסלולים עוקפים",
    "מחיר החניה עבר את מחיר הרכב",
    "הישיבה הקצרה תימשך עד מחר",
    "המגפון יצא להפסקת קול",
    "הוכרזה הפסקה ספונטנית מתוכננת",
    "המארגנים מבקשים שקט כדי לצעוק",
    "הפיצה הגיעה לפני השליח",
    "האוטובוס הקדים באיחור של שעה",
    "נפתח חניון דו־קומתי לקורקינטים",
    "הוויכוח על כיוון הצעדה הגיע למבוי סתום",
    "השלט האחרון נמכר ללא אותיות",
  ],
  newsEnds = [
    "כתבנו בודק אם זו מתיחה",
    "העירייה תמסור תגובה אחרי החגים",
    "המומחים חלוקים גם על זה",
    "הסקר כבר מראה תיקו",
    "בקבוצת הבניין כבר יש 400 הודעות",
    "רוב הציבור מבקש לחזור לישון",
    "הפרשן באולפן הופתע מעצמו",
    "הדיון עבר לקבוצת ההורים",
    "ברחוב דורשים שידור חוזר",
    "בינתיים בקיוסק ממשיכים כרגיל",
  ];
const satire = newsLines.flatMap((a) => newsEnds.map((b) => a + ". " + b));
let headlines = [];
function nextHeadline() {
  if (!headlines.length) headlines = [...satire, ...editions];
  return headlines.splice(Math.floor(r() * headlines.length), 1)[0];
}
