import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { buildSync } from "esbuild";
const read = (path) => readFileSync(path, "utf8");
const parts = [
  "render",
  "maps",
  "truck",
  "fleet",
  "characters/wardrobe",
  "characters/crowd",
  "characters/anatomy",
  "characters/officers",
  "voices",
  "dispatch",
  "simulation",
  "support",
  "smoke",
  "ui",
  "lighting",
  "events",
  "career",
  "mobile",
  "game",
];
const js = parts.map((part) => read(part + ".js")).join("\n");
let bundle = buildSync({
  stdin: { contents: js, resolveDir: process.cwd(), loader: "js" },
  bundle: true,
  minify: true,
  write: false,
}).outputFiles[0].text;
bundle = bundle.replace(
  "MAPNIGHTDATA",
  "data:image/png;base64," + readFileSync("maps/night.png").toString("base64"),
);
bundle = bundle.replace(
  "VOICEBANK",
  Array.from({ length: 7 }, (_, i) =>
    readFileSync("audio/" + (i + 14) + ".mp3").toString("base64"),
  ).join("|"),
);
const groups = { LEFTBANK: [], RIGHTBANK: [] };
for (const file of readdirSync("audio/crowd").sort()) {
  if (!/\.mp3$/i.test(file)) continue;
  const l = file.includes("שמאל"),
    r = file.includes("ימין");
  if (l === r) throw Error("Unknown or ambiguous group: " + file);
  groups[l ? "LEFTBANK" : "RIGHTBANK"].push(
    readFileSync("audio/crowd/" + file).toString("base64"),
  );
}
for (const [key, files] of Object.entries(groups)) {
  if (!files.length) throw Error("Missing audio: " + key);
  bundle = bundle.replace(key, files.join("|"));
}
for (const side of ["left", "right"]) {
  bundle = bundle.replace("MAP"+side.toUpperCase()+"DATA",
    "data:image/png;base64,"+readFileSync("maps/"+side+".png").toString("base64"));
}
let page = read("index.html");
bundle = bundle.replace(
  "MAPBEGINDATA",
  "data:image/png;base64," + readFileSync("maps/begin.png").toString("base64"),
);
for (const f of readdirSync("assets"))
  page = page.replace(
    "DATA_" + f.split(".")[0],
    `data:image/${f.endsWith(".webp")?"webp":"png"};base64,` + readFileSync("assets/" + f).toString("base64"),
  );
for (const [slot, folder, weight] of [
  ["RUBIKFONT", "rubik", 900],
  ["HEEBOFONT", "heebo", 700],
  ["READFONT", "heebo", 400],
]) {
  const data = readFileSync(
    "node_modules/@fontsource/" +
      folder +
      "/files/" +
      folder +
      "-hebrew-" +
      weight +
      "-normal.woff2",
  );
  page = page.replace(
    slot,
    "data:font/woff2;base64," + data.toString("base64"),
  );
}
const licenses = ["three", "@fontsource/heebo", "@fontsource/rubik"]
  .map((n) => read("node_modules/" + n + "/LICENSE"))
  .join("");
writeFileSync(
  "Kaplan-026.html",
  page.replace("</style>", () => read("mobile.css") + "</style>").replace("GAMECODE", () => bundle.replaceAll("</script", "<\\/script")) +
    "\n<!--" +
    licenses +
    "-->",
);
