import fs from "node:fs";

import { parse, compileStyle, compileScript } from "@vue/compiler-sfc";
import { build } from "esbuild";
const css = [];
const res = await build({
  entryPoints: ["src/main.js"],
  bundle: true,
  write: false,
  minify: true,
  format: "iife",
  legalComments: "inline",
  define: {
    __VUE_OPTIONS_API__: "true",
    __VUE_PROD_DEVTOOLS__: "false",
    __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: "false",
  },
  plugins: [
    {
      name: "vue",
      setup(b) {
        b.onLoad({ filter: /\.vue$/ }, ({ path }) => {
          const { descriptor, errors } = parse(fs.readFileSync(path, "utf8"), {
            filename: path,
          });
          if (errors.length) throw errors[0];
          const id =
            "data-v-" + path.split("/").pop().split(".")[0].toLowerCase();
          const script = compileScript(descriptor, {
            id,
            inlineTemplate: true,
            genDefaultAs: "component",
          });
          for (const style of descriptor.styles)
            css.push([id,
              compileStyle({
                id,
                filename: path,
                source: style.content,
                scoped: style.scoped,
              }).code],
            );
          return {
            contents:
              script.content +
              '\ncomponent.__scopeId="' +
              id +
              '";export default component',
          };
        });
      },
    },
  ],
});

const order=["targettoassayexplorer","bilingualmechanism","pdfreader","mechanismevidence","investigationaldrugs","candidatedrugtable"].map(x=>"data-v-"+x);
css.sort(([a],[b])=>order.indexOf(a)-order.indexOf(b)||a.localeCompare(b));
fs.mkdirSync("dist",{recursive:true})
fs.writeFileSync("dist/app.css",`:root{--app-bg:#f6f7f9;--app-text:#18222e;--app-surface:white;--app-muted:#536273;--app-accent:#1263b8;--app-accent-soft:#edf5ff;--app-rule:#cdd5de;--app-rule-subtle:#dfe5eb;--app-focus:#458bde;--app-section:#f4f7fa;--app-card-shadow:0 1px 3px #14263806;--bc-panel-radius:14px}
*{box-sizing:border-box}body{margin:0 0 40px;font-family:system-ui,"Microsoft YaHei",sans-serif;color:var(--app-text)}button,textarea,input,select{font:inherit;color:inherit}button,summary{cursor:pointer}a{color:var(--app-accent)}.ta-intro{display:flex;align-items:center;justify-content:space-between;gap:10px}.lang{border:0;background:none;color:var(--app-accent)}small{color:var(--app-muted)}@media(max-width:600px){:root{--bc-container-inline:20px}}
${css.map(pair=>pair[1]).join("\n")}`)
fs.writeFileSync("dist/app.js",res.outputFiles[0].contents)
for(const suffix of ["",".worker"])fs.copyFileSync("node_modules/pdfjs-dist/build/pdf"+suffix+".min.mjs","dist/pdf"+suffix+".js")
fs.copyFileSync("THIRD-PARTY.txt","dist/THIRD-PARTY.txt")
fs.writeFileSync("dist/index.html",`<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="same-origin"><title>Target-to-Assay Explorer</title><link rel="icon" href="data:,"><link rel="stylesheet" href="./app.css"><script src="/ext-apps/_sdk/healsun-sdk.js"></script><script defer src="./app.js"></script></head><body><div id="app">正在加载…</div></body></html>`)
