const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

const script = fs.readFileSync("demo.js", "utf8");
const sample = JSON.stringify({
  claim_reference: "DEMO-CLM-2048",
  policy_reference: "DEMO-POL-7319",
  loss_date: "2026-11-18",
  loss_state: "TX",
  vehicle_count: 2,
  driver_name: "Alex Morgan",
  vehicle_vin: "ZXCVBNM1234567890",
  incident_description: "Synthetic rear-end collision at a junction."
}, null, 2);

const handlers = {};
const elements = {
  "claim-json": { value: sample },
  "results": { innerHTML: "" },
  "run-checks": { addEventListener: (event, fn) => { handlers.run = fn; } },
  "reset-sample": { addEventListener: (event, fn) => { handlers.reset = fn; } }
};
const document = { getElementById: id => elements[id] };
vm.runInNewContext(script, { document, Date, JSON, Number, Array, String, RegExp, Error });

handlers.run();
assert.match(elements.results.innerHTML, /8 checks passed/);
assert.match(elements.results.innerHTML, /RULE CHECKS PASSED/);

const missingReference = JSON.parse(sample);
missingReference.claim_reference = "";
elements["claim-json"].value = JSON.stringify(missingReference);
handlers.run();
assert.match(elements.results.innerHTML, /HUMAN REVIEW REQUIRED/);
assert.match(elements.results.innerHTML, /Claim reference — REVIEW/);

const unsafeText = JSON.parse(sample);
unsafeText.claim_reference = '<img src=x onerror="alert(1)">';
elements["claim-json"].value = JSON.stringify(unsafeText);
handlers.run();
assert.match(elements.results.innerHTML, /&lt;img/);
assert.doesNotMatch(elements.results.innerHTML, /<img/);

elements["claim-json"].value = "{";
handlers.run();
assert.match(elements.results.innerHTML, /INVALID JSON/);

handlers.reset();
assert.equal(elements["claim-json"].value, sample);
console.log("PASS: sample validation, exception routing, HTML escaping, invalid JSON handling, and reset.");
