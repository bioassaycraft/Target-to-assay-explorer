import fs from "node:fs";
import { buildSync } from "esbuild";
const read = (f) => fs.readFileSync("src/" + f, "utf8");
const js = buildSync({
  entryPoints: ["src/view.js"],
  bundle: true,
  write: false,
  format: "iife",
  target: "es2022",
}).outputFiles[0].text;
fs.mkdirSync("dist", { recursive: true });
const html = read("index.html"),
  css = read("style.css");
for (const [f, v] of Object.entries({
  "index.html": html,
  "app.js": js,
  "style.css": css,
}))
  fs.writeFileSync("dist/" + f, v);
fs.writeFileSync(
  "Explorer.html",
  html
    .replace(
      '<link rel="stylesheet" href="style.css">',
      "<style>" + css + "</style>",
    )
    .replace(
      '<script src="app.js"></script>',
      () => "<script>" + js.replace(/<\/script/gi, "<\\/script") + "</script>",
    ),
);
const prototype = fs.readFileSync("Explorer.html", "utf8");
fs.writeFileSync(
  "Explorer-B.html",
  prototype.replace('<body data-mode="A"', '<body data-mode="B"'),
);
