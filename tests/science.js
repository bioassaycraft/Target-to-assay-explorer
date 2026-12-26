import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { collect, core } from "../src/evidence.js";
import { canonicalTargetKey as key } from "../src/target-aliases.js";
const ref = JSON.parse(readFileSync("tests/reference.json"));
for (const [term, wanted] of Object.entries(ref)) {
  const names = collect(term)
    .filter((d) => d.match === "完全匹配")
    .map((d) => core(d.name))
    .sort();
  assert.deepEqual(names, wanted.sort());
  console.log(term, names);
}
for (const [a, b] of [
  ["MS4A1", "CD20"],
  ["HER2", "ERBB2"],
  ["PD-L1", "CD274"],
  ["BCMA", "TNFRSF17"],
])
  assert.equal(key(a), key(b));
for (const [a, b] of [
  ["CLDN18.2", "CLDN18"],
  ["CD3", "CD3E"],
])
  assert.notEqual(key(a), key(b));
assert.equal(collect("CD3E").length, 0);
assert.equal(collect("CD20").filter((d) => d.match === "包含全部").length, 4);
const synthetic = {
  drugs: [
    {
      id: "sim",
      name: "test",
      targetIds: ["CD20", "CD3"],
      sourceId: "ot-sim",
      mechanisms: ["indirect"],
    },
  ],
  sources: [],
};
assert.equal(
  collect("CD20×CD3", synthetic).find((x) => x.id === "sim").match,
  "待核实",
);
console.log("fixed checks passed");
const separate = ["EGFR", "ERBB2"].map((x) => ({
  ...synthetic.drugs[0],
  targetIds: [x],
  mechanisms: [x],
}));
const evaluate = (drugs) => collect("EGFR×ERBB2", { drugs });
assert.deepEqual(evaluate(separate), evaluate([...separate].reverse()));
assert.deepEqual(evaluate(separate)[0].targetIds, ["EGFR", "ERBB2"]);
assert.equal(evaluate(separate)[0].match, "待核实");
assert.equal(evaluate(separate)[0].records.length, 2);
