import { handleSupplement, supplementActions } from "./target-explorer-supplements.js";
import { fetchEmaApprovals } from "../lib/target-explorer/approval-records.js";
import { queryMechanisms } from "../lib/target-explorer/live-mechanisms.js";
import { researchGroups } from "../lib/target-explorer/research.js";
import { SearchError, searchDrugs } from "../lib/target-explorer/search.js";
let inFlightMechanismQueries = 0;
let inFlightInvestigationalQueries = 0;
const discoveryCache = new Map();
const prefix = "/api/v1/target-explorer/";
const json = (value, status = 200, extra = {}) =>
  Response.json(value, {
    status,
    headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", ...extra },
  });

export async function handleTargetExplorer(request, env = {}) {
  const path = new URL(request.url).pathname;
  const action = path.slice(prefix.length);
  const expected = ["mechanisms", "investigational-discovery", "ema-approvals",  ...supplementActions].includes(action) ? "POST" : "GET";
  if (request.method !== expected)
    return json({ error: { code: "method_not_allowed" } }, 405, { Allow: expected });

  if (!["mechanisms", "investigational-discovery", "ema-approvals",  ...supplementActions].includes(action)) return json({ error: { code: "not_found" } }, 404);
  if (!request.headers.get("content-type")?.includes("application/json"))
    return json({ error: { code: "unsupported_media_type" } }, 415);
  // Bound the stream, including chunked requests without Content-Length.
  const reader = request.body?.getReader();
  const chunks = [];
  let size = 0;
  if (reader) {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > 8192) {
        await reader.cancel();
        return json({ error: { code: "payload_too_large" } }, 413);
      }
      chunks.push(value);
    }
  }
  let body;
  try {
    body = JSON.parse(await new Blob(chunks).text());
  } catch {
    return json({ error: { code: "invalid_json" } }, 400);
  }
  try {
    if (!body || typeof body !== "object" || Array.isArray(body)) return json({error:{code:"invalid_query"}},422);
    if (supplementActions.includes(action)) return handleSupplement(action, body, json, request.signal);
    if (action === "ema-approvals") {
      const names = body?.names;
      if (!Array.isArray(names) || names.length > 50 || names.some((name) =>
        typeof name !== "string" || !name.trim() || name.length > 140))
        return json({ error: { code: "invalid_names" } }, 422);
      try {
        const signal = AbortSignal.any([request.signal, AbortSignal.timeout(12000)]);
        return json({ records: await fetchEmaApprovals(names, { signal }) });
      } catch {
        return json({ error: { code: "ema_unavailable" } }, 502);
      }
    }
    if (action === "investigational-discovery") {
      const key = JSON.stringify(body);
      const cached = discoveryCache.get(key);
      if (cached?.expires > Date.now()) return json(cached.data);
      if (inFlightInvestigationalQueries >= 2) return json({ error: { code: "busy" } }, 429);
      inFlightInvestigationalQueries++;
      try {
        const signal = AbortSignal.any([request.signal, AbortSignal.timeout(36000)]);
        const result = await queryMechanisms(body, { signal });
        const resultCatalog = result.catalog;
        const combinations = researchGroups(searchDrugs({ targets: result.resolvedTargets.map(({ id }) => id),
          matchMode: "verified_scope", includeClinical: true }, resultCatalog))
          .map(({ key, targetIds }) => ({ key, targetIds }));
        const data = {
          catalog: { ...resultCatalog, drugs: resultCatalog.drugs.map((drug) => {
            const compact = { ...drug };
            delete compact.normalizedTargetEvidence;
            delete compact.mechanismRecords;
            return compact;
          }) },
          combinations, sourceChecks: result.sourceChecks,
        };
        if (!result.partialFailures.length && !signal.aborted) {
          discoveryCache.set(key, { data, expires: Date.now() + 300000 });
          if (discoveryCache.size > 12) discoveryCache.delete(discoveryCache.keys().next().value);
        }
        return json(data);
      } finally {
        inFlightInvestigationalQueries--;
      }
    }
    if (action === "mechanisms") {
      if (inFlightMechanismQueries >= 6)
        return json({ error: { code: "busy" } }, 429, { "Retry-After": "3" });
      inFlightMechanismQueries += 1;
      try {
        const signal = AbortSignal.any([request.signal, AbortSignal.timeout(36000)]);
        return json(await queryMechanisms(body, { signal }));
      } finally {
        inFlightMechanismQueries -= 1;
      }
    }
    return json({error:{code:"not_found"}},404);
  } catch (error) {
    if (error instanceof SearchError)
      return json({ error: { code: error.code, ...error.details } }, 422);
    return json({ error: { code: "internal_error" } }, 500);
  }
}

