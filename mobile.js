// Mouse and keyboard remain available on hybrid devices.
const touchLayout = matchMedia("(pointer: coarse), (max-width: 600px), (max-height: 520px) and (max-width: 1050px)");
if (touchLayout.matches) {
  quality = 0.84;
  renderer.shadowMap.enabled = false;
  resize();
}
const held = new Map();
let wideJet = false;
$("hud").insertAdjacentHTML("beforeend", `
<div id="mobile">
 <div id="strip"><button id="halt" aria-label="השהיה">Ⅱ</button>
 <div id="numbers"></div><button id="atlas">מפה</button></div>
 <div id="stick" role="group" aria-label="נהיגה"><i></i></div>
 <div id="waterStick" role="group" aria-label="כיוון והתזת מים"><i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1C10 5 4 11 4 15a8 8 0 0 0 16 0C20 11 14 5 12 1Z"/><path d="M8 15q0 4 4 4" fill="none" stroke="#168bcf" stroke-width="2" stroke-linecap="round"/></svg></i></div>
 <div id="drive"><button id="spray">ממוקד</button><button id="stopVan">בלם</button><button id="fill">מילוי</button></div>
</div>`);
$("tour").insertAdjacentHTML("beforeend",'<button id="leaveMap">חזרה למשחק</button>');
$("halt").onclick = pause;
$("atlas").onclick = enterMap;
$("leaveMap").onclick = resume;
$("spray").onclick = () => {
  wideJet = !wideJet;
  $("spray").textContent = wideJet ? "רחב" : "ממוקד";
  $("spray").setAttribute("aria-pressed", String(wideJet));
  if (fire) fire = wideJet ? 2 : 1;
};
function mobileStatus(){
  if (!touchLayout.matches) return;
  const t = Math.ceil(time);
  $("numbers").innerHTML = "<div>גל "+wave+"　<bdi>"+Math.floor(t/60)+":"+String(t%60).padStart(2,"0")+"</bdi>　חצו "+crossed+"/"+(career.hard?10:30)+"　ניקוד "+score+"</div>"+
    "<div>מים "+Math.ceil(water)+"%　<em>"+(lock?"קירור":"חום "+Math.ceil(heat)+"%")+"</em>　רכב "+Math.ceil(hp)+"%</div>";
  $("fill").disabled = !supply();
  const label = mobileDevice.matches ? "תיקון" : "מילוי";
  if ($("fill").textContent !== label) $("fill").textContent = label;
}
const stickDirection = new T.Vector2();
const impactPoint = new V();
function touchAiming() {
  for (const control of held.values()) if (control === "view" || control === "waterStick") return true;
  return false;
}
function moveWaterStick(x,y){
  const radius = hypot(x,y);
  const active = radius > .14;
  $("cursor").classList.toggle("aiming",active);
  $("cursor").classList.toggle("waterAim",active);
  fire = active ? (wideJet ? 2 : 1) : 0;
  // Invert the isometric projection so the thumb points along the visible street.
  stickDirection.set(axisX*x + axisZ*y/sine, axisX*y/sine - axisZ*x);
  stickDirection.setLength(clamp((radius-.14)/.65,0,1));
}
function releaseControl(id){
  const control = held.get(id);
  held.delete(id);
  if (control === "view" || control === "waterStick") {
    if (control === "waterStick") {
      stickDirection.set(0,0);
      $("waterStick").firstChild.style.transform = "";
      $("cursor").classList.remove("waterAim");
    }
    fire = 0;
    $("cursor").classList.remove("aiming");
  } else if (control === "stick"){
    keys.KeyW = keys.KeyS = keys.KeyA = keys.KeyD = false;
    $("stick").firstChild.style.transform = "";
  } else if (control) keys[control] = false;
}
function mobileReset(){
  for(const id of held.keys()) releaseControl(id);
}
addEventListener("resize", mobileReset);
addEventListener("blur", mobileReset);
function bindHold(element, control){
  const node = $(element);
  function move(e){
    if(held.get(e.pointerId)!==control) return;
    if(control === "view"){
      onmousemove(e);
    } else if(control === "stick" || control === "waterStick"){
      const box = node.getBoundingClientRect();
      const x = (e.clientX-box.left)/box.width*2-1;
      const y = (e.clientY-box.top)/box.height*2-1;
      const scale = box.width*.29/Math.max(1,Math.hypot(x,y));
      node.firstChild.style.transform = "translate("+x*scale+"px,"+y*scale+"px)";
      if(control==="waterStick") return moveWaterStick(x,y);
      keys.KeyW=y<-.23; keys.KeyS=y>.23;
      keys.KeyA=x<-.28; keys.KeyD=x>.28;
    }
  }
  node.addEventListener("pointerdown",e=>{
    if(!touchLayout.matches || mode!=="play" || (element==="view" && e.pointerType==="mouse")) return;
    e.preventDefault();
    if([...held.values()].includes(control)) return;
    if((control==="view" || control==="waterStick") && touchAiming()) return;
    if(control==="waterStick" && selectedGrenade) cancelGrenade();
    node.setPointerCapture(e.pointerId);
    held.set(e.pointerId,control);
    move(e);
    if(control==="view"){
      if(selectedGrenade){
        deployGrenade();
        releaseControl(e.pointerId);
      } else {
        $("cursor").classList.add("aiming");
        fire=wideJet?2:1;
      }
    } else if(control!=="stick" && control!=="waterStick") keys[control]=true;
  });
  node.addEventListener("pointermove",move);
  for(const event of ["pointerup","pointercancel","lostpointercapture"])
    node.addEventListener(event,e=>{if(held.get(e.pointerId)===control) releaseControl(e.pointerId)});
}
bindHold("view","view");
bindHold("stick","stick");
bindHold("waterStick","waterStick");
bindHold("stopVan","Space");
bindHold("fill","KeyR");
function mobileHelp(){
  menu("איך משחקים",`שמרו על הקו הכחול במשך עשרה גלים. אם ${career.hard?10:30} מפגינים יחצו אותו או שהרכב יושבת, המשמרת תסתיים. מומלץ לסובב את הטלפון לרוחב.
  <dl><dt>נהיגה</dt><dd>גררו את העיגול השמאלי למעלה או למטה לנסיעה, ולצדדים להיגוי. החזיקו בבלם לעצירה.</dd>
  <dt>התזה</dt><dd>גררו את הג׳ויסטיק הכחול לכיוון הקהל כדי להתיז. ככל שתגררו רחוק יותר, הטווח יגדל. אפשר גם לגעת ישירות בכביש. שחררו לקירור. עברו בין זרם ממוקד לרחב בכפתור מימין. אפשר לנהוג ולהתיז יחד.</dd>
  <dt>פקודות</dt><dd>הפעילו כריזה, סירנה ותגבורת בסרגל התחתון. לחצו שוב על שוטרים לנסיגה. בחרו רימון וגעו בכביש להטלה או שוב בכפתור לביטול.</dd>
  <dt>אספקה</dt><dd>${mobileDevice.matches ? "באזור הירוק מאחורי הקו המים מתמלאים אוטומטית. החזיקו בכפתור התיקון לתיקון הרכב ולקירור המשאבה." : "סעו לאזור הירוק מאחורי הקו והחזיקו במילוי כדי לחדש מים ולתקן את הרכב."}</dd>
  <dt>מפה</dt><dd>פתחו את המפה וגררו כדי לאתר את התחנה. המשחק ייעצר עד החזרה לזירה.</dd></dl>`,[["חזרה",back]]);
}
// Pan the paused map without engaging the water cannon.
let panOrigin;
$("view").addEventListener("pointerdown",e=>{
  if(mode!=="map" || e.pointerType==="mouse" || !touchLayout.matches) return;
  e.preventDefault();
  $("view").setPointerCapture(e.pointerId);
  panOrigin={id:e.pointerId,x:e.clientX,y:e.clientY,u:shiftU,v:shiftV};
});
$("view").addEventListener("pointermove",e=>{
  if(mode!=="map" || panOrigin?.id!==e.pointerId) return;
  const units=cam.top*2/innerHeight;
  shiftU=clamp(panOrigin.u-(e.clientX-panOrigin.x)*units,-43,43);
  shiftV=clamp(panOrigin.v-(e.clientY-panOrigin.y)*units,-23,23);
});
$("view").addEventListener("lostpointercapture",e=>{
  if(panOrigin?.id===e.pointerId) panOrigin=null;
});

// Keep the existing menu, map or game state, including a manual pause.
const portraitPhone = matchMedia("(orientation: portrait) and (pointer: coarse), (orientation: portrait) and (hover: none) and (max-width: 960px)");
const phoneInput = matchMedia("(pointer: coarse), (hover: none) and (max-width: 960px)");
const rotatePhone = $("rotatePhone");
const continueButton = document.createElement("button");
continueButton.id = "continueGame";
continueButton.type = "button";
continueButton.textContent = "המשך למשחק";
continueButton.style.cssText = "display:block;margin:12px auto 0;padding:8px 20px;min-height:44px;width:auto;border:0;border-radius:8px;background:#ffbc18;color:#08111d;font:700 17px Heebo,Arial;touch-action:manipulation";
$("rotateNote").textContent = "מומלץ לשחק לרוחב. אם המסך לא מסתובב, בטלו את נעילת הסיבוב בטלפון.";
$("rotateNote").after(continueButton);
let orientationHold = false;
let restoreAudio = false;
let dismissPortrait = false;
let orientationPoll;
let orientationTimers = [];
rotatePhone.addEventListener("cancel", event => event.preventDefault());
function syncOrientation() {
  // Prefer the layout viewport used by the renderer even when media queries lag.
  const portrait = innerWidth && innerHeight
    ? phoneInput.matches && innerHeight >= innerWidth
    : portraitPhone.matches;
  if (!portrait) dismissPortrait = false;
  const hold = portrait && !dismissPortrait;
  if (orientationHold === hold) return false;
  orientationHold = hold;
  mobileReset();
  panOrigin = null;
  keys = {};
  dragging = false;
  fire = jet = 0;
  if (orientationHold) {
    rotatePhone.showModal();
    orientationPoll = setInterval(syncOrientation, 400);
    restoreAudio = ac?.state === "running";
    if (restoreAudio) ac.suspend().catch(()=>{});
  } else {
    clearInterval(orientationPoll);
    rotatePhone.close();
    resize();
    prev = performance.now();
    if (restoreAudio) ac.resume().catch(()=>{});
    restoreAudio = false;
  }
  return true;
}
continueButton.addEventListener("click", () => {
  dismissPortrait = true;
  syncOrientation();
});
function checkAfterTurn() {
  syncOrientation();
  orientationTimers.forEach(clearTimeout);
  orientationTimers = [100, 350, 850].map(delay => setTimeout(syncOrientation, delay));
}
portraitPhone.addEventListener("change", checkAfterTurn);
window.addEventListener("orientationchange", checkAfterTurn);
window.addEventListener("pageshow", checkAfterTurn);
window.visualViewport?.addEventListener("resize", checkAfterTurn);
document.addEventListener("visibilitychange", checkAfterTurn);
onresize = () => {
  if (!syncOrientation() && !orientationHold) resize();
};
syncOrientation();

// Chrome requires a fresh user gesture. Keep a manual retry until entry is confirmed.
const appDisplay = matchMedia("(display-mode: fullscreen), (display-mode: standalone)");
const mobileDevice = matchMedia("(pointer: coarse), (hover: none) and (max-width: 1200px)");
const inFullView = () => !!(document.fullscreenElement || document.webkitFullscreenElement ||
  appDisplay.matches || navigator.standalone);
let enteringFull = false;
let retryOnTurn = false;
let fullNoticeTimer;
const fullNotice = document.createElement("div");
fullNotice.id = "fullNotice";
fullNotice.setAttribute("role","status");
document.body.append(fullNotice);
for (const [parent,id] of [["shade","fullStart"],["strip","fullPlay"]]) {
  const button = document.createElement("button");
  button.id = id;
  button.setAttribute("aria-label","מסך מלא");
  button.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/></svg><span>מסך מלא</span>';
  button.onclick = () => requestGameScreen(true);
  $(parent).append(button);
}
function updateFullView() {
  const full = inFullView();
  document.body.classList.toggle("offerFull",mobileDevice.matches && !full);
  if (full) {
    retryOnTurn = false;
    fullNotice.textContent = "";
  }
}
async function mobileFullscreen(){
  const root = document.documentElement;
  if (root.requestFullscreen && document.fullscreenEnabled !== false)
    return root.requestFullscreen({navigationUI:"hide"});
  if (root.webkitRequestFullscreen) return root.webkitRequestFullscreen();
  throw new Error("Fullscreen unavailable");
}
async function requestGameScreen(explicit=false) {
  if (!mobileDevice.matches || orientationHold || enteringFull || inFullView() || document.hidden) return;
  enteringFull = true;
  try {
    await mobileFullscreen();
  } catch {
    if (explicit) {
      fullNotice.textContent = "הדפדפן חסם מסך מלא. נסו להתקין את המשחק דרך ״הוספה למסך הבית״ ולפתוח מהסמל.";
      clearTimeout(fullNoticeTimer);
      fullNoticeTimer = setTimeout(()=>fullNotice.textContent="",6000);
    }
  } finally {
    enteringFull = false;
    updateFullView();
  }
}
for (const e of ["fullscreenchange","webkitfullscreenchange","pageshow","resize"])
  window.addEventListener(e,updateFullView);
appDisplay.addEventListener("change",updateFullView);
mobileDevice.addEventListener("change",updateFullView);
portraitPhone.addEventListener("change",()=>{
  retryOnTurn = !portraitPhone.matches && mode === "play" && !inFullView();
});
$("view").addEventListener("pointerup",()=>{
  if (retryOnTurn) {
    retryOnTurn = false;
    requestGameScreen();
  }
});
updateFullView();
