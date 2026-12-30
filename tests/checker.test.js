import test from "node:test";
import assert from "node:assert/strict";
import { checkIdentifier, checkBatch } from "../src/checker.js";

test("decodes a listed company", () => {
  const result = checkIdentifier("L17110MH1973PLC019786", 2026);
  assert.equal(result.valid, true);
  assert.deepEqual(result.details, {
    entity: "Company",
    listing: "Listed",
    state: "Maharashtra",
    year: 1973,
    companyType: "Public limited company",
    industry: "17110",
    serial: "019786",
  });
});
test("normalises case and surrounding whitespace", () => {
  assert.equal(
    checkIdentifier("  u72900ka2003ptc033028  ", 2026).details.state,
    "Karnataka",
  );
});
test("decodes one-person and government companies", () => {
  assert.equal(
    checkIdentifier("U74999TN2014OPC098340", 2026).details.companyType,
    "One-person company",
  );
  assert.equal(
    checkIdentifier("U12345DL2010GOI123456", 2026).details.companyType,
    "Central government company",
  );
  assert.equal(
    checkIdentifier("U12345DL2010SGC123456", 2026).details.companyType,
    "State government company",
  );
});
test("LLPIN has no encoded state, year or listing", () => {
  const result = checkIdentifier("aaa-1234");
  assert.equal(result.valid, true);
  assert.equal(result.kind, "LLP");
  assert.equal(result.details.state, null);
  assert.equal(result.details.year, null);
  assert.equal(result.details.listing, null);
});
test("rejects malformed LLPINs and short or long CINs", () => {
  for (const value of [
    "AAA-123",
    "AAA-12X4",
    "AAA1234",
    "L17110MH1973PLC01978",
    "L17110MH1973PLC0197860",
    "",
  ]) {
    assert.equal(checkIdentifier(value, 2026).valid, false, value);
  }
});
test("reports each malformed field independently", () => {
  const r = checkIdentifier("X12A45ZZ9999XYZ12A456", 2026);
  assert.equal(r.valid, false);
  assert.deepEqual(
    r.errors.map((e) => e.field),
    [
      "Listing",
      "Industry code",
      "State",
      "Year",
      "Company type",
      "Registration number",
    ],
  );
});
test("checks historical state aliases and rejects future years", () => {
  assert.equal(
    checkIdentifier("U12345OR1999PTC000001", 2026).details.state,
    "Odisha",
  );
  assert.equal(
    checkIdentifier("U12345UK2027PTC000001", 2026).errors[0].field,
    "Year",
  );
});
test("batch handles mixed newline styles, blanks, duplicates and large lists", () => {
  const results = checkBatch(
    "AAA-1234\r\n\nU12345DL2010PTC123456\rAAA-1234\nwrong",
    2026,
  );
  assert.deepEqual(
    results.map((r) => r.valid),
    [true, true, true, false],
  );
  assert.equal(
    checkBatch(Array(10000).fill("AAA-1234").join("\n")).length,
    10000,
  );
  assert.deepEqual(checkBatch(" \n\r "), []);
});