import assert from "node:assert/strict";
import test from "node:test";
import { balanceSheet, cashFlowStatement, chartOfAccounts, COMPANY_OPENING_DATE, companyTaxWorkingPaper, createReceiptJournal, formalCompanyJournals, legacyCompanyDemoReceipts, profitAndLoss, readJournalRegister, reverseJournal, sanitizeJournalEntries, seedJournalEntries, taxComputation, trialBalance, validateJournal, validCompanyOpeningJournal } from "../app/lib/accounting.ts";
import { buildCompanyDemoJournals, companyBookGroups, validCompanyBookChecks } from "../app/lib/company-books.ts";

test("legacy example journals and their reversals never reach formal company reports", () => {
  const example = seedJournalEntries[0];
  const real = { ...example, id: "real-capital", reference: "CAP-REAL" };
  const stored = sanitizeJournalEntries(JSON.parse(JSON.stringify([...seedJournalEntries, reverseJournal(example), real])));
  assert.deepEqual(formalCompanyJournals(stored), [real]);
  assert.deepEqual(formalCompanyJournals(seedJournalEntries), []);
  assert.equal(profitAndLoss(formalCompanyJournals(stored)).revenue, 0);
  const changed = { ...example, description: "A real journal with a legacy-style ID" };
  assert.deepEqual(formalCompanyJournals([changed]), [changed]);
});

test("example journals balance and show reconciled statements without writing to the formal ledger", () => {
  const demo = buildCompanyDemoJournals(seedJournalEntries);
  assert.equal(demo.length, 21);
  assert.equal(new Set(demo.map((item) => item.id)).size, demo.length);
  assert.ok(demo.every((journal) => journal.reference.startsWith("DEMO-") && validateJournal(journal, chartOfAccounts)));
  const tb = trialBalance(demo);
  assert.equal(tb.reduce((sum, row) => sum + row.debit, 0), tb.reduce((sum, row) => sum + row.credit, 0));
  assert.equal(profitAndLoss(demo).revenue, 33_800);
  assert.equal(balanceSheet(demo).balanced, true);
  assert.equal(cashFlowStatement(demo).reconciled, true);
});

test("legacy demo receipt journals are excluded in both historic date formats", () => {
  const [receipt] = legacyCompanyDemoReceipts;
  const original = createReceiptJournal(receipt);
  const postedLegacy = { ...original, date: "2026-08-03", status: "posted" };
  assert.deepEqual(formalCompanyJournals([postedLegacy, reverseJournal(postedLegacy)]), []);
  assert.deepEqual(formalCompanyJournals([original]), []);
  const different = { ...original, description: "User-entered description" };
  assert.deepEqual(formalCompanyJournals([different]), [different]);
});

test("company checklist IDs are unique and stored checks are constrained to them", () => {
  const ids = companyBookGroups.flatMap((group) => group.checks.map((item) => item.id));
  assert.equal(new Set(ids).size, ids.length);
  assert.deepEqual(validCompanyBookChecks(null), []);
  assert.deepEqual(validCompanyBookChecks([ids[0], 7, ids[0], "unknown", ids[1]]), [ids[0], ids[1]]);
});

test("the formal company working paper does not assume an asset allowance", () => {
  const tax = taxComputation(seedJournalEntries, chartOfAccounts, { illustrativeAllowance: false });
  assert.equal(tax.fixedAssetCost, 6000);
  assert.ok(tax.addbacks.some((row) => row.account.code === "6200"));
  assert.equal(tax.provisionalCapitalAllowance, 0);
  assert.equal(tax.statutoryIncome, tax.adjustedIncome);
  const exported = companyTaxWorkingPaper(seedJournalEntries);
  assert.equal(exported.statutoryIncome, null);
  assert.equal(exported.capitalAllowance, null);
  assert.equal(exported.incomeBeforeUnconfirmedAdjustments, tax.adjustedIncome);
});

test("a posted company opening balance is brought forward, not reported as operating income", () => {
  const entry = { ...seedJournalEntries[0], id: "true-opening", date: COMPANY_OPENING_DATE, source: "opening", reference: "OB-CONFIRMED" };
  assert.equal(validCompanyOpeningJournal(entry), true);
  assert.equal(validCompanyOpeningJournal({ ...entry, date: "2026-01-01" }), false);
  assert.equal(validCompanyOpeningJournal({ ...entry, lines: [{ accountCode: "1010", debit: 500, credit: 0 }, { accountCode: "4000", debit: 0, credit: 500 }] }), false);
  const cash = cashFlowStatement([entry]);
  assert.equal(cash.openingCash, 30_000);
  assert.equal(cash.endingCash, 30_000);
  assert.equal(cash.operating, 0);
  assert.equal(profitAndLoss([entry]).revenue, 0);
});

test("an absent register can open as empty; a damaged one never reads as empty", () => {
  assert.deepEqual(readJournalRegister(null), []);
  assert.deepEqual(readJournalRegister("[]"), []);
  for (const invalid of ["", "not json", "null", "{}", "[{}]"]) assert.throws(() => readJournalRegister(invalid));
});
