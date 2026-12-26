import { searchOnline } from "./online.js";
import { canonicalAlias, targetSearchAliases } from "./target-aliases.js";
const enc = encodeURIComponent;
const doc = (url, type) => ({ url: url.replace(/^http:/, "https:"), type });
export async function query(kind, q, signal) {
  const direct = (url, opts = {}) =>
    fetch(url, {
      ...opts,
      credentials: "omit",
      referrerPolicy: "no-referrer",
      signal: AbortSignal.any([signal, AbortSignal.timeout(30000)]),
    });
  async function json(url) {
    const r = await direct(url, {
      signal: AbortSignal.timeout(16000),
      redirect: "error",
    });
    if (!r.ok) throw Error(String(r.status));
    return r.json();
  }

  const names = q.split("×").map((x) => canonicalAlias(x).toUpperCase());
  if (kind === "drugs") {
    if (names.includes("CLDN18.2")) throw Error("isoform");
    const answers = await Promise.allSettled(
      names.map((targets) =>
        searchOnline(
          { targets, includeClinical: true },
          { fetcher: direct, signal },
        ),
      ),
    );
    const good = answers
      .filter((a) => a.status === "fulfilled")
      .map((a) => a.value);
    const ambiguous = answers.flatMap(
      (a) =>
        a.reason?.details?.candidates?.map((x) => ({
          input: a.reason.details.input,
          name: x.name,
          id: x.id,
        })) || [],
    );
    if (
      !ambiguous.length &&
      answers.some((x) => x.status === "rejected") &&
      !good.some((x) =>
        x.openTargetsChecks.some((y) => y.state?.startsWith("success")),
      )
    )
      throw Error("offline");
    if (!good.length && !ambiguous.length) throw answers[0].reason;
    const r = {
      drugs: good.flatMap((v) => v.drugs),
      sources: good.flatMap((v) => v.sources),
      openTargetsChecks: good.flatMap((v) => v.openTargetsChecks),
      openTargetsStatus:
        answers.length !== good.length ||
        good.some((v) => ["partial", "failed"].includes(v.openTargetsStatus))
          ? "partial"
          : good.some((v) => v.openTargetsStatus === "ok")
            ? "ok"
            : "not_queried",
    };
    return {
      ambiguous,
      drugs: r.drugs,
      sources: r.sources,
      status: r.openTargetsStatus,
      checks: r.openTargetsChecks,
    };
  }
  if (kind === "bio")
    return Promise.all(
      names.map(async (n) => {
        if (n === "CLDN18.2")
          return { n, info: "特定异构体，不能用 CLDN18 基因级记录替代。" };
        if (n === "CD3")
          return {
            n,
            info: "CD3 为复合物。请分别查询 CD3D、CD3E、CD3G 或 CD247 查看亚基注释。",
          };
        const data = await json(
          "https://rest.uniprot.org/uniprotkb/search?query=" +
            enc("gene_exact:" + n + " AND organism_id:9606 AND reviewed:true") +
            "&format=json&size=5",
        );
        const rows = data.results.filter((x) =>
          x.genes?.some((g) => g.geneName?.value.toUpperCase() === n),
        );
        if (rows.length !== 1)
          return { n, info: "未唯一匹配人源主基因名，请核查符号。" };
        const x = rows[0];
        return {
          n,
          id: x.primaryAccession,
          info: x.proteinDescription.recommendedName?.fullName?.value,
          notes: x.comments
            ?.filter((c) =>
              [
                "FUNCTION",
                "TISSUE SPECIFICITY",
                "SUBCELLULAR LOCATION",
              ].includes(c.commentType),
            )
            .map((c) => [
              c.commentType,
              [
                ...(c.texts || []).map((t) => t.value),
                ...(c.subcellularLocations || []).map((t) => t.location.value),
              ].join(" "),
            ]),
        };
      }),
    );
  if (kind === "papers")
    return (
      await json(
        "https://www.ebi.ac.uk/europepmc/webservices/rest/search?format=json&pageSize=15&query=" +
          enc(
            names
              .map(
                (n, i) =>
                  '(TITLE_ABS:"' +
                  n +
                  '" OR TITLE_ABS:"' +
                  (targetSearchAliases(n).find((x) => x !== n.toLowerCase()) ||
                    n) +
                  '")',
              )
              .join(" AND "),
          ),
      )
    ).resultList.result;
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
  return { rows, total: data.meta.results.total };
}
