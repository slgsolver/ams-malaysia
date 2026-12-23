import assert from "node:assert/strict";
import test from "node:test";
import { COMPANY_NAME_MAX_LENGTH, companyExportName, normalizeCompanyName } from "../app/lib/company-profile.ts";

test("company name keeps the exact registered spelling, case and punctuation", () => {
  assert.equal(normalizeCompanyName("  雪兰莪 Learning & Co. Sdn. Bhd.  "), "雪兰莪 Learning & Co. Sdn. Bhd.");
});

test("company name rejects empty, multiline or overlong input", () => {
  for (const invalid of [null, undefined, 123, "   ", "Name\nLtd", "Name\0Ltd", "A".repeat(COMPANY_NAME_MAX_LENGTH + 1)]) {
    assert.equal(normalizeCompanyName(invalid), null);
  }
  assert.equal(normalizeCompanyName("A".repeat(COMPANY_NAME_MAX_LENGTH))?.length, COMPANY_NAME_MAX_LENGTH);
});

test("export labels retain Unicode company names without path characters", () => {
  assert.equal(companyExportName("雪兰莪 / Learning & Co. Sdn. Bhd."), "雪兰莪-Learning-Co-Sdn-Bhd");
  assert.equal(companyExportName("..."), "Company");
  assert.equal(companyExportName("A".repeat(100)).length, 48);
  assert.equal(companyExportName("A".repeat(47) + "𠮷學習有限公司"), "A".repeat(47) + "𠮷");
});
