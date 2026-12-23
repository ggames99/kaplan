// Consistent line symbols for the command pad and vehicle instruments.
const glyphs = {
  special: "M12 2 3 5v7q1 6 9 10 8-4 9-10V5ZM7 12l5-5 5 5m-10 4 5-5 5 5",
  front: "M5 12l7-7 7 7M5 19l7-7 7 7",
  back: "M5 5l7 7 7-7M5 12l7 7 7-7",
  auto: "M3 11a9 9 0 0 1 16-4l1 2m0-6v6h-6m7 4a9 9 0 0 1-16 4l-1-2m0 6v-6h6",
  mounted:
    "M6 21h15c-3-4 1-11-7-16l-1-3-3 3-5-2 1 5-4 6 2 3 6-3 3-3c0 5-6 5-7 10ZM8 9h.5M4 12l3 3M14 5q4 1 7 8l-3-1",
  flash:
    "M5 12a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v8H5ZM8 10V6h5l4 5v5M8 15h4m-2-2v4M16 4l1-2m2 4 2-2m-2 5h3",
  smoke:
    "M4 11h10v10H4ZM4 14h10M4 18h10M7 11V8h4v3M9 6c-1-4 5-2 6-4M15 9c-1-3 5-1 5-5M17 14c-1-4 5-2 5-5",
  water: "M12 2c-2 4-7 8-7 13a7 7 0 1 0 14 0c0-5-5-9-7-13ZM8.5 15q0 3 3.5 3.5",
  heat: "M10 14V5a3 3 0 1 1 6 0v9a5 5 0 1 1-6 0Zm3-5v9m6-13h2m-2 4h2",
  siren:
    "M6 17v-6a6 6 0 0 1 12 0v6M3 17h18v4H3Zm7-8-1 3m3-11v1M2 4l2 2m16 0 2-2",
  pa: "M3 10v5h5l11 4V5L8 10Zm5 0v5m-3 0 2 6h3l-2-6m14-6v6",
  truck:
    "M2 5h12v12H9m-5 0H2V5Zm12 4h5l3 4v4h-1M6.5 15a2.5 2.5 0 1 0 0 5 2.5 2.5 0 1 0 0-5Zm11.5 0a2.5 2.5 0 1 0 0 5 2.5 2.5 0 1 0 0-5ZM5 9h6",
};
const toolGlyph = (name) =>
  '<svg aria-hidden="true" class="toolGlyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round" stroke-linecap="round"><path d="' +
  glyphs[name] +
  '"/></svg>';
for (const b of document.querySelectorAll("#orders button:not(#autoPolice)")) {
  b.querySelector("kbd").insertAdjacentHTML(
    "afterend",
    toolGlyph(b.dataset.order || b.id),
  );
}
function toolName(name, text, active = false) {
  return (
    '<span class="toolName' +
    (active ? " active" : "") +
    '">' +
    toolGlyph(name) +
    text +
    "</span>"
  );
}
// Screens
const icons = [
  "M6 4L20 12L6 20Z",
  "M4 4H20V20H4ZM12 4V20",
  "M3 7H21M3 17H21M8 4V10M16 14V20",
  "M3 12L12 3L21 12L12 21Z",
  "M12 2L22 6L20 16L12 22L4 16L2 6ZM8 10L12 13L16 10",
  "M9 8a3 3 0 1 0 6 0a3 3 0 1 0 -6 0M6 21v-3a6 6 0 0 1 12 0v3M3 7v5M1 19v-2a4 4 0 0 1 4-4M21 7v5M23 19v-2a4 4 0 0 0-4-4",
  "M12 12C8 5 3 5 2 11s6 9 10 1 10-8 10 0-6 7-10 0Z",
  "M2 9 12 3l10 6v12H2V9ZM6 21V10h12v11M6 14h12M6 18h12",
  "M7 3h10v5q0 7-5 7T7 8ZM7 5H3q0 5 5 6m9-6h4q0 5-5 6m-4 4v5m-5 1h10",
];
function icon(n) {
  return (
    '<svg viewBox="0 0 24 24" fill="' +
    (n ? "none" : "currentColor") +
    '" stroke="currentColor" stroke-width="2"><path d="' +
    icons[n] +
    '"/></svg>'
  );
}
$("brand").innerHTML =
  icon(4) +
  " תל אביב &nbsp; <em>/</em> &nbsp; צומת קפלן<span><em>●</em> &nbsp; <span id=period>22:17</span></span>";
for (let name of ["dust", "scratches"]) {
  let c = document.createElement("canvas");
  c.height = 256;
  c.width = 384;
  let ctx = c.getContext("2d");
  if (name === "dust") {
    for (let j = 0; j < 25000; j++) {
      ctx.fillStyle = rand() < 0.4 ? "#fff3" : "#0006";
      ctx.fillRect(rand() * 384, rand() * 256, 1, 1);
    }
  } else {
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, 384, 256);
    for (let j = 0; j < 2500; j++) {
      let x = rand() * 384,
        y = rand() * 256;
      ctx.clearRect(x, y, rand() ** 5 * 4 + 0.34, rand() * 1.1 + 0.1);
      if (j % 21 === 0)
        for (let i = 0; i < 8; i++)
          ctx.clearRect(
            x + rand() * 6,
            y + rand() * 4,
            rand() * 2.4,
            rand() * 1.3,
          );
    }
  }
  document.documentElement.style.setProperty(
    "--" + name,
    "url(" + c.toDataURL() + ")",
  );
}
function menu(title, content, items) {
  mobileReset();
  stopVoice();
  keys = {};
  jet = fire = 0;
  $("shade").style.cssText = "opacity:1;pointer-events:auto";
  $("view").style.cursor = "default";
  $("hud").style.display = "none";
  let el = $("panel");
  el.className = title ? "" : "main";
  el.scrollTop = 0;
  el.innerHTML = title
    ? "<h2>" + title + "</h2>" + (content ? "<p>" + content + "</p>" : "")
    : '<div class="logo"><h1>קפלן</h1><h3>שומרים על הקו</h3></div>';
  items.forEach(([name, fn], i) => {
    const o = document.createElement("button");
    const badge = name.startsWith("הישרדות")
      ? 6
      : name.startsWith("מוסך")
        ? 7
        : name.startsWith("שיאים")
          ? 8
          : name.startsWith("אתגר") || name === "תקריב דמויות"
            ? 5
            : name === "איך משחקים"
              ? 1
              : name === "הגדרות"
                ? 2
                : name === "קרדיטים"
                  ? 3
                  : i % 4;
    o.innerHTML =
      icon(badge) +
      "<span>" +
      name +
      "</span>" +
      '<span aria-hidden="true">‹</span>';
    o.onclick = () => {
      if ((!title && i === 0) || fn === resume || o.classList.contains("vehicleCard")) requestGameScreen();
      if (window.AudioContext) {
        audio();
        tone(600, 0.08, 0.12);
      }
      fn();
    };
    el.append(o);
  });
}
function home() {
  clearIncidents();
  applyLoadout();
  resetGuards();
  resetSupport();
  overview = false;
  mode = "home";
  truck.visible = true;
  $("studio").hidden = true;
  base.set(0, 0, startZ);
  truck.rotation.y = PI;
  body.rotation.z = 0;
  gun.rotation.y = 0.21;
  barrel.rotation.x = 0.12;
  mist.count = drops.count = 0;
  spawn(500, true);
  wet.forEach((o) => (o.visible = false));
  menu("", null, [
    ["התחלת משחק", () => selectCrowd(false)],
    ["מוסך ודרגות", garage],
    ["שיאים מקומיים", () => board()],
    ["איך משחקים", help],
    ["הגדרות", settings],
  ]);
}
function challengeMenu() {
  menu(
    "אתגר מפגינים",
    "בחרו את גודל הקהל לגל יחיד.",
    [
      ...[maxCrowd, 1000].map((n) => [
        crowdNumber(n) + " מפגינים",
        () => {
          challengeSize = n;
          selectCrowd(true);
        },
      ]),
      ["חזרה", home],
    ],
  );
}
function selectCrowd(instant, survival = false) {
  const choose = (side) => {
    crowdChoice = side;
    chooseVehicle(instant, survival);
  };
  menu(
    "בחירת קהל",
    "<strong>" +
      (instant
        ? challengeLabel() + " מפגינים"
        : survival
          ? "הישרדות · גלים ללא הגבלה"
          : "עשרה גלים · מ־" +
            crowdNumber(waveSizes[0]) +
            " עד " +
            crowdNumber(waveSizes.at(-1)) +
            " מפגינים") +
      "</strong><br>שני תרחישים בדיוניים עם אותם כללי משחק. בחרו קהל ועברו לבחירת מכת״זית.<br><i>" +
      (career.street ? "דרך בגין" : "קפלן") +
      " · " +
      (career.hard ? "קו אדום · 10 חציות" : "רגיל · 30 חציות") +
      "</i>",
    [
      ["0מאלנים", () => choose("left")],
      ["כלבי ביבי", () => choose("right")],
      ["חזרה", instant ? challengeMenu : home],
    ],
  );
  const panel = $("panel");
  panel.classList.add("choices");
  panel.querySelectorAll("button svg").forEach((svg, i) => {
    svg.setAttribute("fill", "none");
    svg.firstElementChild.setAttribute(
      "d",
      i === 2
        ? "M4 12h16m-7-7 7 7-7 7"
        : "M4 22V3Q9 1 13 4T21 4V15Q17 18 13 15T4 14",
    );
  });
  const caption = [
    "דמוקרטיה או מוות! אבל לפני זה קפה.",
    "אין על ביבי! בדקנו בערוץ 14.",
  ];
  Array.from(panel.querySelectorAll("button"))
    .slice(0, 2)
    .forEach((button, i) => {
      button
        .querySelector("span")
        .insertAdjacentHTML("beforeend", "<small>" + caption[i] + "</small>");
      const preview = () => {
        let side = i ? "right" : "left";
        if (crowdChoice !== side) {
          crowdChoice = side;
          spawn(500, true);
        }
      };
      button.onpointerenter = button.onfocus = preview;
    });
}
function back() {
  if (mode === "pause") pause();
  else home();
}
function help() {
  if (touchLayout.matches) return mobileHelp();
  menu(
    "איך משחקים",
    `המפגינים מגיעים מלפנים בלבד, לאורך קפלן. שמרו על הקו הכחול במשך עשרה גלים של ${waveSizes.map(crowdNumber).join(" / ")} מפגינים. המשמרת מסתיימת אם ${career.hard ? 10 : 30} מפגינים חוצים את הקו או אם המכת״זית מושבתת.
    <dl><dt><kbd>W A S D</kbd></dt><dd>נהיגה והיגוי. מקש הרווח מפעיל בלם יד.</dd>
    <dt>עכבר</dt><dd>כוונו אל הכביש. לחיצה שמאלית לזרם ממוקד, ימנית להתזה רחבה. התיזו בפרצים קצרים. הזרם הודף מפגינים לאחור.</dd>
    <dt><kbd>1</kbd> כריזה</dt><dd>משפיעה על עד 40 איש לפני שדרוגים, או 60 בדגם רעם. כל מפגין מושפע פעם אחת. הכריזה יעילה יותר בזמן עצירת הקהל.</dd>
    <dt><kbd>2</kbd> סירנה</dt><dd>לחיצה להפעלה ולכיבוי. הסירנה מאטה את התקדמות הצועדים הקרובים ב־45%.</dd>
    <dt><kbd>3</kbd> שוטרים</dt><dd>לחיצה ראשונה לקידום השוטרים ודחיפה במגנים, לחיצה נוספת לנסיגה. בחרו באוטומטי בלוח הפקודות כדי לחזור למצב הפתיחה.</dd>
    <dt><kbd>4</kbd> פרשים</dt><dd>שישה פרשים נכנסים משני צדי הצומת ויוצרים חסימה למשך שבע שניות. לאחר היציאה נדרשות עד 16 שניות לקריאה נוספת.</dd>
    <dt><kbd>5</kbd> יחידה מיוחדת</dt><dd>12 שוטרים מתקדמים ודוחפים במגע למשך 12 שניות. המתנה בסיסית של 15 שניות אחרי החזרה.</dd>
    <dt><kbd>6</kbd> רימון הלם</dt><dd>בחרו נקודה בכביש בלחיצה שמאלית. המפגינים בטווח ההבזק מתפזרים. זמן הטעינה הראשון הוא 9 שניות.</dd>
    <dt><kbd>7</kbd> רימון עשן</dt><dd>ענן עשן מעכב את הצעדה באזור למשך שמונה שניות. במרכז הענן ההאטה מגיעה ל־95%. זמן הטעינה הראשון הוא 12 שניות.</dd>
<dt>תקינות הרכב</dt><dd>אבנים מורידות 10% תקינות ובקבוקי תבערה 20%. הזיזו את מרכז הרכב מחוץ לסימון תוך 2.4 שניות. מגע בקהל רק מאט את הרכב. התנגשות במכשולים גורמת נזק. באפס תקינות המשחק נגמר.</dd>
    <dt>אירועי שטח</dt><dd>ביקור סאטירי מזרז את הצעדה ב־25% לשמונה שניות. כיבוי צמיגים בוערים באמצעות זרם מים מזכה ב־450 נקודות.</dd>
<dt>מוסך ודרגות</dt><dd>בסוף משחק מקבלים ניסיון גם בהפסד. כל ארבע המכת״זיות פתוחות מההתחלה. בדרגות חדשות נפתחים מפת לילה נוספת ותרחיש עם מגבלת 10 חציות.</dd>
<dt>טעינה</dt><dd>אין הגבלת מלאי. בכל שימוש זמן הטעינה של אותו סוג רימון מתארך ב־3 שניות. בתחילת כל גל הזמנים מתאפסים. לחיצה ימנית או Esc מבטלות את הכיוון.</dd>
    <dt>קריאות משותפות</dt><dd>פעם בגל הקהל עוצר לכחמש שניות. השעון ממשיך לרוץ והציוד ממשיך להיטען.</dd>
    <dt>גודל הקהל</dt><dd>מעל 400 הצועדים איטיים ב־20%. מתחת ל־400 עמידותם למים נמוכה ב־15%.</dd>
    
    
    <dt><kbd>R</kbd> אספקה</dt><dd>סעו לאזור הירוק מאחורי הקו והחזיקו את המקש למילוי ולתיקון.</dd>
    <dt><kbd>Q / E</kbd> הזזה</dt><dd>גלגלת לשינוי המרחק, חצים או גרירה בלחצן האמצעי להזזה. <kbd>C</kbd> לחזרה למכת״זית.</dd>
    <dt><kbd>Z</kbd> תקריב</dt><dd>מעקב אחרי הדמות הקרובה לסמן. לחצו שוב לחזרה.</dd>
    <dt><kbd>Tab</kbd> מפה</dt><dd>הצגת כיוון ההגעה מקפלן, קו המשטרה ותחנת האספקה.</dd>
    <dt><kbd>V</kbd> תצוגה</dt><dd>הסתרת הממשק והצגתו מחדש.</dd>
    <dt><kbd>Esc</kbd> השהיה</dt><dd>גישה להגדרות ולתפריט הראשי.</dd></dl><small>קול הכריזה · <bdi><a style='color:inherit' href='https://huggingface.co/thewh1teagle/piper-he-noa' target='_blank' rel='noopener'>Piper Hebrew — noa · thewh1teagle</a> · <a style='color:inherit' href='https://creativecommons.org/licenses/by/4.0/' target='_blank' rel='noopener'>CC BY 4.0</a></bdi></small>`,
    [["חזרה", back]],
  );
}
let auto = true;
function settings() {
  menu("הגדרות", "", [
    [
      "צלילים · " + (muted ? "כבויים" : "פעילים"),
      () => {
        muted = !muted;
        if (master) master.gain.value = muted ? 0 : 0.31;
        if (muted) stopVoice();
        settings();
      },
    ],
    [
      "קולות רקע · " + ["כבויים", "חלשים מאוד", "שקטים"][voiceVolume],
      () => {
        voiceVolume = (voiceVolume + 2) % 3;
        if (!voiceVolume) stopVoice();
        settings();
      },
    ],
    [
      "מוזיקה · " + (music ? "פעילה" : "כבויה"),
      () => {
        music = !music;
        settings();
      },
    ],
    [
      "סגנון · " + ["פיקסלים", "רטרו", "חד"][look],
      () => {
        look = (look + 1) % 3;
        resize();
        settings();
      },
    ],
    [
      "איכות · " + (auto ? "אוטומטית" : quality === 1 ? "גבוהה" : "נמוכה"),
      () => {
        if (auto) {
          auto = false;
          quality = 1;
        } else if (quality === 1) quality = 0.68;
        else {
          quality = 1;
          auto = true;
        }
        renderer.shadowMap.enabled = quality > 0.7 && !(auto && touchLayout.matches);
        resize();
        settings();
      },
    ],
    [
      document.fullscreenElement ? "יציאה ממסך מלא" : "מסך מלא",
      () => {
        (document.fullscreenElement
          ? document.exitFullscreen()
          : mobileFullscreen()
        )
          .then(settings)
          .catch(() =>
            menu("מסך מלא", touchLayout.matches ? "הדפדפן לא אפשר מעבר למסך מלא." : "אפשר לעבור למסך מלא במקש <kbd>F11</kbd>.", [
              ["חזרה", settings],
            ]),
          );
      },
    ],
    ["חזרה", back],
  ]);
}
function sideAction(id) {
  if (mode !== "play") return;
  if (id === "pa") announce();
  if (id === "siren") {
    siren = !siren;
    if (siren) usedSiren = true;
    say(siren ? "הסירנה הופעלה" : "הסירנה כובתה");
  }
  if (id === "police") issueOrder(guardOrder === "front" ? "back" : "front");
  if (id === "autoPolice") issueOrder("auto");
  refreshOrders();
}
for (const id of ["pa", "siren", "police", "autoPolice"]) {
  const button = $(id);
  button.onmousedown = (e) => e.preventDefault();
  button.onclick = () => { sideAction(id); button.blur(); };
}
function refreshOrders() {
  unitHud();
  supportUI();
  $("pa").disabled = cool > 0;
  $("pa").querySelector("output").textContent = cool > 0 ? Math.ceil(cool) + " ש׳" : "מוכן";
  $("siren").setAttribute("aria-pressed", String(siren));
  $("siren").querySelector("output").textContent = siren ? "פעילה" : "כבויה";
  $("autoPolice").setAttribute("aria-pressed", String(guardOrder === "auto"));
  const police = $("police");
  const next = guardOrder === "front" ? "back" : "front";
  if (police.dataset.order !== next) {
    police.dataset.order = next;
    police.querySelector("svg").outerHTML = toolGlyph(next);
  }
  police.title = guardStatus;
  $("guardState").textContent = next === "back" ? "נסיגה" : "התקדמות";
}
function playUI() {
  resetFrameCounter();
  refreshOrders();
  $("hud").classList.remove("minimal");
  overview = false;
  $("tour").style.display = "none";
  nextHUD = 0;
  $("shade").style.cssText = "opacity:0;pointer-events:none";
  $("view").style.cursor = "none";
  $("hud").style.display = "block";
  keys = {};
  fire = 0;
}
function resume() {
  if (overview) {
    shiftU = backU;
    shiftV = backV;
  }
  mode = "play";
  playUI();
}
function pause() {
  mode = "pause";
  menu("המשחק מושהה", "", [
    ["חזרה למשחק", resume],
    ["איך משחקים", help],
    ["הגדרות", settings],
    [
      "התחלה מחדש",
      () => {
        home();
        chooseVehicle(rush, endless);
      },
    ],
    ["לתפריט הראשי", home],
  ]);
}
let tourZoom = 44;
function enterMap() {
  mobileReset();
  overview = true;
  backU = shiftU;
  backV = shiftV;
  shiftU = shiftV = 0;
  mode = "map";
  // The paused map can pan past the viewport that was visible during play.
  crowdDraw();
  tourZoom = people.length > 1000 ? 52 : people.length > 700 ? 48 : 44;
  keys = {};
  fire = jet = 0;
  $("hud").style.display = "none";
  $("tour").style.display = "block";
  $("view").style.cursor = "default";
}
onkeydown = (e) => {
  if (orientationHold) return;
  if (e.code === "Tab" && (mode === "map" || mode === "play")) {
    e.preventDefault();
    if (!e.repeat) {
      if (overview) resume();
      else enterMap();
    }
    return;
  }
  if (mode === "map" && e.code === "Escape") {
    resume();
    return;
  }
  if (e.repeat) return;
  let k = e.code;
  keys[k] = true;
  if (mode === "studio") {
    if (k === "Escape") home();
    return;
  }
  if (k === "Escape") {
    if (mode === "play" && selectedGrenade) {
      cancelGrenade();
      return;
    }
    if (mode === "play") pause();
    else if (mode === "pause") resume();
    else if (mode === "home") home();
    return;
  }
  if (mode !== "play") return;
  if (/^(Digit|Numpad)[123]$/.test(k)) sideAction(["", "pa", "siren", "police"][Number(k.slice(-1))]);
  if (/^(Digit|Numpad)4$/.test(k)) callRiders();
  if (/^(Digit|Numpad)5$/.test(k)) callUnit();
  if (/^(Digit|Numpad)6$/.test(k)) toggleGrenade("flash");
  if (/^(Digit|Numpad)7$/.test(k)) toggleGrenade("smoke");
  if (k === "KeyV") $("hud").classList.toggle("minimal");
  if (k === "KeyC") {
    recentre();
    say("המצלמה חזרה למכת״זית", 1.1);
  }
  if (k === "KeyZ") trackPerson();
  if (k === "Space") e.preventDefault();
};
onkeyup = (e) => (keys[e.code] = false);
onblur = () => {
  dragging = false;
  keys = {};
  fire = 0;
  if (mode === "play") pause();
};
oncontextmenu = (e) => e.preventDefault();
onmousemove = (e) => {
  if (e.type === "mousemove" && touchAiming()) return;
  if (!dragging && $("orders").contains(e.target)) return;
  if (dragging) {
    shiftU -= (e.movementX * cam.top * 2) / innerHeight;
    shiftV -= (e.movementY * cam.top * 2) / innerHeight;
    shiftU = clamp(shiftU, -43, 43);
    shiftV = clamp(shiftV, -23, 23);
  }
  $("cursor").style.left = e.clientX + "px";
  $("cursor").style.top = e.clientY + "px";
  mouse.set(
    (e.clientX / innerWidth) * 2 - 1,
    1 - (e.clientY / innerHeight) * 2,
  );
};
$("view").onmousedown = (e) => {
  if (touchAiming()) return;
  if ((mode === "play" || mode === "map") && e.button === 1) {
    e.preventDefault();
    dragging = true;
    tracked = null;
    return;
  }
  if (mode === "play" && (e.button === 0 || e.button === 2)) {
    onmousemove(e);
    if (selectedGrenade) {
      if (e.button === 2) cancelGrenade();
      else deployGrenade();
      return;
    }
    fire = e.button === 2 ? 2 : 1;
  }
};
onmouseup = () => {
  if (touchAiming()) return;
  fire = 0;
  dragging = false;
};
onwheel = (e) => {
  if (orientationHold) return;
  if (mode === "map")
    tourZoom = clamp(tourZoom + Math.sign(e.deltaY) * 3, 18, 54);
  if (mode === "play") zoom = clamp(zoom + Math.sign(e.deltaY) * 2, 5.6, 53);
};
function meter(v, c = "#55dfff") {
  return (
    '<meter min=0 max=100 value="' + v + '" style="--bar:' + c + '"></meter>'
  );
}
const map = $("map").getContext("2d");
const approach = { x: 0, z: -17, label: "חזית · קפלן" };
const pins = [
  approach,
  { x: 0, z: barrierZ, label: "קו המשטרה" },
  { x: 0, z: depotZ, label: "תחנת אספקה" },
].map(({ x, z, label }, idx) => {
  const el = document.createElement("div");
  el.className = "pin";
  $("pins").append(el);
  el.textContent = label;
  if (idx > 0) el.style.setProperty("--pin", idx === 1 ? "#72d4ff" : "#7dedb0");
  return { el, pos: new V(x, 0.1, z), label };
});
function mapPins() {
  const boxes = [];
  for (let [idx, p] of pins.entries()) {
    let v = p.pos.clone().project(cam);
    p.el.style.left = (1 + v.x) * 50 + "%";
    p.el.style.top = (1 - v.y) * 50 + "%";
    p.el.hidden = abs(v.x) > 0.89 || v.y > 0.85 || v.y < -0.93;
    let title =
      p.label + (idx === 0 ? "  ·  " + crowdNumber(people.length) : "");
    if (title !== p.el.textContent) p.el.textContent = title;
    if (p.el.hidden) continue;
    const x = (1 + v.x) * innerWidth * 0.5,
      y = (1 - v.y) * innerHeight * 0.5;
    const w = p.el.offsetWidth,
      h = p.el.offsetHeight;
    const free = (middle) =>
      boxes.every(
        (b) => abs(x - b.x) > (w + b.w) * 0.5 + 6 || abs(middle - b.y) > h + 4,
      );
    let above = y - h * 0.5,
      below = y + h * 0.5 + 7;
    if (!free(above) && !free(below)) {
      above -= h + 8;
      below += h + 8;
    }
    const flip = !free(above);
    const target = flip ? below : above;
    p.el.classList.toggle("below", flip);
    p.el.style.top = target + (flip ? -h * 0.5 - 7 : h * 0.5) + "px";
    boxes.push({ x, y: target, w });
  }
}
function hud() {
  mobileStatus();
  $("wireClock").textContent = clockText();
  refreshOrders();
  $("tl").innerHTML =
    (rush
      ? "<b>אתגר <em>" + crowdNumber(challengeSize) + "</em></b>"
      : "<b>גל <em>" +
        wave +
        "</em></b>" +
        (endless ? " · הישרדות" : " מתוך " + waveSizes.length)) +
    "<small>מפגינים <span>" +
    crowdNumber(people.length) +
    (people.length > 400 ? " · האטה" : "") +
    "</span></small><small>חצו את הקו <em>" +
    crossed +
    " מתוך " +
    (career.hard ? 10 : 30) +
    "</em></small><small>ניקוד <span>" +
    score.toLocaleString("he-IL") +
    "</span></small>" +
    (rush
      ? '<small class="fps">קצב תמונה <bdi>' +
        (displayFPS
          ? displayFPS < 10
            ? displayFPS.toFixed(1)
            : Math.round(displayFPS)
          : "…") +
        " FPS</bdi></small>"
      : "");
  $("task").innerHTML =
    "<i>" +
    fleetNames[skin] +
    " · " +
    ranks[rankId()] +
    '</i><br><span style="color:' +
    (mission[1]() ? "#d8f1bb" : "#f09e98") +
    '">' +
    mission[0] +
    " · " +
    (mission[1]() ? "500+" : "הוחמץ") +
    "</span>" +
    (flameLeft
      ? "<br><em>כיבוי · " +
        Math.floor((soaked / 1.2) * 100) +
        "% · " +
        Math.ceil(flameLeft) +
        " ש׳</em>"
      : "");
  let remaining = Math.ceil(time);
  $("tc").innerHTML =
    '<b dir="ltr">' +
    String(Math.floor(remaining / 60)).padStart(2, "0") +
    ":" +
    String(remaining % 60).padStart(2, "0") +
    "</b>" +
    (rallyLeft > 0
      ? '<div class="rally">הקהל עצר · ' + Math.ceil(rallyLeft) + " ש׳</div>"
      : "");
  drawGauges();
  $("bl").innerHTML =
    "<small>" +
    toolName("truck", "תקינות הרכב") +
    "<bdi>" +
    Math.ceil(hp) +
    "%</bdi></small>" +
    meter(hp) +
    "<small><span><kbd>V</kbd> תצוגה</span><span><kbd>Esc</kbd> השהיה</span></small>";
  $("br").innerHTML =
    "<small>" +
    toolName(
      "water",
      skin === 3 ? "תותח משולש" : skin === 1 ? "מכל מוגדל" : "תותח מים",
      jet,
    ) +
    "<i>" +
    (lock
      ? "קירור"
      : water <= 0
        ? "מכל ריק"
        : jet === 2
          ? "רחב"
          : jet
            ? "ממוקד"
            : "מוכן") +
    "</i></small><small>" +
    toolName("heat", "חום המשאבה", heat > 75) +
    "<bdi>" +
    Math.round(heat) +
    "%</bdi></small>" +
    meter(heat, heat > 75 ? "red" : "#ffad49");
  $("msg").innerHTML =
    until > clock
      ? notice
      : supply()
        ? mobileDevice.matches
          ? (water < 100 ? "מילוי מים אוטומטי" : "מכל המים מלא") + " · החזיקו לתיקון"
          : "החזיקו <kbd>R</kbd> למילוי ולתיקון"
        : water < 20
          ? "מפלס המים נמוך · חזרו לתחנת האספקה"
          : "";
  $("cursor").style.left = (mouse.x + 1) * 50 + "%";
  $("cursor").style.top = (1 - mouse.y) * 50 + "%";
  map.fillStyle = "#101824";
  map.fillRect(0, 0, 260, 220);
  map.save();
  map.translate(130, 100);
  if (waveCount(wave) > 1000) map.scale(2.9, 2.45);
  else map.scale(3.33, waveCount(wave) > 700 ? 2.8 : 3.05);
  map.rotate(angle);
  map.fillStyle = "#1b2430";
  for (let i = -50; i < 46; i += 9)
    for (let j = -50; j < 46; j += 9) map.fillRect(i, j, 8, 8);
  map.fillStyle = "#394655";
  map.save();
  const crossWidth = 9.45;
  map.fillRect(-55, -crossWidth, 110, 2 * crossWidth);
  map.fillStyle = "#152332";
  map.fillRect(-55, -5, 110, 10);
  map.fillStyle = "#885d3c";
  map.fillRect(-55, -0.22, 110, 0.44);
  map.restore();
  map.fillStyle = "#3d4956";
  const half = roadEdge(barrierZ);
  map.fillRect(-half, -60, half * 2, 120);
  map.fillStyle = "#83daff";
  map.fillRect(-half, barrierZ - 0.4, half * 2, 0.85);
  for (let p of patrols) map.fillRect(p.x - 0.36, p.z - 0.36, 0.76, 0.76);
  if (riders.visible) {
    map.fillStyle = "#70ffec";
    for (const h of mounts) {
      map.beginPath();
      map.arc(h.position.x, h.position.z, 1.1, 0, 2 * PI);
      map.fill();
    }
  }
  map.fillStyle = "#53e8af";
  map.fillRect(-4, depotZ - 1.6, 8, 3.2);
  map.fillStyle = "#ffc05c";
  for (let p of people) map.fillRect(p.x - 0.58, p.z - 0.58, 1.16, 1.16);
  if (people.some((p) => p.z < 0)) {
    map.save();
    map.translate(approach.x, approach.z);
    map.strokeStyle = "#fff5ce";
    map.lineWidth = 0.78;
    map.beginPath();
    map.moveTo(-1.35, -2.35);
    map.lineTo(0, -0.4);
    map.lineTo(1.35, -2.35);
    map.stroke();
    map.restore();
  }
  if (smokeZone.visible) {
    map.beginPath();
    map.arc(smokeZone.position.x, smokeZone.position.z, smokeRadius, 0, 2 * PI);
    map.fillStyle = "#99dfff66";
    map.fill();
    map.strokeStyle = "#ccf5ff";
    map.lineWidth = 0.55;
    map.stroke();
  }
  if (unitTime) {
    map.fillStyle = "#fff842";
    for (const o of special) map.fillRect(o.x - 0.48, o.z - 0.48, 0.96, 0.96);
  }
  if (flameLeft) {
    map.fillStyle = "#ff4721";
    map.fillRect(tires.position.x - 1.8, tires.position.z - 1, 3.6, 2);
  }
  map.translate(base.x, base.z);
  map.rotate(-yaw);
  map.fillStyle = "white";
  map.beginPath();
  map.moveTo(0, -3.1);
  map.lineTo(-1.86, 1.9);
  map.lineTo(0, 0.94);
  map.lineTo(1.86, 1.9);
  map.fill();
  map.restore();
}
// Paired analog vehicle instruments. The two needles use the simulation values.
const gauge = $("dials").getContext("2d");
function drawGauges() {
  let c = gauge;
  c.clearRect(0, 0, 600, 218);
  let fill = c.createLinearGradient(0, 21, 0, 220);
  fill.addColorStop(0, "#505354");
  fill.addColorStop(0.1, "#252825");
  fill.addColorStop(1, "#0b0e0e");
  c.beginPath();
  c.moveTo(0, 225);
  c.lineTo(13, 111);
  c.quadraticCurveTo(18, 38, 103, 27);
  c.lineTo(214, 27);
  c.lineTo(237, 10);
  c.lineTo(363, 10);
  c.lineTo(386, 27);
  c.lineTo(497, 27);
  c.quadraticCurveTo(582, 38, 587, 111);
  c.lineTo(600, 225);
  c.closePath();
  c.strokeStyle = "#858982";
  c.lineWidth = 4;
  c.fillStyle = fill;
  c.fill();
  c.stroke();
  c.textAlign = "center";
  function txt(label, x, y, size, color) {
    c.fillStyle = color;
    c.direction = "rtl";
    c.font = "700 " + size + "px Heebo,Arial";
    c.fillText(label, x, y);
  }
  function ring(rad, col, w, a = 0, b = PI * 2) {
    c.strokeStyle = col;
    c.beginPath();
    c.lineWidth = w;
    c.arc(0, 0, rad, a, b);
    c.stroke();
  }
  function dial(cx, val, unit, limit, color) {
    c.save();
    c.translate(cx, 131);
    ring(96, "#090c0d", 10);
    ring(92, "#888d87", 3);
    ring(90, "#25292b", 3);
    c.fillStyle = "#101213";
    c.beginPath();
    c.arc(0, 0, 88, 0, PI * 2);
    c.fill();
    let start = PI * 0.83,
      span = PI * 1.34;
    ring(81, color, 4, start, start + (span * val) / limit);
    for (let i = 0; i <= 30; i++) {
      let a = start + (span * i) / 30,
        k = i % 6 === 0,
        rad = k ? 62 : 70;
      c.beginPath();
      c.moveTo(77 * cos(a), 77 * sin(a));
      c.lineTo(rad * cos(a), rad * sin(a));
      c.lineWidth = k ? 4 : 2;
      c.strokeStyle = k ? "#eeeadd" : "#93978e";
      c.stroke();
      if (k && i > 0 && i < 30)
        txt(
          Math.round((limit * i) / 30),
          51 * cos(a),
          51 * sin(a) + 6,
          15,
          "#ede8d7",
        );
    }
    let a = start + (span * val) / limit;
    c.save();
    c.rotate(a);
    c.fillStyle = "#ed513a";
    c.beginPath();
    c.moveTo(-14, -5);
    c.lineTo(73, 0);
    c.lineTo(-14, 5);
    c.fill();
    c.restore();
    ring(6, "#888", 6);
    txt(String(Math.round(val)).padStart(2, "0"), 0, 49, 35, "#edebe2");
    txt(unit, 0, 71, 16, color);
    c.restore();
  }
  dial(130, Math.min(abs(speed) * 3.6, 50), "קמ״ש", 50, "#f6ce83");
  dial(470, water, "מים באחוזים", 100, water < 19 ? "#ff6f46" : "#7ee1ec");
  c.fillStyle = "#0c0f0f";
  c.fillRect(247, 34, 106, 139);
  txt(
    keys.Space ? "בלם" : speed < -0.1 ? "אחורה" : speed > 0.1 ? "קדימה" : "סרק",
    300,
    91,
    31,
    "#f0d29c",
  );
  txt(
    siren ? "סירנה" : "יחידה " + ["07", "12", "24", "36"][skin],
    300,
    122,
    20,
    siren ? "#7ce2ff" : "#d5d5bf",
  );
  txt(
    lock
      ? "קירור"
      : !water
        ? "ריק"
        : jet === 2
          ? "רחב"
          : jet
            ? "ממוקד"
            : "מוכן",
    300,
    154,
    21,
    lock ? "#ff7040" : "#83bd8d",
  );
}

$("closeStudio").onclick = home;
$("nextCast").onclick = newCast;
$("turnCast").onclick = () => {
  studioTurn += PI / 4;
};

for (const [idx, button] of [
  ...document.querySelectorAll("#stances button"),
].entries()) {
  button.onclick = () => {
    studioPose = idx;
    document.querySelector("#stances .selected")?.classList.remove("selected");
    button.classList.add("selected");
  };
}

function chooseVehicle(instant, survival) {
  const backToCrowd = () => {
    home();
    selectCrowd(instant, survival);
  };
  if (mode !== "home") home();
  selectStreet(career.street, true);
  const heading =
    (instant ? challengeLabel() : survival ? "הישרדות" : "עשרה גלים") +
    "   /   " +
    (crowdChoice === "right" ? "כלבי ביבי" : "0מאלנים");
  menu(
    "בחירת מכת״זית",
    "<i>" +
      heading +
      "</i>   ·   בחרו דגם למשמרת כולה. השדרוגים יצטברו עליו בין הגלים.",
    [
      ...fleetNames.map((name, i) => [
        name,
        () => {
          career.model = i;
          saveGame();
          reset(instant, survival);
        },
      ]),
      ["חזרה לבחירת קהל", backToCrowd],
    ],
  );
  const panel = $("panel");
  panel.className = "fleetSelect";
  const cards = document.createElement("div");
  cards.className = "vehicles";
  panel.insertBefore(cards, panel.querySelector("button"));
  Array.from(panel.querySelectorAll("button"))
    .slice(0, 4)
    .forEach((b, i) => {
      b.style.setProperty("--accent", fleetColors[i]);
      b.className = "vehicleCard";
      b.innerHTML =
        '<div class="unitTitle"><strong>' +
        fleetNames[i] +
        '</strong><i dir="ltr">0' +
        (i + 1) +
        '</i></div><div class="unitArt"></div><div class="unitCopy"><strong>' +
        profiles[i].title +
        "</strong><div>" +
        profiles[i].benefit +
        '</div></div><div class="go">יציאה עם ' +
        fleetNames[i] +
        " ‹</div>";
      b.querySelector(".unitArt").append(vanImage(i));
      cards.append(b);
    });
  cards.children[career.model].classList.add("preferred");
}
