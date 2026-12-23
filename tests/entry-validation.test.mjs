import assert from "node:assert/strict";
import test from "node:test";
import { dateEntryCheck, isCalendarDate, moneyEntryCheck, textEntryCheck } from "../app/lib/entry-validation.ts";
import { calculateCompanyDeadlines } from "../app/lib/lhdn-compliance.ts";
import { validateReceiptDraft } from "../app/lib/receipt-extraction.ts";
import { createReceiptJournal } from "../app/lib/accounting.ts";

test("money checks distinguish blank, bad precision, disallowed negatives and valid format", () => {
  assert.equal(moneyEntryCheck("").state, "idle");
  assert.equal(moneyEntryCheck("", { required: true }).state, "error");
  for (const invalid of ["abc", -0.01, 0.001, 100.001, Infinity, true, "1000000000"]) assert.equal(moneyEntryCheck(invalid).state, "error", String(invalid));
  for (const valid of [0, 0.29, "24.99", 999_999_999.99]) assert.equal(moneyEntryCheck(valid).state, "pass", String(valid));
  assert.equal(moneyEntryCheck(-100.01, { min: -1000 }).state, "pass");
  assert.equal(moneyEntryCheck(100.01, { max: 100 }).state, "error");
});

test("an apparent match needing evidence is not a passed check", () => {
  assert.equal(textEntryCheck(" Supplier ", { review: true }).state, "review");
  assert.equal(textEntryCheck(" ", { required: true }).state, "error");
  assert.equal(textEntryCheck("Input").state, "pass");
});

test("date checks reject impossible dates and stamp dates before execution", () => {
  assert.equal(isCalendarDate("2024-02-29"), true);
  assert.equal(isCalendarDate("2026-02-29"), false);
  assert.equal(dateEntryCheck("", false).state, "idle");
  assert.equal(dateEntryCheck("2026-05-01", true, { after: "2026-05-02" }).state, "error");
  assert.equal(dateEntryCheck("2026-05-03", true, { after: "2026-05-02" }).state, "pass");
  assert.equal(calculateCompanyDeadlines("9999-12-31"), null);
});

test("receipt validation cannot roll an impossible date or accept a future issue date", () => {
  const now = new Date("2026-11-13T18:00:00Z"); // 14 Nov in Malaysia.
  for (const date of ["31 Feb 2026", "2026-02-29", "15 Nov 2026"]) assert.equal(validateReceiptDraft({ date, merchant: "Shop", amount: 24.50 }, now).dateValid, false);
  assert.equal(validateReceiptDraft({ date: "14 Nov 2026", merchant: "Shop", amount: 24.50 }, now).dateValid, true);
  assert.equal(validateReceiptDraft({ date: "14 Nov 2026", merchant: "Shop", amount: 0.001 }, now).blocking, true);
});

test("previously saved Malaysian September dates remain valid and keep the journal date", () => {
  for (const date of ["10 Sep 2026", "10 Sept 2026", "2026-09-10"]) {
    const receipt = { id: "sept", merchant: "Stationery shop", date, amount: 24.50, category: "Stationery", businessUse: 100, taxUse: "Business" };
    assert.equal(validateReceiptDraft(receipt, new Date("2026-11-13")).dateNeedsReview, false);
    assert.equal(createReceiptJournal(receipt).date, "2026-09-10");
  }
});
