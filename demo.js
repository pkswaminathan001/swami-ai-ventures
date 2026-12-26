(() => {
  "use strict";
  const input = document.getElementById("claim-json");
  const results = document.getElementById("results");
  const run = document.getElementById("run-checks");
  const reset = document.getElementById("reset-sample");
  const sample = input.value;

  function validate(data) {
    const checks = [];
    const add = (name, ok, detail) => checks.push({name, status: ok ? "PASS" : "REVIEW", detail});
    add("Claim reference", typeof data.claim_reference === "string" && data.claim_reference.trim().length >= 5, "A labelled claim reference is required.");
    add("Policy reference", typeof data.policy_reference === "string" && data.policy_reference.trim().length >= 5, "A labelled policy reference is required.");
    const dateOk = typeof data.loss_date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(data.loss_date) && !Number.isNaN(Date.parse(data.loss_date)) && new Date(data.loss_date).toISOString().slice(0,10) === data.loss_date;
    add("Loss date", dateOk, "Expected a valid calendar date in YYYY-MM-DD format.");
    add("Loss state", typeof data.loss_state === "string" && /^[A-Z]{2}$/.test(data.loss_state), "Expected a two-letter state code; this demo does not verify jurisdiction-specific rules.");
    add("Vehicle count", Number.isInteger(data.vehicle_count) && data.vehicle_count > 0 && data.vehicle_count <= 20, "Expected a whole number between 1 and 20.");
    add("Driver name", typeof data.driver_name === "string" && data.driver_name.trim().length >= 2, "A driver name is required for this illustrative schema.");
    const vin = typeof data.vehicle_vin === "string" ? data.vehicle_vin.trim().toUpperCase() : "";
    add("Vehicle identifier format", /^[A-HJ-NPR-Z0-9]{17}$/.test(vin), "Expected 17 characters; I, O and Q are excluded by this format check. No ownership or identity is inferred.");
    add("Incident description", typeof data.incident_description === "string" && data.incident_description.trim().length >= 10, "A brief incident description is required.");
    return checks;
  }

  function render(checks, data) {
    const passed = checks.filter(x => x.status === "PASS").length;
    const review = checks.length - passed;
    const pill = review ? '<span class="status-pill review">HUMAN REVIEW REQUIRED</span>' : '<span class="status-pill pass">RULE CHECKS PASSED</span>';
    const rows = checks.map(x => '<li><strong>' + escapeHtml(x.name) + ' — ' + x.status + '</strong><br><span>' + escapeHtml(x.detail) + '</span></li>').join("");
    const audit = {
      event: "synthetic_validation_run",
      timestamp_utc: new Date().toISOString(),
      record_reference: typeof data.claim_reference === "string" ? data.claim_reference : "UNAVAILABLE",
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
      '<p class="demo-caveat">A passed rule check is not proof that the underlying information is true. A person must verify source documents and resolve exceptions.</p>';
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, ch => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[ch]));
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
    results.innerHTML = '<h3>Validation results</h3><p style="color:var(--muted);font-size:12px">Sample restored. Run the checks to see results.</p>';
  });
})();