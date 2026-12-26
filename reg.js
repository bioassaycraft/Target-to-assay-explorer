import { execFile } from "node:child_process";
import { randomUUID } from "node:crypto";
const tickets = new Map();
const allowed = (u) =>
  /^https:\/\/(www\.accessdata\.fda\.gov\/drugsatfda_docs|www\.ema\.europa\.eu\/en\/documents)\//.test(
    u,
  );
async function read(u, cap = 5000000) {
  if (
    !allowed(u) &&
    !/^https:\/\/www\.ema\.europa\.eu\/en\/medicines\/human\/EPAR\/[a-z0-9-]+$/.test(
      u,
    )
  )
    throw Error();
  const r = await fetch(u, {
    redirect: "error",
    signal: AbortSignal.timeout(22000),
  });
  if (!r.ok) throw Error();
  let size = 0,
    arr = [];
  for await (const x of r.body) {
    size += x.length;
    if (size > cap) throw Error();
    arr.push(x);
  }
  return Buffer.concat(arr);
}
function doc(url, type) {
  url = url.replace(/^http:/, "https:");
  let token;
  if (allowed(url) && /\.pdf/i.test(url)) {
    token = randomUUID();
    tickets.set(token, url);
    if (tickets.size > 5000) tickets.delete(tickets.keys().next().value);
  }
  return { url, type, token };
}
async function links(url) {
  const html = (await read(url)).toString();
  const list = new Map();
  const base = html.match(/var pdfBaseName\s*=\s*"([A-Za-z0-9]+)"/)?.[1];
  if (base)
    for (const m of html.matchAll(
      /if\s*\(pdfFiles\.(\w+) == 1\)\s*\{[^}]*?pdfBaseName \+ '([\w-]+\.pdf)[^>]*>([^<]+)/g,
    )) {
      if (new RegExp("\\b" + m[1] + ":\\s*1\\b").test(html)) {
        const u = new URL(base + m[2], url).href;
        list.set(u, doc(u, m[3]));
      }
    }
  for (const m of html.matchAll(/href\s*=\s*["']([^"']+\.pdf)["']/gi)) {
    try {
      const u = new URL(m[1], url).href;
      if (allowed(u) && (!u.includes("ema.europa") || u.endsWith("_en.pdf")))
        list.set(
          u,
          doc(u, decodeURIComponent(u.split("/").pop()).replace(/[-_]/g, " ")),
        );
    } catch {}
  }
  return [...list.values()].sort(
    (a, b) =>
      Number(/quality|chem|public assessment|cmc|review/i.test(b.type)) -
      Number(/quality|chem|public assessment|cmc|review/i.test(a.type)),
  );
}
export async function regulatory(k, q, json) {
  if (k === "pdf") {
    const u = tickets.get(q);
    if (!u) throw Error();
    const bytes = await read(u, 32000000);
    if (!bytes.subarray(0, 5).equals(Buffer.from("%PDF-"))) throw Error();
    const raw = await new Promise((resolve, reject) => {
      const c = execFile(
        "pdftotext",
        ["-layout", "-", "-"],
        { timeout: 18000, maxBuffer: 12000000 },
        (e, s) => (e ? reject(e) : resolve(s)),
      );
      c.stdin.on("error", () => {});
      c.stdin.end(bytes);
    });
    let section = "",
      hits = [];
    raw.split("\f").forEach((page, i) => {
      for (const line of page.split("\n").map((x) => x.trim())) {
        if (
          !/\.{3,}/.test(line) &&
          /^\d+(\.\d+)*\.?\s+[A-Z]/.test(line) &&
          line.length < 95
        )
          section = line;
        if (
          !/\.{3,}/.test(line) &&
          /bioassay|biological activity|potency|functional activity|binding activity|mechanism of action|analytical procedures|specifications|reference standard|quality aspects|stability.indicating/i.test(
            line,
          )
        )
          hits.push({ page: i + 1, section, line: line.slice(0, 290) });
      }
    });
    return { hits, text: raw.trim().length > 50 };
  }
  if (k === "ema") {
    const url = "https://www.ema.europa.eu/en/medicines/human/EPAR/" + q;
    return { url, docs: await links(url) };
  }
  let [name, id, page] = q.split("~"),
    skip = Number(page) * 20;
  let data;
  try {
    data = await json(
      "https://api.fda.gov/drug/drugsfda.json?search=" +
        encodeURIComponent(
          'products.active_ingredients.name:"' +
            name +
            '"' +
            (id ? " OR application_number:BLA" + id : ""),
        ) +
        "&limit=20&skip=" +
        skip,
    );
  } catch (e) {
    if (e.message === "404") return { rows: [], total: 0 };
    throw e;
  }
  const rows = data.results.map((x) => ({
    id: x.application_number,
    name: [...new Set(x.products.map((y) => y.brand_name))].join(", "),
    sub: x.submissions
      .map((s) => ({
        label: [
          s.submission_type,
          s.submission_number,
          s.submission_status,
          s.submission_status_date,
        ].join(" · "),
        docs: (s.application_docs || [])
          .filter((d) => d.url)
          .map((d) => doc(d.url, d.type)),
      }))
      .sort((a, b) => a.label.localeCompare(b.label)),
  }));
  let budget = 3;
  await Promise.all(
    rows.flatMap((x) =>
      x.sub.flatMap((s) =>
        s.docs
          .filter((d) => /TOC\.html/i.test(d.url) && budget-- > 0)
          .map(async (d) => {
            try {
              d.children = await links(d.url);
            } catch {
              d.failed = true;
            }
          }),
      ),
    ),
  );
  return { rows, total: data.meta.results.total };
}
