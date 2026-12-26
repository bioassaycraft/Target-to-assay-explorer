(() => {
  // src/provider-status.js
  function providerIssue(error) {
    const status = error?.details?.status ?? Number(error?.message?.match(/^upstream_(\d{3})$/)?.[1]);
    if (status === 429) return { state: "rate_limited", status };
    if (status) return { state: "upstream_error", status };
    if (error?.name === "TimeoutError") return { state: "timeout" };
    if (error?.name === "AbortError") return { state: "cancelled" };
    if (error?.name === "SyntaxError" || /^unexpected_/.test(error?.message))
      return { state: "parse_error" };
    if (error?.details?.reason === "graphql_errors")
      return { state: "upstream_error", reason: "graphql_errors" };
    return { state: "unavailable" };
  }

  // src/catalog.js
  var checkedAt = "2026-11-10";
  var targets = [
    {
      id: "CD3",
      label: "CD3",
      kind: "complex",
      aliases: ["CD3 complex"],
      sourceId: "blincyto-label"
    },
    { id: "CD19", label: "CD19", kind: "protein", aliases: [], sourceId: "blincyto-label" },
    { id: "CD20", label: "CD20", kind: "protein", aliases: [], sourceId: "lunsumio-label" }
  ];
  var sources = [
    {
      id: "blincyto-label",
      recordId: "125557s030",
      title: "FDA \xB7 BLINCYTO prescribing information (2024)",
      url: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2024/125557s030lbl.pdf",
      locator: "Highlights; sections 1 and 12.1",
      checkedAt,
      verification: "reviewed"
    },
    {
      id: "lunsumio-label",
      recordId: "761263s010",
      title: "FDA \xB7 LUNSUMIO prescribing information (2026)",
      url: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/761263s010lbl.pdf",
      locator: "Highlights; sections 1 and 12.1",
      checkedAt,
      verification: "reviewed"
    },
    {
      id: "columvi-label",
      recordId: "761309s006",
      title: "FDA \xB7 COLUMVI prescribing information (2026)",
      url: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/761309s006lbl.pdf",
      locator: "Highlights; sections 1 and 12.1",
      checkedAt,
      verification: "reviewed"
    }
  ];
  var drugs = [
    {
      id: "blinatumomab",
      name: "blinatumomab",
      brand: "BLINCYTO",
      molecularFormat: "Bispecific antibody",
      actionType: "T-cell engagement",
      mechanisms: ["Binds CD19 on B cells and CD3 on T cells, promoting T-cell-mediated killing of CD19-expressing cells."],
      targetIds: ["CD3", "CD19"],
      sourceId: "blincyto-label",
      approval: { agency: "FDA", identifier: "BLA 125557", status: "approved", initialYear: 2014 },
      verification: "reviewed",
      updatedAt: checkedAt
    },
    {
      id: "mosunetuzumab-axgb",
      name: "mosunetuzumab-axgb",
      brand: "LUNSUMIO",
      molecularFormat: "Bispecific antibody",
      actionType: "T-cell engagement",
      mechanisms: ["Engages CD20 on B cells and CD3 on T cells, inducing T-cell-mediated lysis of CD20-expressing cells."],
      targetIds: ["CD3", "CD20"],
      sourceId: "lunsumio-label",
      approval: { agency: "FDA", identifier: "BLA 761263", status: "approved", initialYear: 2022 },
      verification: "reviewed",
      updatedAt: checkedAt
    },
    {
      id: "glofitamab-gxbm",
      name: "glofitamab-gxbm",
      brand: "COLUMVI",
      molecularFormat: "Bispecific antibody",
      actionType: "T-cell engagement",
      mechanisms: ["Engages CD20 on B cells and CD3 on T cells, redirecting T cells to lyse CD20-expressing cells."],
      targetIds: ["CD3", "CD20"],
      sourceId: "columvi-label",
      approval: { agency: "FDA", identifier: "BLA 761309", status: "approved", initialYear: 2023 },
      verification: "reviewed",
      updatedAt: checkedAt
    }
  ];
  var catalog = { targets, sources, drugs };
  var cd20Example = [
    { name: "rituximab", brand: "Rituxan", application: "103705", year: 1997, epar: "mabthera" },
    { name: "obinutuzumab", brand: "Gazyva", application: "125486", year: 2013, epar: "gazyvaro" },
    { name: "ofatumumab", brand: "Arzerra / Kesimpta", application: "125326", year: 2009, epar: "kesimpta" },
    { name: "ocrelizumab", brand: "Ocrevus", application: "761053", year: 2017, epar: "ocrevus" },
    { name: "ublituximab-xiiy", brand: "Briumvi", application: "761238", year: 2022, epar: "briumvi" }
  ];
  var sampleCatalog = {
    targets,
    drugs: [
      ...drugs,
      ...cd20Example.map(({ name, brand, application, year }) => ({
        id: name,
        name,
        brand,
        targetIds: ["CD20"],
        mechanisms: ["Antibody-mediated cell killing"],
        sourceId: `${name}-epar`,
        approval: {
          agency: "FDA",
          identifier: `BLA ${application}`,
          status: "approved",
          initialYear: year
        },
        verification: "reviewed",
        updatedAt: "2026-11-11"
      }))
    ],
    sources: [
      ...sources,
      ...cd20Example.map(({ name, epar }) => ({
        id: `${name}-epar`,
        title: `EMA \xB7 ${name} medicine overview`,
        url: `https://www.ema.europa.eu/en/medicines/human/EPAR/${epar}`,
        locator: "How does the medicine work?",
        checkedAt: "2026-11-11",
        verification: "reviewed"
      }))
    ]
  };
  var regulatoryCd3Cd20 = [
    {
      drug: {
        id: "epcoritamab-bysp",
        name: "epcoritamab-bysp",
        brand: "Epkinly / Tepkinly",
        aliases: ["epcoritamab", "GEN3013", "DuoBody-CD3xCD20"],
        sourceId: "epcoritamab-fda",
        targetIds: ["CD3", "CD20"],
        mechanisms: ["Bridges CD3 on T cells and CD20 on B cells, promoting T-cell-mediated killing of CD20-expressing cells."],
        molecularFormat: "Bispecific antibody",
        actionType: "T-cell engagement",
        approval: { agency: "FDA", identifier: "BLA 761324", status: "approved", initialYear: 2023 },
        regulatoryApprovals: [
          { agency: "FDA", identifier: "BLA 761324", status: "approved", date: "2023-05-19", url: "https://www.accessdata.fda.gov/scripts/purplebooksearch/index.cfm?blaNo=761324&event=productdetails" },
          { agency: "EMA", identifier: "EMEA/H/C/005985", status: "approved", date: "2023-09-22", url: "https://www.ema.europa.eu/en/medicines/human/EPAR/tepkinly" }
        ],
        verification: "reviewed",
        updatedAt: "2026-11-12"
      },
      source: {
        id: "epcoritamab-fda",
        recordId: "761324s003",
        title: "FDA \xB7 Epkinly prescribing information",
        url: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2024/761324s003lbl.pdf",
        locator: "Highlights; section 12.1",
        checkedAt: "2026-11-12",
        verification: "reviewed"
      }
    },
    {
      drug: {
        id: "odronextamab",
        name: "odronextamab",
        brand: "Ordspono",
        aliases: ["REGN1979"],
        sourceId: "odronextamab-ema",
        targetIds: ["CD3", "CD20"],
        mechanisms: ["Binds CD20 on B cells and CD3 on T cells, bringing them together so that T cells can kill the B cells."],
        molecularFormat: "Bispecific antibody",
        actionType: "T-cell engagement",
        approval: { agency: "EMA", identifier: "EMEA/H/C/006215", status: "approved", initialYear: 2024 },
        regulatoryApprovals: [
          { agency: "EMA", identifier: "EMEA/H/C/006215", status: "approved", date: "2024-08-22", url: "https://www.ema.europa.eu/en/medicines/human/EPAR/ordspono" }
        ],
        verification: "reviewed",
        updatedAt: "2026-11-12"
      },
      source: {
        id: "odronextamab-ema",
        recordId: "EMEA/H/C/006215",
        title: "EMA \xB7 Ordspono EPAR",
        url: "https://www.ema.europa.eu/en/medicines/human/EPAR/ordspono",
        locator: "How does Ordspono work?",
        checkedAt: "2026-11-12",
        verification: "reviewed"
      }
    }
  ];

  // src/display.js
  var ingredientKey = (name) => name.toLowerCase().trim().replace(/-[a-z]{4}$/, "").replace(
    / (hydrochloride|mesylate|maleate|dimaleate|tosylate|dihydrochloride|sodium|potassium|monohydrate)$/i,
    ""
  );

  // src/target-aliases.js
  var targetNameKey = (value) => String(value ?? "").normalize("NFKC").trim().replace(/[‐‑‒–—−]/g, "-").replace(/\s+/g, " ").toLowerCase();
  var aliases = /* @__PURE__ */ new Map([
    ["cd20", "MS4A1"],
    ["her2", "ERBB2"],
    ["her-2", "ERBB2"],
    ["cd8\u03B1", "CD8A"],
    ["cd8-alpha", "CD8A"],
    ["claudin18.2", "CLDN18.2"],
    ["pdl1", "CD274"],
    ["cd123", "IL3RA"],
    ["pd-l1", "CD274"],
    ["pd-1", "PDCD1"],
    ["pd1", "PDCD1"],
    ["bcma", "TNFRSF17"],
    ["b-cell maturation antigen", "TNFRSF17"],
    ["cd3 receptor", "CD3"],
    ["tl1a", "TNFSF15"],
    ["4-1bb", "TNFRSF9"]
  ]);
  var canonicalAlias = (value) => aliases.get(targetNameKey(value)) || value;
  var canonicalTargetKey = (value) => targetNameKey(canonicalAlias(value));
  function targetSearchAliases(value) {
    const key = canonicalTargetKey(value);
    return [.../* @__PURE__ */ new Set([targetNameKey(value), key, ...[...aliases].filter(([, canonical]) => targetNameKey(canonical) === key).map(([alias]) => alias)])].filter(Boolean);
  }

  // src/target-match.js
  var unique = (items) => [...new Set(items)];
  var sameSet = (left, right) => left.size === right.size && [...left].every((id) => right.has(id));
  function identityIndex(targets2) {
    const ids = /* @__PURE__ */ new Map();
    const names = /* @__PURE__ */ new Map();
    const add = (index, value, target) => {
      if (!value) return;
      const label = canonicalTargetKey(value);
      if (!index.has(label)) index.set(label, /* @__PURE__ */ new Set());
      index.get(label).add(target.id);
    };
    for (const target of targets2) {
      if (target.resolutionStatus && target.resolutionStatus !== "resolved") continue;
      for (const value of [
        target.canonicalId,
        target.ensemblId,
        target.hgncId,
        ...target.ensemblIds || [],
        ...target.uniprotIds || []
      ])
        add(ids, value, target);
      for (const value of [
        target.id,
        target.geneSymbol,
        target.label,
        target.canonicalName,
        ...target.aliases || [],
        ...target.synonyms || []
      ])
        add(names, value, target);
    }
    const lookup = (index, value) => {
      const hits = index.get(canonicalTargetKey(value));
      return hits?.size === 1 ? [...hits][0] : null;
    };
    return {
      name: (value) => lookup(names, value),
      raw: (raw) => {
        const id = raw.id?.replace(/^(ENSG\d+)\.\d+$/, "$1");
        const stable = lookup(ids, id);
        const symbol = lookup(names, raw.approvedSymbol);
        if (stable)
          return {
            id: stable,
            basis: "stable_identifier",
            ...symbol && stable !== symbol ? { alternateSymbolId: symbol } : {}
          };
        const target = targets2.find((item) => item.id === symbol);
        if (id && /^ENSG\d+$/.test(id) && (target?.ensemblId || target?.ensemblIds?.length))
          return { id, basis: "unmapped_identifier" };
        return {
          id: symbol || (canonicalTargetKey(raw.approvedSymbol || id) || "").toUpperCase(),
          basis: symbol ? "entity_alias" : "unmapped_identity"
        };
      }
    };
  }
  function bindingAssertion(text, name) {
    const statement = targetNameKey(text).replace(/\.$/, "");
    const arity = statement.match(/\b(monospecific|bispecific|trispecific|tetraspecific)\b/);
    const expected = { monospecific: 1, bispecific: 2, trispecific: 3, tetraspecific: 4 }[arity?.[1]] || (/\b(?:binds|recognizes)\s+(?:specifically\s+)?(?:only|exclusively)\s+(?:to\s+)?/.test(
      statement
    ) ? 1 : 0);
    if (!expected || /\b(not|neither|only predicted|may|might|could|designed to|putative|potentially|payload)\b/.test(
      statement
    ))
      return null;
    const list = statement.match(
      /\b(?:binds|recognizes|directly targets)\s+(?:(?:specifically|only|exclusively)\s+)?(?:to\s+)?(?:(?:both|only|exclusively)\s+)?(.+)$/
    )?.[1];
    if (!list) return null;
    const normalizedList = list.replace(/\s+leading to\b[^.]*$/, "").replace(/\s+\(bcma\)/g, "");
    if (expected === 2) {
      const resolve = (arm) => {
        const phrase = arm.replace(/^(?:to\s+)?(?:the\s+)?/, "");
        const location = phrase.match(/^(.+?)\s+(?:expressed\s+)?(?:on|by)\s+([^.]*)$/);
        if (!location) return name(phrase);
        const [, entity, context] = location;
        if (/\b(?:on|by|binds|recognizes)\b/.test(context) || !context.split(/,\s*(?:and\s+)?|\s+and\s+/).every((part) => /(?:\bcells|\btissues|plasmablasts|lymphocytes|cell surface)$/.test(part))) return null;
        return name(entity);
      };
      const candidates = [...normalizedList.matchAll(/\s+and\s+/g)].flatMap((join) => {
        const left = resolve(normalizedList.slice(0, join.index).replace(/,$/, ""));
        const right = resolve(normalizedList.slice(join.index + join[0].length));
        return left && right && left !== right ? [[left, right]] : [];
      });
      if (candidates.length === 1) return candidates[0];
      if (candidates.length > 1) return null;
    }
    const arms = normalizedList.replace(/, including [\w -]+(?=,? and |$)/g, "").split(/,\s*(?:and\s+)?|\s+and\s+|\s*×\s*/);
    const targetIds = arms.map(
      (arm) => name(
        arm.replace(/^(?:to\s+)?(?:the\s+)?/, "").replace(/\s+expressed (?:on|by) (?:the surface of )?[\w -]+$/, "")
      )
    );
    return targetIds.length === expected && targetIds.every(Boolean) && unique(targetIds).length === expected ? targetIds : null;
  }
  function prepareTargetMatch(drug, targets2) {
    const index = identityIndex(targets2);
    const canonicalId = (id) => index.name(id) || canonicalTargetKey(id).toUpperCase();
    const related = new Set((drug.proposedTargetIds || []).map(canonicalId));
    const records = drug.targetEvidence || [];
    const normalized = records.map((record) => {
      const raw = (record.rawTargets || []).map((target) => ({ raw: target, ...index.raw(target) }));
      const explicit = index.name(record.targetName);
      const complex = targets2.find(({ id, subunits }) => id === explicit && subunits?.length);
      const validComplex = complex && raw.every(
        ({ raw: t }) => complex.subunits.some((subunit) => targetNameKey(subunit) === targetNameKey(t.approvedSymbol))
      );
      const targetIds = validComplex ? [explicit] : unique(
        [...(record.targetIds || []).map(canonicalId), ...raw.map(({ id }) => id)].filter(
          Boolean
        )
      );
      const asserted = record.role !== "payload" && record.role !== "indirect" && record.allowBindingAssertion && bindingAssertion(record.text, index.name);
      if (asserted) {
        for (const id of asserted) {
          const entity = targets2.find((target) => target.id === id);
          if (!entity?.subunits?.length) continue;
          for (const mapping of raw) {
            if (mapping.basis === "unmapped_identifier" || !entity.subunits.some((subunit) => targetNameKey(subunit) === targetNameKey(mapping.raw.approvedSymbol)))
              continue;
            mapping.id = id;
            mapping.basis = "explicit_complex_binding";
          }
        }
      }
      return {
        ...record,
        role: asserted ? "direct" : record.role,
        mappings: raw.map(
          (entry) => validComplex ? { ...entry, id: explicit, basis: "source_named_complex" } : entry
        ),
        normalizedTargetIds: asserted ? unique([...asserted, ...raw.map(({ id }) => id)]) : targetIds,
        assertedTargetIds: asserted || void 0,
        complete: Boolean(asserted || record.complete)
      };
    });
    const adc = /antibody[ -]+drug conjugate|\badc\b/i.test(drug.molecularFormat || "") || normalized.some((row) => /antibody[ -]+drug conjugate|\badc\b/i.test(row.text || ""));
    for (const row of normalized) {
      if (adc && row.role === "direct" && !row.complete && /^(?:INHIBITOR|BLOCKER|ACTIVATOR|AGONIST|ANTAGONIST)$/i.test(row.actionType || "") && !/\b(?:antigen|antibody (?:binds|recognizes))\b/i.test(row.text || ""))
        row.role = "unverified";
    }
    const namedComplexes = new Set(
      normalized.filter((row) => row.role === "direct").flatMap((row) => row.normalizedTargetIds).filter((id) => targets2.some((target) => target.id === id && target.subunits?.length))
    );
    for (const row of normalized) {
      if (row.complete || row.role !== "direct" || row.sourceType !== "open_targets") continue;
      for (const mapping of row.mappings) {
        const complexes = targets2.filter(
          ({ id, subunits }) => namedComplexes.has(id) && subunits.some((symbol) => targetNameKey(symbol) === targetNameKey(mapping.raw.approvedSymbol))
        );
        if (complexes.length !== 1) continue;
        if (mapping.basis === "unmapped_identifier" || targets2.some(({ id }) => id === mapping.id) || /\b(?:separate|independent)\s+(?:binding|arm|site)\b/i.test(row.text || ""))
          continue;
        row.normalizedTargetIds = unique(
          row.normalizedTargetIds.map((id) => id === mapping.id ? complexes[0].id : id)
        );
        mapping.id = complexes[0].id;
        mapping.basis = "drug_specific_complex_evidence";
      }
    }
    const direct = /* @__PURE__ */ new Set();
    const complete = [];
    const actions = /* @__PURE__ */ new Map();
    const conflicts = /* @__PURE__ */ new Set();
    for (const row of normalized) {
      for (const id of row.normalizedTargetIds) related.add(id);
      if (row.role !== "direct") continue;
      if (row.complete && row.normalizedTargetIds.length)
        complete.push(new Set(row.assertedTargetIds || row.normalizedTargetIds));
      for (const id of row.normalizedTargetIds) {
        direct.add(id);
        const prior = actions.get(id) || [];
        const action = row.actionType?.toUpperCase();
        if (prior.some(
          (other) => other.source !== row.sourceType && (other.action === "AGONIST" && action === "ANTAGONIST" || other.action === "ANTAGONIST" && action === "AGONIST")
        ))
          conflicts.add(id);
        prior.push({ action, source: row.sourceType });
        actions.set(id, prior);
      }
    }
    if (!drug.targetEvidence) {
      for (const value of drug.targetIds || []) {
        const id = canonicalId(value);
        related.add(id);
        if (drug.verification !== "imported") direct.add(id);
      }
      if (drug.verification !== "imported" && drug.targetSetComplete !== false && direct.size)
        complete.push(new Set(direct));
    }
    const incompatible = complete.some((scope) => !sameSet(scope, direct));
    return { direct, related, complete, conflicts, incompatible, evidence: normalized };
  }
  function classifyTargetMatch(prepared, targetIds, { allowSingleDirect = false } = {}) {
    const { direct, related, complete, conflicts, incompatible, evidence } = prepared;
    const requested = new Set(targetIds);
    const supported = targetIds.filter((id) => direct.has(id));
    if (!supported.length && !targetIds.some((id) => related.has(id))) return null;
    const extra = [...direct].filter((id) => !requested.has(id));
    const classified = (state, reason) => ({ state, reason, supported, extra });
    if (targetIds.some((id) => conflicts.has(id)) || incompatible && supported.length)
      return classified("conflict", "inconsistent_direct_evidence");
    if (complete.some((scope) => sameSet(scope, requested)))
      return classified("verified", "documented_complete_scope");
    if (supported.length && supported.length < requested.size)
      return classified("partial", "missing_direct_target_evidence");
    if (extra.length && supported.length) return classified("other", "additional_direct_targets");
    if (!supported.length && evidence.some(
      (row) => ["payload", "indirect"].includes(row.role) && row.normalizedTargetIds.some((id) => requested.has(id))
    ))
      return classified("other", "non_direct_relationship");
    if (allowSingleDirect && requested.size === 1 && supported.length === 1)
      return classified("direct", "scope_not_established");
    return classified(
      "unverified",
      supported.length ? "scope_not_established" : "no_direct_evidence"
    );
  }

  // src/search.js
  var SearchError = class extends Error {
    constructor(code, details = {}) {
      super(code);
      this.code = code;
      this.details = details;
    }
  };
  var normalize = (value) => value.normalize("NFKC").trim().replace(/\s+/g, " ").toLowerCase();
  function resolveTargets(input, data2 = catalog) {
    const tokens = typeof input === "string" ? input.split(/[,，、;；\n×+]+/) : input;
    if (!Array.isArray(tokens) || tokens.some((v) => typeof v !== "string"))
      throw new SearchError("invalid_targets");
    if (tokens.length > 32 || tokens.some((v) => v.length > 100))
      throw new SearchError("too_many_targets");
    const values = tokens.map((v) => v.trim()).filter(Boolean);
    if (!values.length) throw new SearchError("empty_targets");
    const resolved = [];
    for (const value of values) {
      const exact = data2.targets.filter((t) => targetNameKey(t.id) === targetNameKey(value));
      const key = canonicalTargetKey(value);
      const matches = exact.length ? exact : data2.targets.filter(
        (t) => [t.id, t.label, ...t.aliases].some((a) => canonicalTargetKey(a) === key)
      );
      if (!matches.length) throw new SearchError("unknown_target", { input: value });
      if (matches.length > 1)
        throw new SearchError("ambiguous_target", {
          input: value,
          candidates: matches.map((t) => t.id)
        });
      if (!resolved.some((t) => t.id === matches[0].id)) resolved.push(matches[0]);
    }
    if (resolved.length > 8) throw new SearchError("too_many_targets");
    return resolved.sort((a, b) => a.id.localeCompare(b.id, "en", { numeric: true }));
  }
  function generateCombinations(targets2) {
    if (!Array.isArray(targets2) || !targets2.length || targets2.length > 8)
      throw new SearchError("invalid_targets");
    const result = [];
    for (let mask = 1; mask < 2 ** targets2.length; mask++) {
      const targetIds = targets2.filter((_, i) => mask & 1 << i).map((t) => t.id);
      result.push({ key: targetIds.join("|"), targetIds });
    }
    return result.sort((a, b) => a.targetIds.length - b.targetIds.length);
  }
  function searchDrugs(input, data2 = catalog) {
    if (!input || typeof input !== "object" || Array.isArray(input))
      throw new SearchError("invalid_request");
    const { matchMode = "contains", agency = "all", query: query2 = "", verification = "all" } = input;
    if (!["contains", "exact", "recorded_exact", "verified_scope"].includes(matchMode) || !["all", "FDA", "EMA", "NMPA"].includes(agency) || !["all", "reviewed", "verified"].includes(verification) || typeof query2 !== "string" || query2.length > 200)
      throw new SearchError("invalid_filters");
    const resolvedTargets = resolveTargets(input.targets, data2);
    const available = data2.drugs.filter(
      (d) => (d.approval.status === "approved" || input.includeClinical && d.clinicalStage) && ["reviewed", "verified", "imported"].includes(d.verification) && (agency === "all" || d.approval.agency === agency) && (verification === "all" || d.verification === verification) && normalize(`${d.name} ${d.brand}`).includes(normalize(query2))
    );
    const evidenceMode = matchMode === "verified_scope" || matchMode === "recorded_exact" && data2.targetEvidenceMatching;
    const prepared = evidenceMode ? available.map((drug) => [drug, prepareTargetMatch(drug, data2.targets)]) : [];
    const combinations = generateCombinations(resolvedTargets).map((combo) => ({
      ...combo,
      ...evidenceMode ? (() => {
        const assessed = prepared.flatMap(([drug, record]) => {
          const match = classifyTargetMatch(record, combo.targetIds, {
            allowSingleDirect: matchMode === "verified_scope" && combo.targetIds.length === 1 && !resolvedTargets.find(({ id }) => id === combo.targetIds[0])?.subunits?.length
          });
          return match ? [{ drugId: drug.id, ...match }] : [];
        });
        return {
          matches: assessed.filter(({ state }) => state === "verified" || state === "direct").map(({ drugId, state }) => ({ drugId, matchType: state === "verified" ? "exact" : "direct" })),
          candidates: assessed.filter(({ state }) => state !== "verified" && state !== "direct")
        };
      })() : {
        matches: available.filter(
          (d) => combo.targetIds.every((id) => d.targetIds.includes(id)) && (combo.targetIds.length === 1 || !d.reportedTargetSets || d.reportedTargetSets.some(
            (set) => combo.targetIds.every((id) => set.includes(id))
          )) && (matchMode !== "recorded_exact" || d.targetIds.length === combo.targetIds.length && (combo.targetIds.length === 1 || d.targetSetComplete !== false)) && (matchMode !== "exact" || d.targetSetComplete !== false && d.targetIds.length === combo.targetIds.length)
        ).map((d) => ({
          drugId: d.id,
          matchType: d.targetSetComplete === false ? "reported" : d.targetIds.length === combo.targetIds.length ? "exact" : "superset"
        }))
      }
    }));
    const ids = new Set(combinations.flatMap((c) => c.matches.map((m) => m.drugId)));
    return {
      resolvedTargets,
      combinations,
      drugs: available.filter((d) => ids.has(d.id)),
      sources: data2.sources,
      sourceStatus: { FDA: "partial", EMA: "not_connected", NMPA: "not_connected" },
      dataAsOf: data2.sources.map((s) => s.checkedAt).sort()[0] || null
    };
  }

  // src/online.js
  var openTargetsEndpoint = "https://api.platform.opentargets.org/api/v4/graphql";
  var normalize2 = (s) => s.normalize("NFKC").trim().toLowerCase();
  function parseTargetInput(input) {
    const tokens = typeof input === "string" ? input.split(/[,，、;；\n×+]+/) : input;
    if (!Array.isArray(tokens) || tokens.some((v) => typeof v !== "string"))
      throw new SearchError("invalid_targets");
    if (tokens.length > 32 || tokens.some((v) => v.length > 100))
      throw new SearchError("too_many_targets");
    const values = [
      ...new Map(tokens.map((v) => [normalize2(v), v.normalize("NFKC").trim()])).values()
    ].filter(Boolean);
    if (!values.length) throw new SearchError("empty_targets");
    if (values.length > 8) throw new SearchError("too_many_targets");
    return values;
  }
  async function graphql(query2, variables, fetcher, signal) {
    const response = await fetcher(openTargetsEndpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query: query2, variables }),
      signal,
      redirect: "manual"
    });
    if (!response.ok) throw new SearchError("upstream_unavailable", { status: response.status });
    const payload = await response.json();
    if (payload?.errors?.length)
      throw new SearchError("upstream_unavailable", { reason: "graphql_errors" });
    if (!payload?.data || typeof payload.data !== "object")
      throw new Error("unexpected_graphql_response");
    return payload.data;
  }
  async function resolveHit(hits, value, fetcher, signal) {
    const key = normalize2(value);
    const exact = hits.filter((hit) => [hit.id, hit.name].some((name) => normalize2(name) === key));
    if (exact.length === 1) return exact[0];
    if (exact.length || !hits.length) return null;
    const fields = hits.map((_, index) => `$id${index}: String!`).join(", ");
    const selections = hits.map(
      (_, index) => `
    t${index}: target(ensemblId: $id${index}) {
      approvedName symbolSynonyms { label } nameSynonyms { label }
    }
  `
    ).join("\n");
    const variables = Object.fromEntries(hits.map((hit, index) => [`id${index}`, hit.id]));
    const aliases2 = await graphql(
      `query TargetAliases(${fields}) { ${selections} }`,
      variables,
      fetcher,
      signal
    );
    const matches = hits.filter((_, index) => {
      const item = aliases2[`t${index}`];
      if (!item) return false;
      const names = [...item.symbolSynonyms || [], ...item.nameSynonyms || []].map(
        ({ label }) => label
      );
      return [item.approvedName, ...names].some((name) => name && normalize2(name) === key);
    });
    return matches.length === 1 ? matches[0] : null;
  }
  function mergeEvidence(...groups) {
    return [...new Map(groups.flatMap((group) => group || []).map((row) => [JSON.stringify(row), row])).values()];
  }
  function curatedTargetEvidence(drug) {
    return drug.targetEvidence || (drug.verification === "reviewed" ? [{
      sourceType: "reviewed_regulatory",
      sourceId: drug.sourceId,
      role: "direct",
      targetIds: drug.targetIds,
      complete: drug.targetSetComplete !== false
    }] : []);
  }
  function openTargetsRole(row) {
    const statement = row.mechanismOfAction;
    if (/\b(?:payload|cytotoxic warhead)\b/i.test(statement)) return "payload";
    if (/\b(?:downstream|indirect)\b/i.test(statement)) return "indirect";
    if (/\b(?:not|may|might|designed to)\b/i.test(statement)) return "unverified";
    if (/\b(?:binds|recognizes)\b/i.test(statement))
      return "direct";
    return /^(?:AGONIST|ANTAGONIST|INHIBITOR|BLOCKER|ACTIVATOR|BINDING AGENT|ANTIBODY)$/i.test(row.actionType || "") ? "direct" : "unverified";
  }
  async function searchOnline(input, { fetcher = fetch, signal = AbortSignal.timeout(25e3), resolvedTargets, discoveryTargets = [] } = {}) {
    const values = parseTargetInput(input.targets);
    const resolved = resolvedTargets || await Promise.all(
      values.map(async (value) => {
        if (["cd3", "cd3 complex"].includes(normalize2(value))) return catalog.targets[0];
        const requested = Object.hasOwn(input.resolutions || {}, value) ? input.resolutions[value] : value;
        const lookup = canonicalAlias(requested);
        const data3 = await graphql(
          `
            query FindTarget($q: String!) {
              search(queryString: $q, entityNames: ["target"], page: { index: 0, size: 8 }) {
                hits {
                  id
                  name
                  description
                }
              }
            }
          `,
          { q: lookup },
          fetcher,
          signal
        );
        const hits = data3.search.hits;
        const chosen = await resolveHit(hits, lookup, fetcher, signal);
        if (!chosen)
          throw new SearchError(hits.length ? "choose_target" : "unknown_target", {
            input: value,
            candidates: hits
          });
        return {
          id: chosen.name,
          label: chosen.name,
          ensemblId: chosen.id,
          aliases: [value],
          kind: "protein"
        };
      })
    );
    const targets2 = [...new Map(resolved.map((t) => [t.id, t])).values()];
    const remote = [...targets2, ...discoveryTargets.filter((t) => !targets2.some(({ id }) => id === t.id))].filter((t) => t.ensemblId);
    const fetchedAt = (/* @__PURE__ */ new Date()).toISOString();
    const responses = await Promise.allSettled(
      remote.map(async (t) => {
        const data3 = await graphql(
          `
          query TargetDrugs($id: String!) {
            target(ensemblId: $id) {
              drugAndClinicalCandidates {
                count
                rows {
                  drug {
                    id
                    name
                    maximumClinicalStage
                    drugType
                    synonyms {
                      label
                    }
                    tradeNames {
                      label
                    }
                    mechanismsOfAction {
                      rows {
                        mechanismOfAction
                        actionType
                        targetName
                        references {
                          source
                          ids
                          urls
                        }
                        targets {
                          id
                          approvedSymbol
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        `,
          { id: t.ensemblId },
          fetcher,
          signal
        );
        const candidates = data3.target?.drugAndClinicalCandidates;
        if (candidates != null && (!Array.isArray(candidates.rows) || candidates.rows.some((row) => {
          if (!row || typeof row !== "object") return true;
          const drug = row.drug;
          if (drug == null) return false;
          const mechanisms = drug.mechanismsOfAction?.rows;
          return typeof drug.id !== "string" || typeof drug.name !== "string" || [drug.synonyms, drug.tradeNames].some(
            (labels) => labels != null && (!Array.isArray(labels) || labels.some((label) => !label || typeof label.label !== "string"))
          ) || mechanisms != null && (!Array.isArray(mechanisms) || mechanisms.some(
            (row2) => !row2 || row2.mechanismOfAction != null && typeof row2.mechanismOfAction !== "string" || row2.targets != null && !Array.isArray(row2.targets) || row2.targets?.some(
              (target) => !target || typeof target.approvedSymbol !== "string"
            )
          ));
        })))
          throw new Error("unexpected_graphql_response");
        const rows2 = candidates?.rows || [];
        const drugsWithoutMechanisms = new Set(rows2.flatMap(
          ({ drug }) => drug && !drug.mechanismsOfAction?.rows?.some(({ mechanismOfAction }) => mechanismOfAction) ? [drug.id] : []
        )).size;
        return { rows: rows2, count: candidates?.count ?? rows2.length, drugsWithoutMechanisms };
      })
    );
    const byId = /* @__PURE__ */ new Map();
    const hasCd20 = targets2.some((target) => target.id === "MS4A1");
    const curatedCatalog = hasCd20 ? sampleCatalog : catalog;
    const official = hasCd20 ? regulatoryCd3Cd20 : [];
    const sources2 = [...curatedCatalog.sources, ...official.map(({ source }) => source)];
    for (const [index, response] of responses.entries()) {
      if (response.status !== "fulfilled") {
        if (!resolvedTargets) throw response.reason;
        continue;
      }
      for (const { drug } of response.value.rows) {
        if (!drug) continue;
        const stage = drug.maximumClinicalStage;
        if (stage !== "APPROVAL" && !(input.includeClinical && (resolvedTargets || /^PHASE_[1234](?:_[234])?$/.test(stage))))
          continue;
        const mechanisms = (drug.mechanismsOfAction?.rows || []).filter(
          (row) => row.mechanismOfAction
        );
        const targetIds = [
          ...new Set(mechanisms.flatMap((m) => (m.targets || []).map((t) => t.approvedSymbol)))
        ];
        if (!targetIds.length && !resolvedTargets) continue;
        const sourceId = `ot-${drug.id}`;
        const previous = byId.get(drug.id);
        byId.set(drug.id, {
          id: drug.id,
          name: drug.name,
          brand: "",
          aliases: [.../* @__PURE__ */ new Set([
            ...previous?.aliases || [],
            ...[...drug.synonyms || [], ...drug.tradeNames || []].map(({ label }) => label).filter(Boolean)
          ])],
          molecularFormat: drug.drugType,
          targetIds: [.../* @__PURE__ */ new Set([...previous?.targetIds || [], ...targetIds])],
          proposedTargetIds: [.../* @__PURE__ */ new Set([...previous?.proposedTargetIds || [], remote[index].discoveryFor || remote[index].id])],
          sourceId,
          clinicalStage: stage || "UNKNOWN",
          approval: {
            agency: "global",
            status: stage === "APPROVAL" && !resolvedTargets ? "approved" : "unknown"
          },
          verification: "imported",
          updatedAt: fetchedAt.slice(0, 10),
          mechanisms: [.../* @__PURE__ */ new Set([...previous?.mechanisms || [], ...mechanisms.map((m) => m.mechanismOfAction)])],
          targetEvidence: mergeEvidence(previous?.targetEvidence, mechanisms.map((row) => ({
            sourceType: "open_targets",
            sourceId,
            text: row.mechanismOfAction,
            targetName: row.targetName,
            actionType: row.actionType,
            rawTargets: (row.targets || []).map(({ id, approvedSymbol }) => ({
              id: typeof id === "string" ? id : void 0,
              approvedSymbol
            })),
            references: row.references,
            allowBindingAssertion: Boolean(row.references?.some(({ urls, ids }) => urls?.length || ids?.length)),
            role: openTargetsRole(row)
          }))),
          mechanismRecords: [...previous?.mechanismRecords || [], ...mechanisms.filter((m) => m.mechanismOfAction && m.targets?.length).map((m) => ({
            text: m.mechanismOfAction,
            actionType: m.actionType,
            references: m.references,
            targetIds: (m.targets || []).map((t) => t.approvedSymbol)
          }))].filter((row, index2, rows2) => rows2.findIndex((other) => JSON.stringify(other) === JSON.stringify(row)) === index2),
          targetSetComplete: Boolean(targetIds.length > 1 && mechanisms.some((row) => new Set((row.targets || []).map(({ approvedSymbol }) => approvedSymbol)).size === targetIds.length && row.references?.some(({ urls, ids }) => urls?.length || ids?.length))),
          ...resolvedTargets ? {
            reportedTargetSets: mechanisms.filter((row) => row.mechanismOfAction).map((row) => (row.targets || []).map((target) => target.approvedSymbol))
          } : {}
        });
        if (!sources2.some((s) => s.id === sourceId))
          sources2.push({
            id: sourceId,
            title: "Open Targets \xB7 " + drug.name,
            url: `https://platform.opentargets.org/drug/${drug.id}`,
            locator: `Target\u2013drug association \xB7 ${stage || "unknown stage"}`,
            checkedAt: fetchedAt.slice(0, 10),
            verification: "imported"
          });
      }
    }
    const importedCount = byId.size;
    for (const drug of [...curatedCatalog.drugs, ...official.map(({ drug: drug2 }) => drug2)]) {
      const gene = targets2.find((t) => t.id === "MS4A1");
      const curated = {
        ...drug,
        targetIds: drug.targetIds.map((id) => id === "CD20" && gene ? "MS4A1" : id)
      };
      const duplicate = [...byId.values()].find(
        (d) => d.name.toLowerCase() === drug.name.toLowerCase() || ingredientKey(d.name) === ingredientKey(drug.name) && !/ (sodium|potassium|hydrochloride)$/i.test(d.name)
      );
      if (duplicate) {
        if (resolvedTargets) {
          curated.targetEvidence = mergeEvidence(curatedTargetEvidence(curated), duplicate.targetEvidence);
          curated.sourceIds = [duplicate.sourceId];
        }
        curated.proposedTargetIds = duplicate.proposedTargetIds;
        curated.externalIds = { chembl: duplicate.id };
        curated.aliases = [.../* @__PURE__ */ new Set([...curated.aliases || [], ...duplicate.aliases || []])];
        const needsGeneRecord = targets2.some(
          (t) => duplicate.targetIds.includes(t.id) && !curated.targetIds.includes(t.id)
        );
        if (needsGeneRecord && !resolvedTargets) continue;
        byId.delete(duplicate.id);
      }
      byId.set(curated.id, curated);
    }
    const drugs2 = [...byId.values()];
    const usedSources = new Set(drugs2.flatMap(({ sourceId, sourceIds }) => [sourceId, ...sourceIds || []]));
    const data2 = { targets: targets2, sources: sources2.filter(({ id }) => usedSources.has(id)), drugs: drugs2 };
    const result = searchDrugs({ ...input, targets: targets2.map((t) => t.id) }, data2);
    return {
      ...result,
      catalog: data2,
      fetchedAt,
      mode: "online",
      openTargetsChecks: responses.map((response, index) => ({
        targetId: remote[index].id,
        ...response.status === "rejected" ? providerIssue(response.reason) : {
          drugsWithoutMechanisms: response.value.drugsWithoutMechanisms,
          count: response.value.count,
          returned: response.value.rows.length,
          truncated: response.value.count > response.value.rows.length,
          state: response.value.rows.some(({ drug }) => drug) ? "success_with_data" : "success_empty"
        }
      })),
      openTargetsErrors: responses.flatMap((response, index) => {
        if (response.status !== "rejected") return [];
        const error = response.reason;
        return [
          {
            targetId: remote[index].id,
            code: error.details?.status ? `upstream_${error.details.status}` : error.name === "TimeoutError" ? "timeout" : "upstream_unavailable"
          }
        ];
      }),
      openTargetsStatus: !remote.length ? "not_queried" : responses.every((item) => item.status === "rejected") ? "failed" : responses.some((item) => item.status === "rejected" || item.value.count > item.value.rows.length) ? "partial" : importedCount ? "ok" : "empty",
      sourceStatus: { FDA: "documents_on_request", EMA: "official_search", NMPA: "manual_search" }
    };
  }

  // src/direct.js
  var enc = encodeURIComponent;
  var doc = (url, type) => ({ url: url.replace(/^http:/, "https:"), type });
  async function query(kind, q, signal) {
    const direct = (url, opts = {}) => fetch(url, {
      ...opts,
      credentials: "omit",
      referrerPolicy: "no-referrer",
      signal: AbortSignal.any([signal, AbortSignal.timeout(3e4)])
    });
    async function json(url) {
      const r = await direct(url, {
        signal: AbortSignal.timeout(16e3),
        redirect: "error"
      });
      if (!r.ok) throw Error(String(r.status));
      return r.json();
    }
    const names = q.split("\xD7").map((x) => canonicalAlias(x).toUpperCase());
    if (kind === "drugs") {
      if (names.includes("CLDN18.2")) throw Error("isoform");
      const answers = await Promise.allSettled(
        names.map(
          (targets2) => searchOnline(
            { targets: targets2, includeClinical: true },
            { fetcher: direct, signal }
          )
        )
      );
      const good = answers.filter((a) => a.status === "fulfilled").map((a) => a.value);
      const ambiguous = answers.flatMap(
        (a) => a.reason?.details?.candidates?.map((x) => ({
          input: a.reason.details.input,
          name: x.name,
          id: x.id
        })) || []
      );
      if (!ambiguous.length && answers.some((x) => x.status === "rejected") && !good.some(
        (x) => x.openTargetsChecks.some((y) => y.state?.startsWith("success"))
      ))
        throw Error("offline");
      if (!good.length && !ambiguous.length) throw answers[0].reason;
      const r = {
        drugs: good.flatMap((v) => v.drugs),
        sources: good.flatMap((v) => v.sources),
        openTargetsChecks: good.flatMap((v) => v.openTargetsChecks),
        openTargetsStatus: answers.length !== good.length || good.some((v) => ["partial", "failed"].includes(v.openTargetsStatus)) ? "partial" : good.some((v) => v.openTargetsStatus === "ok") ? "ok" : "not_queried"
      };
      return {
        ambiguous,
        drugs: r.drugs,
        sources: r.sources,
        status: r.openTargetsStatus,
        checks: r.openTargetsChecks
      };
    }
    if (kind === "bio")
      return Promise.all(
        names.map(async (n) => {
          if (n === "CLDN18.2")
            return { n, info: "\u7279\u5B9A\u5F02\u6784\u4F53\uFF0C\u4E0D\u80FD\u7528 CLDN18 \u57FA\u56E0\u7EA7\u8BB0\u5F55\u66FF\u4EE3\u3002" };
          if (n === "CD3")
            return {
              n,
              info: "CD3 \u4E3A\u590D\u5408\u7269\u3002\u8BF7\u5206\u522B\u67E5\u8BE2 CD3D\u3001CD3E\u3001CD3G \u6216 CD247 \u67E5\u770B\u4E9A\u57FA\u6CE8\u91CA\u3002"
            };
          const data3 = await json(
            "https://rest.uniprot.org/uniprotkb/search?query=" + enc("gene_exact:" + n + " AND organism_id:9606 AND reviewed:true") + "&format=json&size=5"
          );
          const rows3 = data3.results.filter(
            (x2) => x2.genes?.some((g) => g.geneName?.value.toUpperCase() === n)
          );
          if (rows3.length !== 1)
            return { n, info: "\u672A\u552F\u4E00\u5339\u914D\u4EBA\u6E90\u4E3B\u57FA\u56E0\u540D\uFF0C\u8BF7\u6838\u67E5\u7B26\u53F7\u3002" };
          const x = rows3[0];
          return {
            n,
            id: x.primaryAccession,
            info: x.proteinDescription.recommendedName?.fullName?.value,
            notes: x.comments?.filter(
              (c) => [
                "FUNCTION",
                "TISSUE SPECIFICITY",
                "SUBCELLULAR LOCATION"
              ].includes(c.commentType)
            ).map((c) => [
              c.commentType,
              [
                ...(c.texts || []).map((t) => t.value),
                ...(c.subcellularLocations || []).map((t) => t.location.value)
              ].join(" ")
            ])
          };
        })
      );
    if (kind === "papers")
      return (await json(
        "https://www.ebi.ac.uk/europepmc/webservices/rest/search?format=json&pageSize=15&query=" + enc(
          names.map(
            (n, i) => '(TITLE_ABS:"' + n + '" OR TITLE_ABS:"' + (targetSearchAliases(n).find((x) => x !== n.toLowerCase()) || n) + '")'
          ).join(" AND ")
        )
      )).resultList.result;
    let [name, id, page2] = q.split("~"), skip = Number(page2) * 20;
    let data2;
    try {
      data2 = await json(
        "https://api.fda.gov/drug/drugsfda.json?search=" + encodeURIComponent(
          'products.active_ingredients.name:"' + name + '"' + (id ? " OR application_number:BLA" + id : "")
        ) + "&limit=20&skip=" + skip
      );
    } catch (e) {
      if (e.message === "404") return { rows: [], total: 0 };
      throw e;
    }
    const rows2 = data2.results.map((x) => ({
      id: x.application_number,
      name: [...new Set(x.products.map((y) => y.brand_name))].join(", "),
      sub: x.submissions.map((s) => ({
        label: [
          s.submission_type,
          s.submission_number,
          s.submission_status,
          s.submission_status_date
        ].join(" \xB7 "),
        docs: (s.application_docs || []).filter((d) => d.url).map((d) => doc(d.url, d.type))
      })).sort((a, b) => a.label.localeCompare(b.label))
    }));
    return { rows: rows2, total: data2.meta.results.total };
  }

  // src/evidence.js
  var core = (x) => x.toLowerCase().replace(/mab-[a-z]{4}$/, "mab");
  function mergeRecords(records) {
    const groups = /* @__PURE__ */ new Map();
    for (const d of [...records].sort(
      (a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b))
    )) {
      const id = d.id || d.sourceId;
      const g = groups.get(id) || { ...d, records: [] };
      g.records.push(d);
      groups.set(id, g);
    }
    return [...groups.values()].map((g) => {
      const union = (k) => [...new Set(g.records.flatMap((r) => r[k] || []))].sort();
      return {
        ...g,
        targetIds: union("targetIds"),
        mechanisms: union("mechanisms"),
        targetEvidence: union("targetEvidence"),
        sourceIds: union("sourceId")
      };
    });
  }
  var tce = /* @__PURE__ */ new Set([
    "mosunetuzumab",
    "glofitamab",
    "blinatumomab",
    "epcoritamab",
    "odronextamab",
    "teclistamab",
    "elranatamab"
  ]);
  function collect(term2, remote = {}) {
    const wanted = term2.split("\xD7").map(canonicalTargetKey);
    const extra = ["tecvayli", "elrexfio"].map((slug, i) => ({
      drug: {
        name: ["teclistamab", "elranatamab"][i],
        brand: slug,
        targetIds: ["BCMA", "CD3"],
        sourceId: slug,
        mechanisms: ["BCMA \xD7 CD3 \xB7 T-cell engagement"],
        approval: { agency: "EMA", status: "approved" }
      },
      source: {
        id: slug,
        title: "EMA \xB7 SmPC \xA75.1",
        url: "https://www.ema.europa.eu/en/documents/product-information/" + slug + "-epar-product-information_en.pdf"
      }
    }));
    const pairs = [...regulatoryCd3Cd20, ...extra];
    const sources2 = [
      ...sampleCatalog.sources,
      ...pairs.map((x) => x.source),
      ...remote.sources || []
    ];
    const rows2 = /* @__PURE__ */ new Map();
    for (const d of [
      ...sampleCatalog.drugs,
      ...pairs.map((x) => x.drug),
      ...mergeRecords(
        (remote.drugs || []).filter((x) => x.sourceId?.startsWith("ot-"))
      )
    ]) {
      const ids = d.targetIds.map(canonicalTargetKey), count = wanted.filter((x) => ids.includes(x)).length;
      if (!count) continue;
      const key = core(d.name), s = sources2.find((x) => x.id === d.sourceId);
      const trusted = !!s && !d.sourceId.startsWith("ot-") && s.verification !== "imported";
      if (rows2.has(key) && trusted) continue;
      if (rows2.has(key) && !trusted && rows2.get(key).trusted) {
        rows2.get(key).additional = s;
        (rows2.get(key).linked ||= []).push(d);
        continue;
      }
      const tags = trusted ? tce.has(key) ? ["BsAb", "TCE"] : [
        "rituximab",
        "obinutuzumab",
        "ofatumumab",
        "ocrelizumab",
        "ublituximab"
      ].includes(key) ? ["mAb"] : ["\u5F85\u6838\u5B9E"] : [d.molecularFormat || "\u5F85\u6838\u5B9E"];
      if (!trusted && /\bantibody.drug conjugate\b/i.test(d.mechanisms.join(" ")))
        tags.push("ADC");
      const match = count < wanted.length ? "\u90E8\u5206\u5339\u914D" : !trusted ? "\u5F85\u6838\u5B9E" : ids.length === wanted.length ? "\u5B8C\u5168\u5339\u914D" : "\u5305\u542B\u5168\u90E8";
      rows2.set(trusted ? key : d.id || d.sourceId, {
        ...d,
        key,
        s,
        trusted,
        tags,
        match,
        agency: trusted ? d.approval.agency : "\u5F85\u6838\u5B9E"
      });
    }
    const order = ["\u5B8C\u5168\u5339\u914D", "\u5305\u542B\u5168\u90E8", "\u5F85\u6838\u5B9E", "\u90E8\u5206\u5339\u914D"];
    return [...rows2.values()].sort(
      (a, b) => order.indexOf(a.match) - order.indexOf(b.match) || a.name.localeCompare(b.name)
    );
  }

  // src/view.js
  var $ = (s) => document.querySelector(s);
  var out = $("#result");
  var esc = (x) => String(x ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
  var enc2 = encodeURIComponent;
  var link = (u, t) => /^https:\/\/(www\.accessdata\.fda\.gov|www\.ema\.europa\.eu|platform\.opentargets\.org|europepmc\.org|www\.uniprot\.org|clinicaltrials\.gov|www\.ebi\.ac\.uk|www\.genenames\.org)\//.test(
    u
  ) ? '<a target="_blank" rel="noopener noreferrer" href="' + esc(u) + '">' + esc(t) + " \u2197</a>" : "";
  var keys = ["drugs", "bio", "papers", "drugs"];
  var term = "CD20\xD7CD3";
  var data = {};
  var tab = 0;
  var rows = [];
  var selected;
  var controller;
  var stamp = "\u5185\u7F6E\u53C2\u8003\u8BB0\u5F55 \xB7 \u70B9\u51FB\u68C0\u7D22\u66F4\u65B0";
  var filters = {};
  var cache = /* @__PURE__ */ new Map();
  var scrolls = {};
  var mode = (m) => {
    document.body.dataset.mode = m;
    document.body.classList.toggle(
      "opened",
      tab === 3 || m === "B" && innerWidth >= 930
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
  var page = (k, q) => {
    const path = k + ":" + q;
    if (!cache.has(path))
      cache.set(
        path,
        query(k, q, controller?.signal || new AbortController().signal)
      );
    return cache.get(path);
  };
  var overview = (id) => link(
    "https://www.accessdata.fda.gov/scripts/cder/daf/index.cfm?event=overview.process&ApplNo=" + id.replace(/\D/g, ""),
    "Application Overview"
  );
  var clean = (x) => x.normalize("NFKC").trim().replace(/[‐‑–—]/g, "-").replace(/\s*[+,，×]\s*/g, "\xD7");
  function updateSources() {
    $("#sources").innerHTML = Object.entries({
      drugs: "Open Targets",
      bio: "UniProt",
      papers: "Europe PMC"
    }).map(([k, name]) => {
      const v = data[k];
      const status = !v ? "\u67E5\u8BE2\u4E2D" : v.error ? "\u672A\u53D6\u5F97\u6570\u636E" : k === "drugs" ? { ok: "\u5DF2\u8FDE\u63A5", partial: "\u90E8\u5206\u8FD4\u56DE", not_queried: "\u65E0\u5B9E\u65F6\u8BB0\u5F55" }[v.status] || "\u5F85\u6838\u5BF9" : k === "bio" ? v.filter((x) => x.id).length + " \u4E2A\u86CB\u767D" : v.length + " \u7BC7";
      return "<span>" + name + " \xB7 " + esc(status) + "</span>";
    }).join("");
  }
  $("#hint").textContent = "\u4EC5\u8F93\u5165\u516C\u5F00\u9776\u70B9\uFF0C\u6700\u591A 3 \u4E2A\u3002\u70B9\u51FB\u68C0\u7D22\u540E\u76F4\u63A5\u67E5\u8BE2\u5916\u90E8\u6570\u636E\u5E93\u3002";
  $("#q").oninput = () => $("#q").setCustomValidity("");
  $("form").onsubmit = (e) => {
    e.preventDefault();
    const parts = clean($("#q").value).split("\xD7").map((x) => canonicalAlias(x.trim()).toUpperCase());
    if (parts.length > 3 || parts.some(
      (x) => !(/^[A-Z0-9][A-Z0-9-]{0,19}$/.test(x) || x === "CLDN18.2")
    )) {
      $("#q").setCustomValidity("\u8BF7\u8F93\u5165\u57FA\u56E0\u7B26\u53F7\u6216\u5DF2\u652F\u6301\u7684\u522B\u540D");
      $("#q").reportValidity();
      return;
    }
    term = [...new Set(parts)].join("\xD7");
    controller?.abort();
    controller = new AbortController();
    const c = controller;
    filters = {};
    cache = /* @__PURE__ */ new Map();
    scrolls = {};
    selected = null;
    tab = 0;
    document.body.classList.remove("opened");
    stamp = (/* @__PURE__ */ new Date()).toLocaleString();
    data = {};
    updateSources();
    render();
    for (const k of ["drugs", "bio", "papers"])
      page(k, term).catch((e2) => ({ error: e2.message })).then((v) => {
        if (c === controller) {
          data[k] = v;
          updateSources();
          if (keys[tab] === k) render();
        }
      });
  };
  function documentList(docs) {
    return docs.map(
      (d) => '<div class="doc">' + link(d.url, d.type) + (d.children?.length ? documentList(d.children) : /TOC\.html/i.test(d.url) ? "<small>\u8BF7\u6253\u5F00\u539F\u76EE\u5F55\u6838\u5BF9\u6587\u4EF6</small>" : "") + "</div>"
    ).join("");
  }
  async function regulator(d, k, box, n = 0) {
    const slug = ({
      rituximab: "mabthera",
      obinutuzumab: "gazyvaro",
      ofatumumab: "kesimpta",
      epcoritamab: "tepkinly"
    }[d.key] || d.brand?.split(" ")[0] || "").toLowerCase();
    if (k === "ema") {
      box.innerHTML = slug && d.trusted ? link(
        "https://www.ema.europa.eu/en/medicines/human/EPAR/" + enc2(slug),
        "EPAR \xB7 " + slug
      ) : "\u8BF7\u901A\u8FC7\u4E0A\u65B9 EMA \u68C0\u7D22\u6838\u5B9E\u4EA7\u54C1\u3002";
      if (d.key === "mosunetuzumab")
        box.innerHTML += "<br>" + link(
          "https://www.ema.europa.eu/en/documents/assessment-report/lunsumio-epar-public-assessment-report_en.pdf#page=14",
          "Assessment Report \xB7 Quality \xA72.4"
        );
      return;
    }
    try {
      const v = await page(
        k,
        d.key + "~" + (d.approval.identifier?.match(/BLA (\d+)/)?.[1] || "") + "~" + n
      );
      {
        box.innerHTML = "<small>\u7533\u8BF7\u68C0\u7D22\u7ED3\u679C " + v.total + " \u6761 \xB7 \u8BF7\u6838\u5BF9\u6210\u5206\u53CA\u4EA7\u54C1</small>" + v.rows.map(
          (x) => "<details open><summary>" + esc(x.id + " \xB7 " + x.name) + "</summary>" + overview(x.id) + x.sub.map(
            (s) => "<details " + (s.label.startsWith("ORIG") ? "open" : "") + "><summary>" + esc(s.label) + " (" + s.docs.length + ")</summary>" + (documentList(s.docs) || "\u672A\u5217\u51FA\u516C\u5F00\u6587\u4EF6") + "</details>"
          ).join("") + "</details>"
        ).join("");
        if (v.total > (n + 1) * 20) {
          const more = document.createElement("button");
          more.textContent = "\u66F4\u591A\u7533\u8BF7";
          box.append(more);
          more.onclick = () => {
            const next = document.createElement("div");
            more.replaceWith(next);
            regulator(d, k, next, n + 1);
          };
        }
      }
    } catch {
      box.textContent = "openFDA \u8BFB\u53D6\u5931\u8D25\uFF0C\u8BF7\u91CD\u8BD5\u68C0\u7D22\u6216\u6253\u5F00\u5B98\u65B9\u5165\u53E3\u3002";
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
    box.innerHTML = "<small>" + esc(d.match) + " \xB7 " + esc(d.trusted ? "\u6574\u7406\u8BB0\u5F55" : "\u6570\u636E\u5E93\u5019\u9009") + '</small><div class="line"><h2>' + esc(d.name) + '</h2><button id="copy">\u590D\u5236\u540D\u79F0</button></div><small>' + esc(d.brand) + " \xB7 " + esc(d.tags.join(" / ")) + "</small><p>" + esc(d.mechanisms.join(" \xB7 ")) + "</p>" + link(d.s?.url, d.s?.title) + " " + (d.additional ? link(d.additional.url, "\u6570\u636E\u5E93\u8BB0\u5F55") : "") + "<p>" + esc(d.approval.identifier) + " " + esc(d.approval.initialYear) + " \xB7 " + esc(d.s?.locator) + " " + esc(d.s?.checkedAt) + "</p><details><summary>\u5173\u8054\u5B9E\u4F53\u4E0E\u7814\u7A76\u9636\u6BB5</summary>" + esc(d.targetIds.join(" \xB7 ")) + "<p>\u6570\u636E\u5E93\u6700\u9AD8\u9636\u6BB5 " + esc(d.clinicalStage || "\u672A\u5217\u51FA") + "\uFF0C\u4E0D\u4EE3\u8868\u5F53\u524D\u4E0A\u5E02\u72B6\u6001\u3002</p>" + link("https://clinicaltrials.gov/search?term=" + enc2(d.key), "\u4E34\u5E8A\u8BD5\u9A8C") + "</details><h3>\u76D1\u7BA1\u8D44\u6599</h3>" + (d.approval.identifier?.startsWith("BLA") ? overview(d.approval.identifier) + " \xB7 " : "") + link(
      "https://www.ema.europa.eu/en/search?search_api_fulltext=" + enc2(d.key),
      "EMA \u68C0\u7D22"
    ) + '<div class="actions"><button id="reg">\u67E5\u770B FDA \u4E0E EMA \u6587\u4EF6</button></div><div id="regbody"></div>';
    $("#copy").onclick = async (e) => {
      try {
        await navigator.clipboard.writeText(d.name);
        e.target.textContent = "\u5DF2\u590D\u5236";
      } catch {
        e.target.textContent = "\u8BF7\u9009\u4E2D\u540D\u79F0\u590D\u5236";
      }
    };
    $("#reg").onclick = () => {
      const target = $("#regbody");
      target.innerHTML = '<small>openFDA \u8FD4\u56DE\u7533\u8BF7\u8BB0\u5F55\u3002\u5BA1\u8BC4\u76EE\u5F55\u53CA PDF \u8BF7\u5728\u5B98\u65B9\u9875\u9762\u6253\u5F00\u3002</small><h3>FDA</h3><div class="us">\u67E5\u8BE2\u4E2D\u2026</div><h3>EMA</h3><div class="eu">\u67E5\u8BE2\u4E2D\u2026</div>';
      if (d.key === "mosunetuzumab")
        target.insertAdjacentHTML(
          "beforeend",
          "<h3>\u5DF2\u6838\u5BF9\u7684\u539F\u6587</h3>" + link(
            "https://www.accessdata.fda.gov/drugsatfda_docs/nda/2023/761263Orig1s000ChemR.pdf#page=32",
            "FDA \xB7 Product Quality Review \u7B2C 32 \u9875"
          ) + "<p>\u672C\u9875\u51FA\u73B0\u4E0E\u9776\u70B9\u4E0D\u4E00\u81F4\u7684 VEGF \u6587\u5B57\uFF0C\u9700\u6838\u5BF9\u4E0A\u4E0B\u6587\u3002</p>"
        );
      regulator(d, "fda", target.querySelector(".us"));
      regulator(d, "ema", target.querySelector(".eu"));
    };
    if (tab === 3) $("#reg").click();
    if (d.id?.startsWith("CHEMBL"))
      box.insertAdjacentHTML(
        "beforeend",
        link(
          "https://www.ebi.ac.uk/chembl/explore/compound/" + enc2(d.id),
          "ChEMBL \xB7 " + d.id
        )
      );
    box.insertAdjacentHTML(
      "afterbegin",
      '<button class="close" aria-label="\u5173\u95ED\u8BE6\u60C5">\xD7</button>'
    );
    box.querySelector(".close").onclick = () => document.body.classList.remove("opened");
    const records = [
      ...d.records || [],
      ...(d.linked || []).flatMap((x) => x.records || [])
    ];
    if (records.length)
      box.insertAdjacentHTML(
        "beforeend",
        "<details><summary>\u5B9E\u65F6\u5173\u8054\u8BC1\u636E \xB7 " + records.length + "</summary>" + records.map(
          (x) => "<p>" + esc(x.targetIds.join(" \xB7 ")) + "<br>" + esc(x.mechanisms.join(" / ")) + "</p>"
        ).join("") + "</details>"
      );
    box.scrollTop = 0;
  }
  function empty() {
    return data.drugs?.error ? "\u5B9E\u65F6\u67E5\u8BE2\u5931\u8D25\uFF0C\u4E0D\u80FD\u5224\u65AD\u662F\u5426\u6709\u5339\u914D\u836F\u7269\u3002" : controller && !data.drugs ? "\u6B63\u5728\u67E5\u8BE2\u2026" : rows.length ? "\u5F53\u524D\u7B5B\u9009\u4E0B\u6CA1\u6709\u8BB0\u5F55\u3002" : "\u672A\u627E\u5230\u53EF\u5C55\u793A\u8BB0\u5F55\uFF0C\u8BF7\u6838\u67E5\u6765\u6E90\u72B6\u6001\u3002";
  }
  function table() {
    const list = rows.filter(
      (d) => (!filters.text || (d.name + " " + d.brand).toLowerCase().includes(filters.text.toLowerCase())) && ["match", "tags", "agency"].every(
        (k) => !filters[k] || [d[k]].flat().includes(filters[k])
      )
    );
    const main = list.filter((x) => ["\u5B8C\u5168\u5339\u914D", "\u5305\u542B\u5168\u90E8"].includes(x.match));
    const buttons = (arr) => arr.map(
      (d) => '<button class="drug" data-row="' + rows.indexOf(d) + '"><span><b>' + esc(d.name) + "</b><small>" + esc(d.brand || d.clinicalStage) + '</small></span><span class="wide">' + esc(d.targetIds.slice(0, 4).join(" \xB7 ")) + (d.targetIds.length > 4 ? " \u2026" : "") + '</span><span class="wide moa" title="' + esc(d.mechanisms.join(" / ")) + '">' + esc(d.mechanisms.join(" / ")) + "</span><span>" + esc(d.tags.join(" / ")) + "</span><span>" + esc(d.match) + "</span><span>" + esc(d.agency) + "</span></button>"
    ).join("");
    out.innerHTML = '<div class="split"><div class="panel"><div class="drug labels"><span>\u836F\u7269 / \u5546\u54C1\u540D</span><span class="wide">\u5173\u8054\u9776\u70B9</span><span class="wide">\u4F5C\u7528\u673A\u5236</span><span>\u5206\u5B50\u5F62\u5F0F</span><span>\u9776\u70B9\u5173\u7CFB</span><span>\u6279\u51C6\u8BC1\u636E</span></div>' + (buttons(main) || "<p>" + (list.length ? "\u5F53\u524D\u4EC5\u6709\u5019\u9009\u6216\u90E8\u5206\u5339\u914D" : empty()) + "</p>") + ["\u5F85\u6838\u5B9E", "\u90E8\u5206\u5339\u914D"].map((m) => {
      const a = list.filter((d) => d.match === m);
      return a.length ? "<details " + (filters.match === m || m === "\u5F85\u6838\u5B9E" ? "open" : "") + "><summary>" + m + " \xB7 " + a.length + "</summary>" + buttons(a) + "</details>" : "";
    }).join("") + "</div><aside></aside></div>";
    if (innerWidth >= 930 && list.length && document.body.dataset.mode === "B")
      document.body.classList.add("opened");
    const panel = $(".panel");
    panel.insertAdjacentHTML(
      "afterbegin",
      '<div class="count">\u5339\u914D ' + main.length + "\u3000\xB7\u3000\u5F85\u6838\u5B9E " + list.filter((x) => x.match === "\u5F85\u6838\u5B9E").length + "\u3000\xB7\u3000\u90E8\u5206\u5339\u914D " + list.filter((x) => x.match === "\u90E8\u5206\u5339\u914D").length + "</div>"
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
      (b) => b.onclick = () => {
        document.body.classList.add("opened");
        choose(rows[b.dataset.row]);
      }
    );
    choose(
      list.find((d) => d.sourceId === selected) || main[0] || list.find((d) => d.match === "\u5F85\u6838\u5B9E") || (filters.match ? list[0] : null)
    );
  }
  function render() {
    $("nav").innerHTML = ["\u836F\u7269\u4E0E\u673A\u5236", "\u9776\u70B9\u6982\u89C8", "\u7814\u7A76\u6587\u732E", "\u5BA1\u8BC4\u8D44\u6599"].map(
      (x, i) => '<button aria-pressed="' + (tab === i) + '">' + x + "</button>"
    ).join("");
    document.querySelectorAll("nav button").forEach(
      (b, i) => b.onclick = () => {
        scrolls[tab] = scrollY;
        tab = i;
        document.body.classList.toggle("opened", tab === 3);
        render();
        scrollTo(0, scrolls[i] || 0);
      }
    );
    const r = data[keys[tab]];
    $("#summary").innerHTML = '<div class="line"><h1>' + esc(term.replaceAll("\xD7", " \xD7 ")) + "</h1><small>" + esc(stamp) + "</small></div>";
    $("#filters").innerHTML = "";
    if (tab === 1 || tab === 2) {
      if (!r || r.error) {
        out.textContent = r?.error ? "\u67E5\u8BE2\u672A\u5B8C\u6210" : !controller ? "\u70B9\u51FB\u9876\u90E8\u68C0\u7D22\u83B7\u53D6\u5B9E\u65F6\u6570\u636E\u3002" : "\u67E5\u8BE2\u4E2D\u2026";
        return;
      }
      out.innerHTML = tab === 1 ? r.map(
        (x) => '<div class="sheet"><h2>' + esc(x.n) + " " + link(
          "https://www.genenames.org/tools/search/#!/?query=" + enc2(x.n),
          "HGNC"
        ) + " " + (x.id ? link("https://www.uniprot.org/uniprotkb/" + x.id, x.id) : "") + "</h2><p>" + esc(x.info) + "</p>" + (x.notes || []).map(([k, v]) => "<b>" + esc(k) + "</b><p>" + esc(v) + "</p>").join("") + "</div>"
      ).join("") : "\u6807\u9898\u4E0E\u6458\u8981\u68C0\u7D22 \xB7 \u6700\u591A 15 \u6761\uFF0C\u5B9E\u9645\u8FD4\u56DE " + r.length + r.map(
        (x) => '<div class="sheet">' + link(
          "https://europepmc.org/article/" + enc2(x.source) + "/" + enc2(x.id),
          x.title
        ) + "<br>" + esc(x.journalTitle) + " \xB7 " + esc(x.pubYear) + "</div>"
      ).join("");
      return;
    }
    rows = collect(term, r);
    const state = term.includes("CLDN18.2") ? "\u5F02\u6784\u4F53\u672A\u83B7\u5F97\u7279\u5F02\u8BC1\u636E\uFF0C\u4E0D\u5408\u5E76 CLDN18" : r?.error ? "\u8FDC\u7A0B\u67E5\u8BE2\u672A\u5B8C\u6210 \xB7 \u4EC5\u672C\u5730\u8D44\u6599" : !r ? controller ? "\u5B9E\u65F6\u67E5\u8BE2\u4E2D\u2026" : "\u672C\u5730\u8D44\u6599" : r.status === "ok" ? "\u5DF2\u5408\u5E76\u6570\u636E\u5E93\u5019\u9009 \xB7 \u5C55\u5F00\u5F85\u6838\u5B9E\u67E5\u770B" : r.status === "partial" ? "\u90E8\u5206\u6765\u6E90\u672A\u5B8C\u6210" : "\u6CA1\u6709\u53EF\u7528\u7684\u5B9E\u65F6\u836F\u7269\u8BB0\u5F55";
    $("#filters").innerHTML = '<div class="line"><input id="find" placeholder="\u7B5B\u9009\u836F\u7269\u6216\u5546\u54C1\u540D" value="' + esc(filters.text) + '">' + ["match", "tags", "agency"].map(
      (k, i) => '<select aria-label="' + k + '"><option value="">' + ["\u5168\u90E8\u5173\u7CFB", "\u5206\u5B50\u5F62\u5F0F", "\u6279\u51C6\u8BC1\u636E"][i] + "</option>" + [...new Set(rows.flatMap((d) => d[k]))].map(
        (v) => "<option " + (filters[k] === v ? "selected" : "") + ">" + esc(v) + "</option>"
      ).join("") + "</select>"
    ).join("") + "</div><p>" + esc(state) + " \xB7 \u672C\u5730\u53C2\u8003 " + rows.filter((d) => d.trusted).length + " \xB7 \u5B9E\u65F6\u5019\u9009\uFF08\u53BB\u91CD\u540E\u65B0\u589E\uFF09 " + rows.filter((d) => !d.trusted).length + "</p>";
    $("#filters .line").insertAdjacentHTML(
      "beforeend",
      '<input type="range" id="width" aria-label="\u8BE6\u60C5\u9762\u677F\u5BBD\u5EA6" title="\u8C03\u6574\u8BE6\u60C5\u5BBD\u5EA6" min="31" max="50" value="' + (parseInt(document.body.style.getPropertyValue("--side")) || 39) + '">'
    );
    $("#width").oninput = (e) => document.body.style.setProperty("--side", e.target.value + "%");
    for (const item of r?.ambiguous || []) {
      const b = document.createElement("button");
      b.textContent = item.input + " \u2192 " + item.name + " \xB7 " + item.id;
      b.onclick = () => {
        $("#q").value = term.split("\xD7").map((x) => x === item.input ? item.name : x).join("\xD7");
        $("form").requestSubmit();
      };
      $("#filters").append(b);
    }
    $("#find").oninput = (e) => {
      filters.text = e.target.value;
      table();
    };
    document.querySelectorAll("select").forEach(
      (b) => b.onchange = () => {
        filters[b.getAttribute("aria-label")] = b.value;
        table();
      }
    );
    table();
  }
  render();
  matchMedia("(max-width:929px)").addEventListener(
    "change",
    () => mode(document.body.dataset.mode)
  );
})();
