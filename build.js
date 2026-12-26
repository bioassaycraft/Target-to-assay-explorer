import fs from "node:fs";
const read = (f) => fs.readFileSync("src/" + f, "utf8");
let js = "const example=" + read("example.json") + ";\n";
for (const f of [
  "target-aliases",
  "target-match",
  "catalog",
  "search",
  "evidence",
]) {
  const s = read(f + ".js"),
    names = [...s.matchAll(/^export (?:const|class|function) (\w+)/gm)]
      .map((m) => m[1])
      .join(",");
  js +=
    "const {" +
    names +
    "}=(()=>{\n" +
    s
      .replace(/^import .*$/gm, (m) =>
        m.includes(" as key")
          ? "const key=targetNameKey,canonical=canonicalTargetKey;"
          : "",
      )
      .replace(/^export /gm, "") +
    "\nreturn {" +
    names +
    "}})();\n";
}
js += read("view.js");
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
