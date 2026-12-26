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
const file = location.protocol === "file:",
  keys = ["drugs", "bio", "papers", "drugs"];
let term = "CD20×CD3",
  data = {},
  tab = 0,
  rows = [],
  selected,
  controller,
  stamp = "本地参考目录",
  filters = {},
  cache = new Map(),
  scrolls = {};
const page = (k, q) => {
  const path = "api/" + k + "?q=" + enc(q);
  if (!cache.has(path))
    cache.set(
      path,
      fetch(path, { signal: controller.signal }).then(async (r) => {
        const v = await r.json();
        if (!r.ok) throw Error(v.error || r.status);
        return v;
      }),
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
$("#hint").textContent = file
  ? "离线目录 · CD20、CD19、BCMA、CD3 及 CD20 示例。完整检索请使用网关。"
  : "仅限公开靶点，最多 3 个，用 × 分隔。检索词将发送至外部数据库。";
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
  stamp = file ? "离线目录" : new Date().toLocaleString();
  data = file && term === "MS4A1" ? { ...example } : {};
  if (file && data.drugs) stamp = "CD20 快照 · 2026-12-26";
  render();
  if (!file)
    for (const k of ["drugs", "bio", "papers"])
      page(k, term)
        .catch((e) => ({ error: e.message }))
        .then((v) => {
          if (c === controller) {
            data[k] = v;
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
        (d.token
          ? '<button data-token="' + esc(d.token) + '">定位原文</button>'
          : "") +
        (d.children?.length
          ? documentList(d.children)
          : /TOC\.html/i.test(d.url)
            ? "<small>请打开原目录核对文件</small>"
            : "") +
        "</div>",
    )
    .join("");
}
function locate(el) {
  el.querySelectorAll("[data-token]").forEach(
    (b) =>
      (b.onclick = async () => {
        b.disabled = true;
        b.textContent = "解析中…";
        try {
          const v = await page("pdf", b.dataset.token),
            url = b.parentNode.querySelector("a").href.split("#")[0];
          b.outerHTML =
            "<details open><summary>" +
            (!v.text
              ? "正文不可提取"
              : v.hits.length +
                " 处命中 · 请核读上下文，章节为推测，不能据此认定产品方法") +
            '</summary><div class="hits">' +
            v.hits
              .map(
                (h) =>
                  "<p>" +
                  link(url + "#page=" + h.page, "PDF " + h.page) +
                  " " +
                  esc(h.section) +
                  "<br>" +
                  esc(h.line) +
                  "</p>",
              )
              .join("") +
            "</div></details>";
        } catch {
          b.textContent = "无法解析，请查原文";
        }
      }),
  );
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
  if (k === "ema" && (!slug || !d.trusted)) {
    box.textContent = "未核定 EPAR 产品名，请使用官方检索。";
    return;
  }
  try {
    const v = await page(
      k,
      k === "ema"
        ? slug
        : d.key +
            "~" +
            (d.approval.identifier?.match(/BLA (\d+)/)?.[1] || "") +
            "~" +
            n,
    );
    if (k === "ema")
      box.innerHTML =
        link(v.url, "EPAR · " + slug) +
        (documentList(v.docs) || " 未提取到英文文件");
    else {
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
    locate(box);
  } catch {
    box.textContent = "未取得资料，请查官方入口。";
  }
}
function detail(d) {
  const box = $("aside");
  if (!box) return;
  if (!d) {
    box.textContent = "没有符合筛选条件的记录";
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
    if (file || !controller) {
      target.innerHTML =
        file && d.key === "rituximab"
          ? example.fda
              .map((x) => overview(x.id) + documentList(x.docs))
              .join("")
          : "请在联网版提交检索后加载。";
      return;
    }
    target.innerHTML =
      '<h3>FDA</h3><div class="us">查询中…</div><h3>EMA</h3><div class="eu">查询中…</div>';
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
  box.scrollTop = 0;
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
          "</small></span><span>" +
          esc(d.tags.join(" / ")) +
          "</span><span>" +
          esc(d.match) +
          "</span><span>" +
          esc(d.agency) +
          "</span></button>",
      )
      .join("");
  out.innerHTML =
    '<div class="split"><div class="panel"><div class="drug labels"><span>药物 / 商品名</span><span>分子形式</span><span>靶点关系</span><span>批准证据</span></div>' +
    (buttons(main) || "<p>无已确认匹配，请核查候选及来源状态。</p>") +
    ["待核实", "部分匹配"]
      .map((m) => {
        const a = list.filter((d) => d.match === m);
        return a.length
          ? "<details " +
              (filters.match === m || (!main.length && m === "待核实")
                ? "open"
                : "") +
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
        choose(rows[b.dataset.row]);
        if (innerWidth < 850) $("aside").scrollIntoView();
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
        : file || !controller
          ? "请在联网版检索，或离线查询 CD20 示例。"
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
          ? "已合并数据库候选"
          : "来源有限 · " + r.status;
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
    " · 关联记录需核实直接结合，批准证据仅列已整理来源。</p>";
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
