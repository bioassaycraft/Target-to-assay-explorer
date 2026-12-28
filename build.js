import fs from "node:fs";
import { gzipSync } from "node:zlib";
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
            css.push(
              compileStyle({
                id,
                filename: path,
                source: style.content,
                scoped: style.scoped,
              }).code,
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
const pack = (data) => gzipSync(data, { level: 9 }).toString("base64");
const pdf = (s) =>
  pack(fs.readFileSync("node_modules/pdfjs-dist/build/pdf" + s + ".min.mjs"));
fs.writeFileSync(
  "Explorer.html",
  `<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer"><link rel="icon" href="data:,"><title>Target-to-Assay Explorer</title><style>
:root{--app-bg:#f6f7f9;--app-text:#18222e;--app-surface:white;--app-muted:#536273;--app-accent:#1263b8;--app-accent-soft:#edf5ff;--app-rule:#cdd5de;--app-rule-subtle:#dfe5eb;--app-focus:#458bde;--app-section:#f4f7fa;--app-card-shadow:0 1px 3px #14263806;--bc-panel-radius:14px}
*{box-sizing:border-box}body{margin:0 0 40px;font-family:system-ui,"Microsoft YaHei",sans-serif;color:var(--app-text)}button,textarea,input,select{font:inherit;color:inherit}button,summary{cursor:pointer}a{color:var(--app-accent)}.ta-intro{display:flex;align-items:center;justify-content:space-between;gap:10px}.lang{border:0;background:none;color:var(--app-accent)}small{color:var(--app-muted)}@media(max-width:600px){:root{--bc-container-inline:20px}}
${css.join("\n")}</style><div id="app">请使用新版 Chrome 或 Edge 打开</div><script>
async function unpack(s){return new Response(new Blob([Uint8Array.from(atob(s),c=>c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream("gzip"))).text()}
async function url(s){return URL.createObjectURL(new Blob([await unpack(s)],{type:"text/javascript"}))}
let mod;window.pdfModule=()=>mod??=(async()=>{const pdf=await import(await url("${pdf("")}"));pdf.GlobalWorkerOptions.workerSrc=await url("${pdf(".worker")}");return pdf})()
unpack("${pack(res.outputFiles[0].contents)}").then(code=>{const el=document.createElement("script");el.textContent=code;document.body.append(el)})
</script><!-- ${fs.readFileSync("THIRD-PARTY.txt", "utf8").replaceAll("--", "- -")} --></html>`,
);
