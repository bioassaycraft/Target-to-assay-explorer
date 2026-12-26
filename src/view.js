import { query } from "./direct.js";
import { canonicalAlias } from "./target-aliases.js";
import { collect } from "./evidence.js";
const $ = (s) => document.querySelector(s),
  out = $("#result"),
  esc = (x) =>
    String(x ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;"),
  enc = encodeURIComponent;
const link = (u, t) =>
  /^https:\/\/(www\.accessdata\.fda\.gov|www\.ema\.europa\.eu|platform\.opentargets\.org|europepmc\.org|www\.uniprot\.org|clinicaltrials\.gov|www\.ebi\.ac\.uk|www\.genenames\.org)\//.test(
    u,
  )
    ? '<a target="_blank" rel="noopener noreferrer" href="' +
      esc(u) +
      '">' +
      esc(t) +
      " ↗</a>"
    : "";
const keys = ["drugs", "bio", "papers", "drugs"];
let term = "CD20×CD3",
  data = {},
  tab = 0,
  rows = [],
  selected,
  controller,
  stamp = "内置参考记录 · 点击检索更新",
  filters = {},
  cache = new Map(),
  scrolls = {};
const mode = (m) => {
  document.body.dataset.mode = m;
  document.body.classList.toggle(
    "opened",
    tab === 3 || (m === "B" && innerWidth >= 930),
  );
  $("#a").setAttribute("aria-pressed", m === "A");
  $("#b").setAttribute("aria-pressed", m === "B");
};
$("#a").onclick = () => mode("A");
$("#b").onclick = () => mode("B");
mode(document.body.dataset.mode);
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") document.body.classList.remove("opened");
});
const page = (k, q) => {
  const path = k + ":" + q;
  if (!cache.has(path))
    cache.set(
      path,
      query(k, q, controller?.signal || new AbortController().signal),
    );
  return cache.get(path);
};
const overview = (id) =>
  link(
    "https://www.accessdata.fda.gov/scripts/cder/daf/index.cfm?event=overview.process&ApplNo=" +
      id.replace(/\D/g, ""),
    "Application Overview",
  );
const clean = (x) =>
  x
    .normalize("NFKC")
    .trim()
    .replace(/[‐‑–—]/g, "-")
    .replace(/\s*[+,，×]\s*/g, "×");
function updateSources() {
  $("#sources").innerHTML = Object.entries({
    drugs: "Open Targets",
    bio: "UniProt",
    papers: "Europe PMC",
  })
    .map(([k, name]) => {
      const v = data[k];
      const status = !v
        ? "查询中"
        : v.error
          ? "未取得数据"
          : k === "drugs"
            ? { ok: "已连接", partial: "部分返回", not_queried: "无实时记录" }[
                v.status
              ] || "待核对"
            : k === "bio"
              ? v.filter((x) => x.id).length + " 个蛋白"
              : v.length + " 篇";
      return "<span>" + name + " · " + esc(status) + "</span>";
    })
    .join("");
}
$("#hint").textContent =
  "仅输入公开靶点，最多 3 个。点击检索后直接查询外部数据库。";
$("#q").oninput = () => $("#q").setCustomValidity("");
$("form").onsubmit = (e) => {
  e.preventDefault();
  const parts = clean($("#q").value)
    .split("×")
    .map((x) => canonicalAlias(x.trim()).toUpperCase());
  if (
    parts.length > 3 ||
    parts.some(
      (x) => !(/^[A-Z0-9][A-Z0-9-]{0,19}$/.test(x) || x === "CLDN18.2"),
    )
  ) {
    $("#q").setCustomValidity("请输入基因符号或已支持的别名");
    $("#q").reportValidity();
    return;
  }
  term = [...new Set(parts)].join("×");
  controller?.abort();
  controller = new AbortController();
  const c = controller;
  filters = {};
  cache = new Map();
  scrolls = {};
  selected = null;
  tab = 0;
  document.body.classList.remove("opened");
  stamp = new Date().toLocaleString();
  data = {};
  updateSources();
  render();
  for (const k of ["drugs", "bio", "papers"])
    page(k, term)
      .catch((e) => ({ error: e.message }))
      .then((v) => {
        if (c === controller) {
          data[k] = v;
          updateSources();
          if (keys[tab] === k) render();
        }
      });
};
function documentList(docs) {
  return docs
    .map(
      (d) =>
        '<div class="doc">' +
        link(d.url, d.type) +
        (d.children?.length
          ? documentList(d.children)
          : /TOC\.html/i.test(d.url)
            ? "<small>请打开原目录核对文件</small>"
            : "") +
        "</div>",
    )
    .join("");
}
async function regulator(d, k, box, n = 0) {
  const slug = (
    {
      rituximab: "mabthera",
      obinutuzumab: "gazyvaro",
      ofatumumab: "kesimpta",
      epcoritamab: "tepkinly",
    }[d.key] ||
    d.brand?.split(" ")[0] ||
    ""
  ).toLowerCase();
  if (k === "ema") {
    box.innerHTML =
      slug && d.trusted
        ? link(
            "https://www.ema.europa.eu/en/medicines/human/EPAR/" + enc(slug),
            "EPAR · " + slug,
          )
        : "请通过上方 EMA 检索核实产品。";
    if (d.key === "mosunetuzumab")
      box.innerHTML +=
        "<br>" +
        link(
          "https://www.ema.europa.eu/en/documents/assessment-report/lunsumio-epar-public-assessment-report_en.pdf#page=14",
          "Assessment Report · Quality §2.4",
        );
    return;
  }
  try {
    const v = await page(
      k,
      d.key +
        "~" +
        (d.approval.identifier?.match(/BLA (\d+)/)?.[1] || "") +
        "~" +
        n,
    );
    {
      box.innerHTML =
        "<small>申请检索结果 " +
        v.total +
        " 条 · 请核对成分及产品</small>" +
        v.rows
          .map(
            (x) =>
              "<details open><summary>" +
              esc(x.id + " · " + x.name) +
              "</summary>" +
              overview(x.id) +
              x.sub
                .map(
                  (s) =>
                    "<details " +
                    (s.label.startsWith("ORIG") ? "open" : "") +
                    "><summary>" +
                    esc(s.label) +
                    " (" +
                    s.docs.length +
                    ")</summary>" +
                    (documentList(s.docs) || "未列出公开文件") +
                    "</details>",
                )
                .join("") +
              "</details>",
          )
          .join("");
      if (v.total > (n + 1) * 20) {
        const more = document.createElement("button");
        more.textContent = "更多申请";
        box.append(more);
        more.onclick = () => {
          const next = document.createElement("div");
          more.replaceWith(next);
          regulator(d, k, next, n + 1);
        };
      }
    }
  } catch {
    box.textContent = "openFDA 读取失败，请重试检索或打开官方入口。";
  }
}
function detail(d) {
  const box = $("aside");
  if (!box) return;
  if (!d) {
    box.textContent = empty();
    return;
  }
  selected = d.sourceId;
  box.innerHTML =
    "<small>" +
    esc(d.match) +
    " · " +
    esc(d.trusted ? "整理记录" : "数据库候选") +
    '</small><div class="line"><h2>' +
    esc(d.name) +
    '</h2><button id="copy">复制名称</button></div><small>' +
    esc(d.brand) +
    " · " +
    esc(d.tags.join(" / ")) +
    "</small><p>" +
    esc(d.mechanisms.join(" · ")) +
    "</p>" +
    link(d.s?.url, d.s?.title) +
    " " +
    (d.additional ? link(d.additional.url, "数据库记录") : "") +
    "<p>" +
    esc(d.approval.identifier) +
    " " +
    esc(d.approval.initialYear) +
    " · " +
    esc(d.s?.locator) +
    " " +
    esc(d.s?.checkedAt) +
    "</p><details><summary>关联实体与研究阶段</summary>" +
    esc(d.targetIds.join(" · ")) +
    "<p>数据库最高阶段 " +
    esc(d.clinicalStage || "未列出") +
    "，不代表当前上市状态。</p>" +
    link("https://clinicaltrials.gov/search?term=" + enc(d.key), "临床试验") +
    "</details><h3>监管资料</h3>" +
    (d.approval.identifier?.startsWith("BLA")
      ? overview(d.approval.identifier) + " · "
      : "") +
    link(
      "https://www.ema.europa.eu/en/search?search_api_fulltext=" + enc(d.key),
      "EMA 检索",
    ) +
    '<div class="actions"><button id="reg">查看 FDA 与 EMA 文件</button></div><div id="regbody"></div>';
  $("#copy").onclick = async (e) => {
    try {
      await navigator.clipboard.writeText(d.name);
      e.target.textContent = "已复制";
    } catch {
      e.target.textContent = "请选中名称复制";
    }
  };
  $("#reg").onclick = () => {
    const target = $("#regbody");

    target.innerHTML =
      '<small>openFDA 返回申请记录。审评目录及 PDF 请在官方页面打开。</small><h3>FDA</h3><div class="us">查询中…</div><h3>EMA</h3><div class="eu">查询中…</div>';
    if (d.key === "mosunetuzumab")
      target.insertAdjacentHTML(
        "beforeend",
        "<h3>已核对的原文</h3>" +
          link(
            "https://www.accessdata.fda.gov/drugsatfda_docs/nda/2023/761263Orig1s000ChemR.pdf#page=32",
            "FDA · Product Quality Review 第 32 页",
          ) +
          "<p>本页出现与靶点不一致的 VEGF 文字，需核对上下文。</p>",
      );
    regulator(d, "fda", target.querySelector(".us"));
    regulator(d, "ema", target.querySelector(".eu"));
  };
  if (tab === 3) $("#reg").click();
  if (d.id?.startsWith("CHEMBL"))
    box.insertAdjacentHTML(
      "beforeend",
      link(
        "https://www.ebi.ac.uk/chembl/explore/compound/" + enc(d.id),
        "ChEMBL · " + d.id,
      ),
    );
  box.insertAdjacentHTML(
    "afterbegin",
    '<button class="close" aria-label="关闭详情">×</button>',
  );
  box.querySelector(".close").onclick = () =>
    document.body.classList.remove("opened");
  const records = [
    ...(d.records || []),
    ...(d.linked || []).flatMap((x) => x.records || []),
  ];
  if (records.length)
    box.insertAdjacentHTML(
      "beforeend",
      "<details><summary>实时关联证据 · " +
        records.length +
        "</summary>" +
        records
          .map(
            (x) =>
              "<p>" +
              esc(x.targetIds.join(" · ")) +
              "<br>" +
              esc(x.mechanisms.join(" / ")) +
              "</p>",
          )
          .join("") +
        "</details>",
    );
  box.scrollTop = 0;
}
function empty() {
  return data.drugs?.error
    ? "实时查询失败，不能判断是否有匹配药物。"
    : controller && !data.drugs
      ? "正在查询…"
      : rows.length
        ? "当前筛选下没有记录。"
        : "未找到可展示记录，请核查来源状态。";
}
function table() {
  const list = rows.filter(
    (d) =>
      (!filters.text ||
        (d.name + " " + d.brand)
          .toLowerCase()
          .includes(filters.text.toLowerCase())) &&
      ["match", "tags", "agency"].every(
        (k) => !filters[k] || [d[k]].flat().includes(filters[k]),
      ),
  );
  const main = list.filter((x) => ["完全匹配", "包含全部"].includes(x.match));
  const buttons = (arr) =>
    arr
      .map(
        (d) =>
          '<button class="drug" data-row="' +
          rows.indexOf(d) +
          '"><span><b>' +
          esc(d.name) +
          "</b><small>" +
          esc(d.brand || d.clinicalStage) +
          '</small></span><span class="wide">' +
          esc(d.targetIds.slice(0, 4).join(" · ")) +
          (d.targetIds.length > 4 ? " …" : "") +
          '</span><span class="wide moa" title="' +
          esc(d.mechanisms.join(" / ")) +
          '">' +
          esc(d.mechanisms.join(" / ")) +
          "</span><span>" +
          esc(d.tags.join(" / ")) +
          "</span><span>" +
          esc(d.match) +
          "</span><span>" +
          esc(d.agency) +
          "</span></button>",
      )
      .join("");
  out.innerHTML =
    '<div class="split"><div class="panel"><div class="drug labels"><span>药物 / 商品名</span><span class="wide">关联靶点</span><span class="wide">作用机制</span><span>分子形式</span><span>靶点关系</span><span>批准证据</span></div>' +
    (buttons(main) ||
      "<p>" + (list.length ? "当前仅有候选或部分匹配" : empty()) + "</p>") +
    ["待核实", "部分匹配"]
      .map((m) => {
        const a = list.filter((d) => d.match === m);
        return a.length
          ? "<details " +
              (filters.match === m || m === "待核实" ? "open" : "") +
              "><summary>" +
              m +
              " · " +
              a.length +
              "</summary>" +
              buttons(a) +
              "</details>"
          : "";
      })
      .join("") +
    "</div><aside></aside></div>";
  if (innerWidth >= 930 && list.length && document.body.dataset.mode === "B")
    document.body.classList.add("opened");
  const panel = $(".panel");
  panel.insertAdjacentHTML(
    "afterbegin",
    '<div class="count">匹配 ' +
      main.length +
      "　·　待核实 " +
      list.filter((x) => x.match === "待核实").length +
      "　·　部分匹配 " +
      list.filter((x) => x.match === "部分匹配").length +
      "</div>",
  );
  const choose = (d) => {
    detail(d);
    out.querySelectorAll("[data-row]").forEach((b) => {
      const on = rows[b.dataset.row] === d;
      b.setAttribute("aria-pressed", on);
      if (on && b.closest("details")) b.closest("details").open = true;
    });
  };
  out.querySelectorAll("[data-row]").forEach(
    (b) =>
      (b.onclick = () => {
        document.body.classList.add("opened");
        choose(rows[b.dataset.row]);
      }),
  );
  choose(
    list.find((d) => d.sourceId === selected) ||
      main[0] ||
      list.find((d) => d.match === "待核实") ||
      (filters.match ? list[0] : null),
  );
}
function render() {
  $("nav").innerHTML = ["药物与机制", "靶点概览", "研究文献", "审评资料"]
    .map(
      (x, i) => '<button aria-pressed="' + (tab === i) + '">' + x + "</button>",
    )
    .join("");
  document.querySelectorAll("nav button").forEach(
    (b, i) =>
      (b.onclick = () => {
        scrolls[tab] = scrollY;
        tab = i;
        document.body.classList.toggle("opened", tab === 3);
        render();
        scrollTo(0, scrolls[i] || 0);
      }),
  );
  const r = data[keys[tab]];
  $("#summary").innerHTML =
    '<div class="line"><h1>' +
    esc(term.replaceAll("×", " × ")) +
    "</h1><small>" +
    esc(stamp) +
    "</small></div>";
  $("#filters").innerHTML = "";
  if (tab === 1 || tab === 2) {
    if (!r || r.error) {
      out.textContent = r?.error
        ? "查询未完成"
        : !controller
          ? "点击顶部检索获取实时数据。"
          : "查询中…";
      return;
    }
    out.innerHTML =
      tab === 1
        ? r
            .map(
              (x) =>
                '<div class="sheet"><h2>' +
                esc(x.n) +
                " " +
                link(
                  "https://www.genenames.org/tools/search/#!/?query=" +
                    enc(x.n),
                  "HGNC",
                ) +
                " " +
                (x.id
                  ? link("https://www.uniprot.org/uniprotkb/" + x.id, x.id)
                  : "") +
                "</h2><p>" +
                esc(x.info) +
                "</p>" +
                (x.notes || [])
                  .map(([k, v]) => "<b>" + esc(k) + "</b><p>" + esc(v) + "</p>")
                  .join("") +
                "</div>",
            )
            .join("")
        : "标题与摘要检索 · 最多 15 条，实际返回 " +
          r.length +
          r
            .map(
              (x) =>
                '<div class="sheet">' +
                link(
                  "https://europepmc.org/article/" +
                    enc(x.source) +
                    "/" +
                    enc(x.id),
                  x.title,
                ) +
                "<br>" +
                esc(x.journalTitle) +
                " · " +
                esc(x.pubYear) +
                "</div>",
            )
            .join("");
    return;
  }
  rows = collect(term, r);
  const state = term.includes("CLDN18.2")
    ? "异构体未获得特异证据，不合并 CLDN18"
    : r?.error
      ? "远程查询未完成 · 仅本地资料"
      : !r
        ? controller
          ? "实时查询中…"
          : "本地资料"
        : r.status === "ok"
          ? "已合并数据库候选 · 展开待核实查看"
          : r.status === "partial"
            ? "部分来源未完成"
            : "没有可用的实时药物记录";
  $("#filters").innerHTML =
    '<div class="line"><input id="find" placeholder="筛选药物或商品名" value="' +
    esc(filters.text) +
    '">' +
    ["match", "tags", "agency"]
      .map(
        (k, i) =>
          '<select aria-label="' +
          k +
          '"><option value="">' +
          ["全部关系", "分子形式", "批准证据"][i] +
          "</option>" +
          [...new Set(rows.flatMap((d) => d[k]))]
            .map(
              (v) =>
                "<option " +
                (filters[k] === v ? "selected" : "") +
                ">" +
                esc(v) +
                "</option>",
            )
            .join("") +
          "</select>",
      )
      .join("") +
    "</div><p>" +
    esc(state) +
    " · 本地参考 " +
    rows.filter((d) => d.trusted).length +
    " · 实时候选（去重后新增） " +
    rows.filter((d) => !d.trusted).length +
    "</p>";
  $("#filters .line").insertAdjacentHTML(
    "beforeend",
    '<input type="range" id="width" aria-label="详情面板宽度" title="调整详情宽度" min="31" max="50" value="' +
      (parseInt(document.body.style.getPropertyValue("--side")) || 39) +
      '">',
  );
  $("#width").oninput = (e) =>
    document.body.style.setProperty("--side", e.target.value + "%");
  for (const item of r?.ambiguous || []) {
    const b = document.createElement("button");
    b.textContent = item.input + " → " + item.name + " · " + item.id;
    b.onclick = () => {
      $("#q").value = term
        .split("×")
        .map((x) => (x === item.input ? item.name : x))
        .join("×");
      $("form").requestSubmit();
    };
    $("#filters").append(b);
  }
  $("#find").oninput = (e) => {
    filters.text = e.target.value;
    table();
  };
  document.querySelectorAll("select").forEach(
    (b) =>
      (b.onchange = () => {
        filters[b.getAttribute("aria-label")] = b.value;
        table();
      }),
  );
  table();
}
render();

matchMedia("(max-width:929px)").addEventListener("change", () =>
  mode(document.body.dataset.mode),
);
