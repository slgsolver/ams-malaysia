import type { JournalEntry, JournalLine } from "./accounting";

type Copy = readonly [en: string, zh: string];
export type CompanyBookDestination = "receipts" | "bank" | "ledger" | "pl" | "balance" | "cashflow" | "myinvois" | "filing" | "tax" | "compliance" | "audit";
type BookGroup = { id: string; title: Copy; to: CompanyBookDestination; checks: { id: string; text: Copy }[] };

export const companyBookGroups: BookGroup[] = [
  { id: "opening", title: ["Company profile and opening balances", "公司资料与期初余额"], to: "ledger", checks: [
    { id: "registration", text: ["SSM company name and registration number, TIN, and financial year-end confirmed.", "核对 SSM 注册名称与号码、税号 TIN 和财务年结日。"] },
    { id: "opening-balances", text: ["Bring forward the approved trial balance, bank balances, debtors, creditors and retained earnings.", "根据上期确认的试算表结转银行、应收、应付及留存收益等期初余额。"] },
    { id: "equity", text: ["Verify share capital, director balances, loans and their supporting records.", "核对股本、董事往来、贷款及相关证明。"] },
  ] },
  { id: "sales", title: ["Sales and customer balances", "销售收入与应收账款"], to: "ledger", checks: [
    { id: "sales-register", text: ["Keep sales invoices, credit notes and proof of collection.", "保留销售发票、贷项通知单和收款凭证。"] },
    { id: "receivables", text: ["Match collections to invoices; review unpaid balances and customer deposits.", "将收款配对至发票，检查未收款余额和客户预收款。"] },
  ] },
  { id: "spending", title: ["Purchases, expenses and suppliers", "采购、开销与应付账款"], to: "receipts", checks: [
    { id: "purchase-evidence", text: ["Attach supplier invoices or receipts; confirm business purpose and how each was paid.", "附上供应商发票或收据，核对业务用途及付款来源。"] },
    { id: "supplier-balances", text: ["Reconcile outstanding supplier bills, director reimbursements, accruals and prepayments.", "核对应付未付款、董事代垫、应计费用和预付款。"] },
  ] },
  { id: "cash", title: ["Bank, cash and e-wallets", "银行、现金和电子钱包"], to: "bank", checks: [
    { id: "statements", text: ["Collect statements for each account and separate money in from money out.", "整理各账户的对账单，区分收款与付款。"] },
    { id: "reconciliation", text: ["Manually verify suggested matches and reconcile ledger closing balances.", "人工核实系统配对建议，并核对总账期末余额。"] },
  ] },
  { id: "staff", title: ["Payroll and employer records (if applicable)", "薪资与雇主记录（如适用）"], to: "ledger", checks: [
    { id: "payroll", text: ["Reconcile gross pay, net pay and statutory liabilities to the payroll register and payment evidence.", "核对工资总额、净工资和法定应付款，并保留工资表及付款证明。"] },
    { id: "employer", text: ["Check applicable EPF, SOCSO, EIS, PCB and employer EA, Form E and CP8D records.", "核对适用的 EPF、SOCSO、EIS、PCB、EA、Form E 和 CP8D 资料。"] },
  ] },
  { id: "assets", title: ["Fixed assets, stock and financing", "固定资产、存货与融资"], to: "ledger", checks: [
    { id: "asset-register", text: ["Maintain an asset register with purchase evidence, asset cost, depreciation and disposals.", "建立固定资产表，记录购买凭证、成本、折旧及出售或报废。"] },
    { id: "stock", text: ["Record year-end quantity, valuation and adjustments if the company holds inventory.", "如有存货，记录年末数量、估值及调整。"] },
    { id: "finance", text: ["Reconcile bank loans and director balances; separate principal from interest.", "核对银行贷款和董事往来，区分本金与利息。"] },
  ] },
  { id: "closing", title: ["Year-end accounts and financial statements", "年结账目与财务报表"], to: "pl", checks: [
    { id: "closing-adjustments", text: ["Check cut-off, accruals, prepayments, depreciation and other year-end adjustments.", "检查入账截止日、应计、预付、折旧及其他年结调整。"] },
    { id: "financial-statements", text: ["Review the trial balance, Profit & Loss, Balance Sheet, Cash Flow, comparatives and statement disclosures.", "复核试算表、损益表、资产负债表、现金流量表、比较数字及报表附注。"] },
    { id: "approval", text: ["Confirm the reporting framework, audit requirement or exemption, approval and SSM lodgement with the company secretary.", "跟公司秘书核实适用会计准则、审计要求或豁免、批准及 SSM 呈交。"] },
  ] },
  { id: "tax", title: ["Company tax and statutory documents", "公司税务与申报文件"], to: "filing", checks: [
    { id: "tax-adjustments", text: ["Reconcile accounting profit to taxable income. Document non-deductible items, Schedule 3 claims and applicable incentives separately.", "从会计利润调整至应税收入，分别整理不可扣项目、Schedule 3 资本津贴和适用优惠。"] },
    { id: "returns", text: ["Prepare Form C, applicable CP204/CP204A estimates and instalments, and MITRS supporting PDFs.", "整理 Form C、适用的 CP204／CP204A 预估及分期记录，以及 MITRS 所需 PDF。"] },
    { id: "conditional", text: ["Check e-Invoice, SST and withholding tax applicability; confirm required records before filing.", "核实电子发票、SST 和预扣税是否适用，再整理申报凭证。"] },
    { id: "archive", text: ["Keep signed statements, tax working papers, submission acknowledgements and supporting evidence together.", "归档已签署财务报表、税务底稿、提交回执和证明文件。"] },
  ] },
];

export const COMPANY_BOOKS_KEY = "ams-company-books-checklist-v1";
const checkIds = new Set(companyBookGroups.flatMap((group) => group.checks.map((item) => item.id)));

export function validCompanyBookChecks(value: unknown): string[] {
  return Array.isArray(value) ? [...new Set(value.filter((id): id is string => typeof id === "string" && checkIds.has(id)))] : [];
}

const line = (accountCode: string, debit: number, credit = 0): JournalLine => ({ accountCode, debit, credit });
const example = (date: string, code: string, description: string, lines: JournalLine[]): JournalEntry =>
  ({ id: `demo-${code}`, date, reference: `DEMO-${code}`, description, lines, source: "manual", status: "posted", createdAt: "2026-12-31T08:00:00.000Z" });

/** Read-only examples. These are never inserted into a company ledger. */
export const buildCompanyDemoJournals = (historicalExamples: readonly JournalEntry[]) => [
  ...historicalExamples.map((entry) => ({ ...entry, id: `demo-${entry.id}`, reference: `DEMO-${entry.reference}` })),
  example("2026-08-07", "CUST-PREPAY", "Customer advance received for a future course", [line("1010", 1800), line("2300", 0, 1800)]),
  example("2026-08-10", "DIRECTOR", "Office supplies paid by director", [line("6040", 240), line("2600", 0, 240)]),
  example("2026-08-19", "CUST-RECEIPT", "Final collection from training customer", [line("1010", 3000), line("1100", 0, 3000)]),
  example("2026-08-25", "PAY-ACCRUAL", "Example payroll and employer contributions accrued", [line("6100", 5500), line("6110", 750), line("2110", 0, 4600), line("2120", 0, 1100), line("2130", 0, 350), line("2140", 0, 200)]),
  example("2026-08-26", "PAY-NET", "Net salaries paid", [line("2110", 4600), line("1010", 0, 4600)]),
  example("2026-09-10", "PAY-REMIT", "Example statutory payroll remittance", [line("2120", 1100), line("2130", 350), line("2140", 200), line("1010", 0, 1650)]),
  example("2026-09-15", "ACC-OTHER", "Course delivered against customer advance", [line("2300", 1800), line("4000", 0, 1800)]),
  example("2026-12-28", "UTIL-ACCRUAL", "December utilities accrued", [line("6080", 330), line("2100", 0, 330)]),
].sort((a, b) => a.date.localeCompare(b.date));
