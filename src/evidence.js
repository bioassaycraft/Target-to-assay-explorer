import { sampleCatalog, regulatoryCd3Cd20 } from "./catalog.js";
import { canonicalTargetKey } from "./target-aliases.js";
export const core = (x) => x.toLowerCase().replace(/mab-[a-z]{4}$/, "mab");
export function mergeRecords(records) {
  const groups = new Map();
  for (const d of [...records].sort((a, b) =>
    JSON.stringify(a).localeCompare(JSON.stringify(b)),
  )) {
    const id = d.id || d.sourceId;
    const g = groups.get(id) || { ...d, records: [] };
    g.records.push(d);
    groups.set(id, g);
  }
  return [...groups.values()].map((g) => {
    const union = (k) =>
      [...new Set(g.records.flatMap((r) => r[k] || []))].sort();
    return {
      ...g,
      targetIds: union("targetIds"),
      mechanisms: union("mechanisms"),
      targetEvidence: union("targetEvidence"),
      sourceIds: union("sourceId"),
    };
  });
}
const tce = new Set([
  "mosunetuzumab",
  "glofitamab",
  "blinatumomab",
  "epcoritamab",
  "odronextamab",
  "teclistamab",
  "elranatamab",
]);
export function collect(term, remote = {}) {
  const wanted = term.split("×").map(canonicalTargetKey);
  const extra = ["tecvayli", "elrexfio"].map((slug, i) => ({
    drug: {
      name: ["teclistamab", "elranatamab"][i],
      brand: slug,
      targetIds: ["BCMA", "CD3"],
      sourceId: slug,
      mechanisms: ["BCMA × CD3 · T-cell engagement"],
      approval: { agency: "EMA", status: "approved" },
    },
    source: {
      id: slug,
      title: "EMA · SmPC §5.1",
      url:
        "https://www.ema.europa.eu/en/documents/product-information/" +
        slug +
        "-epar-product-information_en.pdf",
    },
  }));
  const pairs = [...regulatoryCd3Cd20, ...extra];
  const sources = [
    ...sampleCatalog.sources,
    ...pairs.map((x) => x.source),
    ...(remote.sources || []),
  ];
  const rows = new Map();
  for (const d of [
    ...sampleCatalog.drugs,
    ...pairs.map((x) => x.drug),
    ...mergeRecords(
      (remote.drugs || []).filter((x) => x.sourceId?.startsWith("ot-")),
    ),
  ]) {
    const ids = d.targetIds.map(canonicalTargetKey),
      count = wanted.filter((x) => ids.includes(x)).length;
    if (!count) continue;
    const key = core(d.name),
      s = sources.find((x) => x.id === d.sourceId);
    const trusted =
      !!s && !d.sourceId.startsWith("ot-") && s.verification !== "imported";
    if (rows.has(key) && trusted) continue;
    if (rows.has(key) && !trusted && rows.get(key).trusted) {
      rows.get(key).additional = s;
      (rows.get(key).linked ||= []).push(d);
      continue;
    }
    const tags = trusted
      ? tce.has(key)
        ? ["BsAb", "TCE"]
        : [
              "rituximab",
              "obinutuzumab",
              "ofatumumab",
              "ocrelizumab",
              "ublituximab",
            ].includes(key)
          ? ["mAb"]
          : ["待核实"]
      : [d.molecularFormat || "待核实"];
    if (!trusted && /\bantibody.drug conjugate\b/i.test(d.mechanisms.join(" ")))
      tags.push("ADC");
    const match =
      count < wanted.length
        ? "部分匹配"
        : !trusted
          ? "待核实"
          : ids.length === wanted.length
            ? "完全匹配"
            : "包含全部";
    rows.set(trusted ? key : d.id || d.sourceId, {
      ...d,
      key,
      s,
      trusted,
      tags,
      match,
      agency: trusted ? d.approval.agency : "待核实",
    });
  }
  const order = ["完全匹配", "包含全部", "待核实", "部分匹配"];
  return [...rows.values()].sort(
    (a, b) =>
      order.indexOf(a.match) - order.indexOf(b.match) ||
      a.name.localeCompare(b.name),
  );
}
