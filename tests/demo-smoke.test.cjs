const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

const script = fs.readFileSync("demo.js", "utf8");
const sample = JSON.stringify({
  invoice_number: "INV-2026-1042",
  supplier_name: "Northstar Office Supplies Ltd",
  invoice_date: "2026-12-02",
  due_date: "2027-01-01",
  currency: "GBP",
  subtotal: 1250,
  tax: 250,
  total: 1500,
  purchase_order_reference: "PO-7781"
}, null, 2);

const handlers = {};
const elements = {
  "invoice-json": { value: sample },
  "results": { innerHTML: "" },
  "run-checks": { addEventListener: (event, fn) => { handlers.run = fn; } },
  "reset-sample": { addEventListener: (event, fn) => { handlers.reset = fn; } }
};
const document = { getElementById: id => elements[id] };
vm.runInNewContext(script, { document, Date, JSON, Number, Array, String, RegExp, Error, Set });

handlers.run();
assert.match(elements.results.innerHTML, /11 checks passed/);
assert.match(elements.results.innerHTML, /RULE CHECKS PASSED/);

const duplicate = JSON.parse(sample);
duplicate.invoice_number = "INV-2026-1001";
elements["invoice-json"].value = JSON.stringify(duplicate);
handlers.run();
assert.match(elements.results.innerHTML, /HUMAN REVIEW REQUIRED/);
assert.match(elements.results.innerHTML, /Duplicate reference check — REVIEW/);

const mismatch = JSON.parse(sample);
mismatch.total = 1600;
elements["invoice-json"].value = JSON.stringify(mismatch);
handlers.run();
assert.match(elements.results.innerHTML, /Subtotal \+ tax = total — REVIEW/);

const unsafeText = JSON.parse(sample);
unsafeText.invoice_number = '<img src=x onerror="alert(1)">';
elements["invoice-json"].value = JSON.stringify(unsafeText);
handlers.run();
assert.match(elements.results.innerHTML, /&lt;img/);
assert.doesNotMatch(elements.results.innerHTML, /<img/);

elements["invoice-json"].value = "{";
handlers.run();
assert.match(elements.results.innerHTML, /INVALID JSON/);

handlers.reset();
assert.equal(elements["invoice-json"].value, sample);
console.log("PASS: invoice checks, duplicate review, arithmetic mismatch, HTML escaping, invalid JSON handling, and reset.");
