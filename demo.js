(() => {
  "use strict";
  const input = document.getElementById("invoice-json");
  const results = document.getElementById("results");
  const run = document.getElementById("run-checks");
  const reset = document.getElementById("reset-sample");
  if (!input || !results || !run || !reset) return;
  const sample = input.value;
  const knownSyntheticInvoiceNumbers = new Set(["INV-2026-1001", "INV-2026-1002"]);

  function validDate(value) {
    return typeof value === "string" &&
      /^\d{4}-\d{2}-\d{2}$/.test(value) &&
      !Number.isNaN(Date.parse(value)) &&
      new Date(value).toISOString().slice(0, 10) === value;
  }

  function validate(data) {
    const checks = [];
    const add = (name, ok, detail) => checks.push({name, status: ok ? "PASS" : "REVIEW", detail});
    const invoiceNumber = typeof data.invoice_number === "string" ? data.invoice_number.trim().toUpperCase() : "";
    add("Invoice number", invoiceNumber.length >= 3, "A non-empty invoice number is required.");
    add("Supplier name", typeof data.supplier_name === "string" && data.supplier_name.trim().length >= 2, "A supplier name is required; this check does not verify the supplier's identity.");
    add("Invoice date", validDate(data.invoice_date), "Expected a valid calendar date in YYYY-MM-DD format.");
    add("Due date", validDate(data.due_date) && validDate(data.invoice_date) && data.due_date >= data.invoice_date, "Expected a valid due date on or after the invoice date.");
    add("Currency code", typeof data.currency === "string" && /^[A-Z]{3}$/.test(data.currency), "Expected a three-letter uppercase currency code; this does not validate exchange rates or tax treatment.");
    const amountOk = key => typeof data[key] === "number" && Number.isFinite(data[key]) && data[key] >= 0;
    add("Subtotal", amountOk("subtotal"), "Subtotal must be a non-negative number.");
    add("Tax amount", amountOk("tax"), "Tax must be a non-negative number.");
    add("Total amount", amountOk("total"), "Total must be a non-negative number.");
    const arithmeticOk = amountOk("subtotal") && amountOk("tax") && amountOk("total") &&
      Math.abs((data.subtotal + data.tax) - data.total) < 0.011;
    add("Subtotal + tax = total", arithmeticOk, "The supplied total should equal subtotal plus tax, within one minor currency unit.");
    add("Duplicate reference check", invoiceNumber.length > 0 && !knownSyntheticInvoiceNumbers.has(invoiceNumber),
      "Compared only with two hard-coded synthetic reference numbers; this is not a real ledger-wide duplicate search.");
    const po = typeof data.purchase_order_reference === "string" ? data.purchase_order_reference.trim() : "";
    add("Purchase order reference", po.length > 0, "Missing PO reference is flagged for human review; some invoices may legitimately have no PO.");
    return checks;
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
  }

  function render(checks, data) {
    const passed = checks.filter(x => x.status === "PASS").length;
    const review = checks.length - passed;
    const pill = review
      ? '<span class="status-pill review">HUMAN REVIEW REQUIRED</span>'
      : '<span class="status-pill pass">RULE CHECKS PASSED</span>';
    const rows = checks.map(x => '<li><strong>' + escapeHtml(x.name) + ' — ' + x.status + '</strong><br><span>' + escapeHtml(x.detail) + '</span></li>').join("");
    const audit = {
      event: "synthetic_invoice_validation_run",
      timestamp_utc: new Date().toISOString(),
      invoice_reference: typeof data.invoice_number === "string" ? data.invoice_number : "UNAVAILABLE",
      checks_total: checks.length,
      checks_passed: passed,
      checks_flagged: review,
      decision: review ? "REVIEW_REQUIRED" : "RULE_CHECKS_PASSED",
      automation_scope: "client_side_deterministic_rules_only"
    };
    results.innerHTML = '<h3>Validation outcome</h3>' + pill +
      '<p style="color:var(--muted);font-size:12px">' + passed + ' checks passed · ' + review + ' flagged for review</p>' +
      '<ul style="padding-left:19px;color:#d6e2ef;font-size:12px;line-height:1.8">' + rows + '</ul>' +
      '<h3 style="margin-top:18px">Illustrative audit event</h3><pre>' + escapeHtml(JSON.stringify(audit, null, 2)) + '</pre>' +
      '<p class="demo-caveat">A passed check only means the supplied values met these sample rules. It does not prove that the invoice is genuine, payable, tax-compliant or correctly extracted. A person must verify source documents and approve business decisions.</p>';
  }

  run.addEventListener("click", () => {
    let data;
    try {
      data = JSON.parse(input.value);
      if (!data || Array.isArray(data) || typeof data !== "object") throw new Error("The top-level JSON value must be an object.");
    } catch (error) {
      results.innerHTML = '<h3>Input needs correction</h3><span class="status-pill review">INVALID JSON</span><p style="color:#ffd68b;font-size:12px">' + escapeHtml(error.message) + '</p>';
      return;
    }
    render(validate(data), data);
  });
  reset.addEventListener("click", () => {
    input.value = sample;
    results.innerHTML = '<h3>Validation results</h3><p style="color:var(--muted);font-size:12px">Sample restored. Run the checks to see field-level results.</p>';
  });
})();