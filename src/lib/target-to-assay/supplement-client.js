import { handleSupplement } from "../../worker/target-to-assay-supplements.js";
import { queryMechanisms } from "./live-mechanisms.js";
import { researchGroups } from "./research.js";
import { searchDrugs } from "./search.js";
export async function loadSupplement(action, body, signal) {
  if (action === "investigational-discovery") {
    const { catalog, sourceChecks, resolvedTargets } = await queryMechanisms(
      body,
      { signal },
    );
    return {
      catalog,
      sourceChecks,
      combinations: researchGroups(
        searchDrugs(
          {
            targets: resolvedTargets.map((t) => t.id),
            matchMode: "verified_scope",
            includeClinical: true,
          },
          catalog,
        ),
      ),
    };
  }
  const data = await handleSupplement(
    action,
    body,
    (x) => x,
    signal || AbortSignal.timeout(15000),
  );
  if (data.error) throw new Error(data.error.code);
  return data;
}
