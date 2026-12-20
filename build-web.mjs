// Produce the offline edition first, then externalize cacheable artwork
// for static hosts, including sites served from a subdirectory.
import "./build.mjs";
import { readFileSync, readdirSync, mkdirSync, copyFileSync, writeFileSync } from "node:fs";

let page = readFileSync("Kaplan-026.html", "utf8");
for (const dir of ["assets", "maps"]) {
  mkdirSync("dist/" + dir, { recursive: true });
  for (const file of readdirSync(dir)) {
    if (!/\.(png|webp)$/i.test(file)) continue;
    const path = dir + "/" + file;
    const mime = file.endsWith(".webp") ? "webp" : "png";
    const src = "data:image/" + mime + ";base64," + readFileSync(path).toString("base64");
    if (!page.includes(src)) continue;
    page = page.replaceAll(src, "./" + path);
    copyFileSync(path, "dist/" + path);
  }
}
writeFileSync("dist/index.html", page);
writeFileSync("dist/.nojekyll", "");
