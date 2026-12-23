import assert from "node:assert/strict";
import test from "node:test";
import { PDFDocument } from "pdf-lib";
import { buildCompanyDemoJournals } from "../app/lib/company-books.ts";
import { balanceSheet, cashFlowStatement, chartOfAccounts, profitAndLoss, seedJournalEntries, soleProprietorChartOfAccounts, trialBalance, validateJournal } from "../app/lib/accounting.ts";
import { demoAccountIds, demoAccounts, demoEnterpriseJournals, demoReceipts, demoReceiptJournals, findDemoReceipt } from "../app/lib/demo-data.ts";
import { buildDemoReceiptPdf } from "../app/lib/demo-pdf.ts";

test("demo accounts have different form types and uniquely addressable fake receipts", () => {
  assert.deepEqual(demoAccountIds.map((account) => demoAccounts[account].form), ["BE", "B", "C"]);
  const all = demoAccountIds.flatMap((account) => demoReceipts[account]);
  assert.equal(all.length, 20);
  assert.equal(new Set(all.map(({ id }) => id)).size, all.length);
  for (const account of demoAccountIds) for (const receipt of demoReceipts[account]) {
    assert.ok(receipt.id.startsWith(`demo-${account}-`));
    assert.equal(findDemoReceipt(receipt.id), receipt);
    assert.ok(receipt.amount > 0);
  }
  assert.equal(findDemoReceipt("other-receipt"), undefined);
  assert.equal(demoReceipts.personal.some((receipt) => receipt.posting), false);
});

test("enterprise demo separates the accounting meal expense from tax allocation and private spending", () => {
  const receipts = demoReceipts.enterprise;
  const journal = demoReceiptJournals("enterprise");
  const clientMeal = receipts.find((receipt) => receipt.taxShare === 50);
  assert.equal(clientMeal.amount, 180);
  assert.equal(journal.find((entry) => entry.sourceReceiptId === clientMeal.id).lines[0].debit, 180);
  assert.equal(clientMeal.amount * clientMeal.taxShare / 100, 90);
  const personalMeal = receipts.find((receipt) => receipt.treatment === "personal");
  assert.deepEqual(journal.find((entry) => entry.sourceReceiptId === personalMeal.id).lines[0], { accountCode: "3200", debit: 50, credit: 0 });
  for (const receipt of receipts.filter((receipt) => receipt.treatment === "review")) {
    assert.equal(journal.some((entry) => entry.sourceReceiptId === receipt.id), false);
  }
});

test("enterprise and company demo ledgers balance and reconcile with all three financial statements", () => {
  for (const { account, entries, chart, expected } of [
    { account: "enterprise", entries: [...demoEnterpriseJournals, ...demoReceiptJournals("enterprise")], chart: soleProprietorChartOfAccounts, expected: { revenue: 36800, openingCash: 12000, cash: 38234.5 } },
    { account: "company", entries: [...buildCompanyDemoJournals(seedJournalEntries), ...demoReceiptJournals("company")], chart: chartOfAccounts, expected: { revenue: 33800, openingCash: 0, cash: 47882 } },
  ]) {
    for (const entry of entries) assert.equal(validateJournal(entry, chart), true, entry.reference);
    const trial = trialBalance(entries, chart);
    assert.ok(Math.abs(trial.reduce((sum, row) => sum + row.debit - row.credit, 0)) < 0.01, account);
    const pl = profitAndLoss(entries, chart);
    const position = balanceSheet(entries, chart);
    const flow = cashFlowStatement(entries, chart);
    assert.equal(pl.revenue, expected.revenue);
    assert.equal(position.currentYearEarnings, pl.netProfit);
    assert.equal(position.balanced, true);
    assert.equal(flow.reconciled, true);
    assert.equal(flow.openingCash, expected.openingCash);
    assert.equal(flow.endingCash, expected.cash);
  }
});

test("the receipt preview is a uniquely titled one-page demo PDF in each account", async () => {
  const examples = await Promise.all(demoAccountIds.map(async (id) => {
    const receipt = demoReceipts[id][0];
    return { id: receipt.id, pdf: await PDFDocument.load(await buildDemoReceiptPdf(receipt)) };
  }));
  for (const { id, pdf } of examples) {
    assert.equal(pdf.getPageCount(), 1);
    assert.equal(pdf.getTitle(), `AMS DEMO - ${id}`);
    assert.equal(pdf.getAuthor(), "AMS Malaysia Demo");
  }
});
