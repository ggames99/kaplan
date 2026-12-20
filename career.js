// Local career, records and loadout. No account or network traffic.
let endless = false,
  engine = 1,
  repair = 1,
  totalWater = 0,
  mission,
  missionStart,
  offers,
  bonuses = 0,
  cleared = 0;
const ranks = [
    "שוטר",
    "סמל",
    "רב־סמל",
    "מפקח",
    "פקד",
    "רב־פקד",
    "סגן ניצב",
    "ניצב",
    "מפכ״ל",
  ],
  thresholds = [0, 100, 260, 510, 850, 1300, 1950, 2900, 4200],
  unlockAt = [0, 0, 0, 0];
let career = {
    xp: 0,
    driver: "שחקן מקומי",
    records: [],
    model: 0,
    street: 0,
    hard: false,
    bests: {},
  },
  savedOK = true;
const rankId = () => thresholds.filter((t) => career.xp >= t).length - 1;
const safeDriver = (s) =>
  String(s)
    .replace(/[^א-תa-zA-Z0-9 _-]/g, "")
    .trim()
    .slice(0, 17) || "שחקן מקומי";
try {
  let data = JSON.parse(localStorage.getItem("kaplan.career.v1"));
  if (data && Array.isArray(data.records) && Number.isFinite(data.xp))
    Object.assign(career, data);
} catch {
  savedOK = false;
}
function saveGame() {
  try {
    localStorage.setItem("kaplan.career.v1", JSON.stringify(career));
    savedOK = true;
  } catch {
    savedOK = false;
  }
}
function applyLoadout() {
  showLevel(0);
  setSkin(career.model);
  selectStreet(career.street);
}
const waveCount = (n) => waveSizes[min(n, waveSizes.length) - 1];
const runLabel = () =>
  (rush ? challengeLabel() : endless ? "הישרדות" : "עשרה גלים") +
  (career.hard ? " · קו אדום" : "");
function beginRun() {
  engine = repair = reinforcement = 1;
  totalWater = bonuses = cleared = 0;
  previousGuest = null;
  remainingGuests = [];
  applyLoadout();
  selectStreet(career.street, true);
}
const missions = [
  ["אפס חציות", () => crossed === missionStart],
  ["חיסכון · עד 60% מים", () => used <= 60],
  ["ללא רימוני הלם", () => flashUses === 0],
  ["שמירה על הרכב", () => hp >= initialHealth],
  ["ללא סירנה", () => !usedSiren],
];
let initialHealth = 100,
  usedSiren = false;
function beginMission() {
  mission = pick(missions);
  missionStart = crossed;
  initialHealth = hp;
  usedSiren = siren;
}
const perks = [
  ["מכל מורחב", "קיבולת", (v) => (tank += v)],
  ["משאבה משופרת", "עמידות לחום", (v) => (power += v)],
  ["מנוע מוגדש", "תאוצה", (v) => (engine += v)],
  ["תגבור מהיר", "קצב חזרת כוחות", (v) => (reinforcement += v)],
  ["מערכת כריזה", "טווח ושומעים", (v) => (pa += v)],
  ["צוות טכני", "מהירות התיקון", (v) => (repair += v)],
];
const rare = ["רגיל", "נדיר", "אפי", "אגדי"],
  tints = ["#bec7d0", "#66c4ff", "#d4a0ff", "#ffaf4b"];
function interval() {
  const success = mission[1]();
  score +=
    Math.round(400 + max(0, 100 - used) * 6 + people.length * 3) +
    (success ? 500 : 0);
  cleared++;
  if (success) bonuses++;
  if (rush || (!endless && wave >= waveSizes.length))
    return finish(
      true,
      rush
        ? "עמדתם באתגר של " + crowdNumber(challengeSize) + " מפגינים"
        : "כל עשרת הגלים הושלמו",
    );
  mode = "break";
  time = 20;
  fire = heat = 0;
  water = 100;
  lock = false;
  hp = min(100, hp + 15);
  const pool = perks.slice();
  offers = Array.from({ length: 3 }, () => {
    const n = r(),
      tier = n < 0.05 ? 3 : n < 0.18 ? 2 : n < 0.51 ? 1 : 0;
    return {
      perk: pool.splice(Math.floor(r() * pool.length), 1)[0],
      tier,
      bonus: [15, 25, 35, 50][tier],
    };
  });

  menu(
    "גל " + wave + " הושלם",
    (success
      ? "<em>משימה הושלמה · 500+ נקודות</em>"
      : "משימת הבונוס לא הושלמה") +
      "<br>בחרו שדרוג לגל הבא מול " +
      crowdNumber(waveCount(wave + 1)) +
      " מפגינים. השדרוג יתווסף למכת״זית <strong>" +
      fleetNames[skin] +
      "</strong>.<br><i id=count>נותרו 20 שניות</i> · בסוף הזמן תיבחר האפשרות הראשונה",
    offers.map((o, i) => [
      '<i style="color:' +
        tints[o.tier] +
        '">' +
        rare[o.tier] +
        "</i> · " +
        o.perk[0] +
        "<small>" +
        o.perk[1] +
        " <bdi>+" +
        o.bonus +
        "%</bdi></small>",
      () => upgrade(i),
    ]),
  );
  $("panel").className = "perks";
  $("panel").querySelector("p").prepend(vanImage(skin));
  $("panel")
    .querySelectorAll("button")
    .forEach(
      (b, i) => (b.style.borderRight = "4px solid " + tints[offers[i].tier]),
    );
}
function vanImage(n) {
  let img = $("van" + n).cloneNode();
  img.removeAttribute("id");
  img.alt = fleetNames[n];
  return img;
}
function upgrade(i) {
  if (mode !== "break") return;
  let card = offers[i];
  card.perk[2](card.bonus / 100);
  showLevel(cleared);
  wave++;
  startWave();
  say(
    "דגם " + fleetNames[skin] + " · " + card.perk[0] + " · " + rare[card.tier],
    3,
  );
}
function garage() {
  const rank = rankId();
  menu(
    "מוסך קפלן",
    "דרגת " +
      ranks[rank] +
      " · " +
      career.xp +
      " נקודות ניסיון" +
      (rank < 8
        ? " · עוד " + (thresholds[rank + 1] - career.xp) + " לדרגה הבאה"
        : "") +
      '<meter max="' +
      (thresholds[rank + 1] || career.xp) +
      '" value="' +
      career.xp +
      '"></meter>כל הדגמים זמינים. בחרו דגם מועדף או החליפו אותו לפני היציאה למשמרת.',
    [
      ...fleetNames.map((n, i) => [
        n +
          "<small>" +
          (i === career.model ? "✓ מועדף · " : "") +
          profiles[i].title +
          "</small>",
        () => {
          career.model = i;
          saveGame();
          applyLoadout();
          garage();
        },
      ]),
      [
        rank < 2
          ? "מפת דרך בגין · מדרגת רב־סמל"
          : "מפה · " + (career.street ? "דרך בגין" : "קפלן") + " · החלפה",
        () => {
          career.street = 1 - career.street;
          applyLoadout();
          saveGame();
          garage();
        },
      ],
      [
        rank < 4
          ? "תרחיש קו אדום · מדרגת פקד"
          : "תרחיש · " +
            (career.hard ? "קו אדום · עד 10 חציות" : "רגיל · עד 30 חציות") +
            " · החלפה",
        () => {
          career.hard = !career.hard;
          saveGame();
          garage();
        },
      ],
      ["חזרה", home],
    ],
  );
  const el = $("panel");
  el.className = "garage";
  el.querySelectorAll("button").forEach((b, i) => {
    if (i < 4) {
      b.prepend(vanImage(i));
      b.title = profiles[i].benefit;
      b.style.borderRight = "3px solid " + fleetColors[i];
    }
    b.disabled = rank < [...unlockAt, 2, 4, 0][i];
  });
}
function board(days = 1) {
  let since = new Date();
  since.setHours(0, 0, 0, 0);
  if (days === 7) since.setDate(since.getDate() - since.getDay());
  const rows = career.records
    .filter((o) => o.at >= +since)
    .sort((a, b) => b.score - a.score)
    .slice(0, 10);
  menu(
    "לוח השיאים",
    "תוצאות " +
      (days === 1 ? "היום" : "השבוע") +
      " במחשב הזה · שחקו בתורות עם כינויים שונים להשוואה בין חברים.<br><label>כינוי למשחק הבא <input maxlength=17 id=nick></label><br>" +
      (rows.length
        ? rows
            .map(
              (o, j) =>
                "<small><span>" +
                (j + 1) +
                ". " +
                safeDriver(o.driver) +
                "</span><span>" +
                String(o.kind).replace(/[^א-ת0-9, ·]/g, "") +
                " · " +
                Number(o.wave) +
                "</span><em>" +
                crowdNumber(o.score) +
                "</em></small>",
            )
            .join("")
        : "עדיין אין תוצאות בתקופה הזו"),
    [
      [
        days === 1 ? "הצגת השבוע" : "הצגת היום",
        () => board(days === 1 ? 7 : 1),
      ],
      ["חזרה", home],
    ],
  );
  $("nick").value = career.driver;
  $("nick").oninput = () => {
    career.driver = safeDriver($("nick").value);
    saveGame();
  };
}
function finish(win, why) {
  mode = "end";
  jet = fire = 0;
  const before = rankId(),
    amount = Math.round(
      (win ? 100 : 15) + cleared * 38 + bonuses * 16 + min(150, score / 100),
    );
  career.xp += amount;
  const rank = rankId(),
    kind = runLabel(),
    keyId = kind + "/" + safeDriver(career.driver),
    best = career.bests[keyId] ?? -1;
  career.bests[keyId] = max(best, score);
  career.records.unshift({
    score,
    driver: career.driver,
    wave,
    kind,
    at: Date.now(),
  });
  career.records.length = min(500, career.records.length);
  saveGame();
  const grade = win
    ? crossed === 0
      ? "S"
      : crossed < 6
        ? "A"
        : crossed < 16
          ? "B"
          : "C"
    : cleared >= 5
      ? "A"
      : cleared >= 3
        ? "B"
        : cleared
          ? "C"
          : "D";
  const sheet = document.createElement("canvas");
  sheet.width = 930;
  sheet.height = 594;
  const c = sheet.getContext("2d");
  const fill = (x, y, w, h, color = "#16222c") => {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  };
  const write = (
    t,
    x,
    y,
    s,
    color = "#16222c",
    align = "right",
    font = "Heebo",
  ) => {
    c.font = (font === "Heebo" ? "700 " : "900 ") + s + "px " + font;
    c.fillStyle = color;
    c.direction = "rtl";
    c.textAlign = align;
    c.fillText(t, x, y, 825);
  };
  fill(0, 0, 930, 594, "#f1e8cf");
  fill(0, 0, 930, 12);
  write("חדשות קפלן", 891, 74, 55, "#16222c", "right", "Rubik");
  write(
    "מהדורת לילה  /  " + new Date().toLocaleDateString("he-IL"),
    39,
    66,
    27,
    "#16222c",
    "left",
  );
  fill(36, 91, 858, 5);
  write(
    win ? "הקו החזיק מעמד" : endless ? "תם מסע ההישרדות" : "המשמרת הסתיימה",
    890,
    175,
    72,
    win ? "#12634f" : "#ac3421",
    "right",
    "Rubik",
  );
  write(why + "  ·  " + kind, 889, 218, 30);
  fill(37, 244, 856, 144);
  write(
    crowdNumber(score) + " נקודות",
    859,
    310,
    52,
    "#fff5dc",
    "right",
    "Rubik",
  );
  write(
    "גל " +
      wave +
      "  /  " +
      crossed +
      " חציות  /  " +
      Math.floor(elapsed / 60) +
      " דק׳ ו־" +
      Math.floor(elapsed % 60) +
      " שנ׳",
    859,
    360,
    31,
    "#ebeee5",
  );
  write(grade, 124, 352, 101, "#ffbb46", "center", "Rubik");
  write(
    "צריכת מים במכלי בסיס  " +
      (totalWater / 100).toFixed(2) +
      "    •    משימות שהושלמו  " +
      bonuses,
    890,
    438,
    31,
  );
  write(
    "דרגת " +
      ranks[rank] +
      "    /    " +
      amount +
      " נקודות ניסיון נוספו    /    שיא אישי  " +
      crowdNumber(max(best, score)),
    890,
    490,
    30,
  );
  fill(37, 513, 856, 3);
  write(safeDriver(career.driver), 890, 561, 29);
  write(
    (score > best ? "שיא אישי חדש!  " : "") +
      (rank > before ? "עלית בדרגה!" : "") +
      "   •   " +
      fleetNames[skin],
    40,
    561,
    29,
    "#a13621",
    "left",
  );
  menu(
    "סיכום המשמרת",
    savedOK ? "" : "השמירה בדפדפן חסומה. התוצאות זמינות עד סגירת המשחק.",
    [
      ["ניסיון נוסף", () => chooseVehicle(rush, endless)],
      [
        "שמירת העמוד לשיתוף",
        () => {
          let a = document.createElement("a");
          a.href = sheet.toDataURL();
          a.download = "Kaplan-Score.png";
          a.click();
        },
      ],
      ["לתפריט הראשי", home],
    ],
  );
  $("panel").className = "paper";
  $("panel").querySelector("h2").replaceWith(sheet);
}
