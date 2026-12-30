import { checkBatch } from "./checker.js";

const get = (id) => document.getElementById(id);
const input = get("identifiers");
const results = get("results");
const empty = get("empty-results");
const filter = get("filter-select");
const exportButton = get("export-button");
const examples =
  "L17110MH1973PLC019786\nU72900KA2003PTC033028\nAAA-1234\nU74999TN2014OPC098340\nL12345XX2020PLC123456";
let checked = [];
let visibleLimit = 50;
let hasChecked = false;

function element(tag, className, content) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (content !== undefined) node.textContent = content;
  return node;
}
function updateCount() {
  const count = input.value
    .split(/\r\n|\n|\r/)
    .filter((line) => line.trim()).length;
  get("input-count").textContent =
    count + (count === 1 ? " identifier" : " identifiers");
}
function resultRow(result, index) {
  const row = element("article", "result-row");
  const top = element("div", "result-top");
  const id = element(
    "div",
    "result-id",
    result.value.length > 70 ? result.value.slice(0, 70) + "…" : result.value,
  );
  const status = element(
    "span",
    result.valid ? "status-valid" : "status-invalid",
    result.valid ? "Valid format" : "Invalid",
  );
  top.append(id, status);
  row.append(top);
  if (result.valid) {
    const d = result.details;
    const fields = element("dl", "result-fields");
    for (const [label, value] of [
      ["Entity", d.entity],
      ["Listing", d.listing],
      ["State", d.state],
      ["Year", d.year],
      ["Type", d.companyType],
    ]) {
      const pair = element("div", "result-field");
      pair.append(
        element("dt", "", label),
        element("dd", "", value ?? "Not encoded"),
      );
      fields.append(pair);
    }
    row.append(fields);
  } else {
    const errors = element("ul", "result-error");
    for (const error of result.errors)
      errors.append(element("li", "", error.message));
    row.append(errors);
  }
  return row;
}
function render() {
  results.replaceChildren();
  const selected = checked.filter(
    (r) =>
      filter.value === "all" || (filter.value === "valid" ? r.valid : !r.valid),
  );
  get("results-count").textContent = checked.length + " checked";
  exportButton.disabled = checked.length === 0;
  empty.hidden = selected.length > 0;
  if (!selected.length) {
    empty.querySelector("h4").textContent =
      hasChecked && checked.length ? "No matching results" : "No results yet";
    empty.querySelector("p").textContent =
      hasChecked && checked.length
        ? "Choose another filter to see your results."
        : "Check a list of identifiers to see their details here.";
    return;
  }
  const fragment = document.createDocumentFragment();
  selected
    .slice(0, visibleLimit)
    .forEach((r, i) => fragment.append(resultRow(r, i)));
  results.append(fragment);
  if (selected.length > visibleLimit) {
    const more = element(
      "button",
      "load-more",
      "Show more (" + (selected.length - visibleLimit) + " remaining)",
    );
    more.type = "button";
    more.addEventListener("click", () => {
      visibleLimit += 50;
      render();
    });
    results.append(more);
  }
}
get("checker-form").addEventListener("submit", (event) => {
  event.preventDefault();
  if (!input.value.trim()) {
    input.setCustomValidity("Paste at least one CIN or LLPIN to check.");
    input.reportValidity();
    input.focus();
    return;
  }
  input.setCustomValidity("");
  checked = checkBatch(input.value);
  hasChecked = true;
  visibleLimit = 50;
  filter.value = "all";
  render();
  if (window.matchMedia("(max-width: 760px)").matches) {
    get("results-title").scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
      block: "start",
    });
  }
});
input.addEventListener("input", () => {
  input.setCustomValidity("");
  updateCount();
});
get("example-button").addEventListener("click", () => {
  input.value = examples;
  input.setCustomValidity("");
  updateCount();
  input.focus();
});
get("clear-button").addEventListener("click", () => {
  input.value = "";
  input.setCustomValidity("");
  checked = [];
  hasChecked = false;
  filter.value = "all";
  updateCount();
  render();
  input.focus();
});
filter.addEventListener("change", () => {
  visibleLimit = 50;
  render();
});
function csvCell(value) {
  let s = String(value ?? "");
  if (/^[\s]*[=+@-]/.test(s)) s = "'" + s;
  return '"' + s.replaceAll('"', '""') + '"';
}
exportButton.addEventListener("click", () => {
  const rows = [
    [
      "Identifier",
      "Format valid",
      "Entity",
      "Listing",
      "State",
      "Year",
      "Type",
      "Issues",
    ],
  ];
  for (const r of checked)
    rows.push([
      r.value,
      r.valid ? "Yes" : "No",
      r.details?.entity,
      r.details?.listing,
      r.details?.state,
      r.details?.year,
      r.details?.companyType,
      r.errors.map((e) => e.message).join("; "),
    ]);
  const blob = new Blob(
    [rows.map((row) => row.map(csvCell).join(",")).join("\r\n")],
    { type: "text/csv;charset=utf-8" },
  );
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "filesure-check-results.csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});
updateCount();
render();
