import type { JournalEntry, JournalLine } from "./accounting";
import type { ReceiptCategory } from "./pdf-receipts";

export type DemoAccountId = "personal" | "enterprise" | "company";
export type DemoCopy = readonly [english: string, chinese: string];
export type DemoReceipt = {
  id: string;
  date: string;
  merchant: string;
  category: ReceiptCategory;
  amount: number;
  description: DemoCopy;
  treatment: "relief" | "personal" | "business" | "review";
  /** Illustrative tax worksheet allocation, separate from the accounting entry. */
  taxShare?: number;
  /** Portion booked to an expense account; the balance is drawings or director current. */
  posting?: { expenseAccount: string; bookShare: number; paymentAccount: "1010" | "2000" | "2600" };
};
type ReceiptFixture = Omit<DemoReceipt, "id"> & { ref: string };

export const demoAccounts = {
  personal: { name: "Aina Contoh", type: ["Personal", "个人"], form: "BE", intro: ["An employee reviewing annual income and personal receipts.", "受薪人士：查看全年收入、日常开销及可能适用的个人减免。"] },
  enterprise: { name: "Jelutong Demo Enterprise", type: ["Enterprise", "独资生意（Enterprise）"], form: "B", intro: ["An insurance agent tracking commission, client meals and business travel.", "保险代理：记录佣金、客户招待、交通与日常业务开销。"] },
  company: { name: "Biru Demo Training Sdn. Bhd.", type: ["Sdn. Bhd.", "有限公司（Sdn. Bhd.）"], form: "C", intro: ["A training company tracking sales, payroll, receivables and payables.", "培训公司：记录课程收入、员工工资、应收应付及固定资产。"] },
} as const satisfies Record<DemoAccountId, { name: string; type: DemoCopy; form: string; intro: DemoCopy }>;

export const demoAccountIds: DemoAccountId[] = ["personal", "enterprise", "company"];
export const demoEmployment = { grossSalary: 86400, pcb: 3240, epf: 9504 };

const receiptGroup = (account: DemoAccountId, fixtures: ReceiptFixture[]) =>
  fixtures.map(({ ref, ...details }): DemoReceipt => ({ id: `demo-${account}-${ref}`, ...details }));
const paid = (expenseAccount: string, bookShare = 100): DemoReceipt["posting"] => ({ expenseAccount, bookShare, paymentAccount: "1010" });

export const demoReceipts: Record<DemoAccountId, DemoReceipt[]> = {
  personal: receiptGroup("personal", [
    { ref: "01", date: "2026-10-04", merchant: "Demo Klinik Harmoni", category: "Medical", amount: 150, description: ["Outpatient treatment; check whether it qualifies.", "门诊费用；是否符合减免须核实。"], treatment: "review" },
    { ref: "02", date: "2026-09-19", merchant: "Demo Kopitiam", category: "Food & Beverage", amount: 50, description: ["Family meal", "家庭用餐"], treatment: "personal" },
    { ref: "03", date: "2026-09-10", merchant: "Demo Bookshop", category: "Lifestyle", amount: 260, description: ["Personal books; potential relief evidence.", "个人书籍；可能可作生活方式减免凭证。"], treatment: "relief" },
    { ref: "04", date: "2026-08-02", merchant: "Demo Household Mart", category: "Others", amount: 128.70, description: ["Household groceries", "家庭杂货"], treatment: "personal" },
    { ref: "05", date: "2026-07-12", merchant: "Demo Learning Centre", category: "Education", amount: 480, description: ["Course fees; provider and course eligibility not verified.", "课程学费；尚未核实机构与课程资格。"], treatment: "review" },
    { ref: "06", date: "2026-06-30", merchant: "Demo Life Services", category: "Insurance", amount: 1200, description: ["Annual premium; check the insurer statement and relief category.", "年度保费；需核对保单年度结单与减免类别。"], treatment: "review" },
  ]),
  enterprise: receiptGroup("enterprise", [
    { ref: "01", date: "2026-10-16", merchant: "Demo Kopitiam", category: "Entertainment", amount: 95, description: ["Prospective-client meeting; purpose and treatment still under review.", "与潜在客户见面；用途及税务处理待核实，未过账。"], treatment: "review" },
    { ref: "02", date: "2026-10-01", merchant: "Demo Kopitiam", category: "Entertainment", amount: 180, description: ["Policy review with an existing demo client. The worked example books the full cost and shows the tax adjustment separately.", "与示范旧客户检视保单。记账示例按全额列账，再另外演示税务调整。"], treatment: "business", taxShare: 50, posting: paid("6090") },
    { ref: "03", date: "2026-09-19", merchant: "Demo Kopitiam", category: "Food & Beverage", amount: 50, description: ["Owner meal paid from the business account; recorded as drawings.", "业主私人用餐，用生意账户付款；记入业主提款，不列作费用。"], treatment: "personal", posting: paid("6090", 0) },
    { ref: "04", date: "2026-09-19", merchant: "Demo Fuel Station", category: "Petrol", amount: 80, description: ["Mixed-use trip; demo log allocates 75% to business.", "混合用途行程；示范里程记录按 75% 业务用途分摊。"], treatment: "business", taxShare: 75, posting: paid("6010", 75) },
    { ref: "05", date: "2026-09-19", merchant: "Demo Highway & Parking", category: "Toll Fee", amount: 20, description: ["Toll and parking for a client visit", "拜访客户的过路费和停车费"], treatment: "business", taxShare: 100, posting: paid("6020") },
    { ref: "06", date: "2026-09-08", merchant: "Demo Mobile", category: "Mobile", amount: 100, description: ["Shared phone plan; demo records 60% business use.", "共用手机配套；示范记录 60% 业务用途。"], treatment: "business", taxShare: 60, posting: paid("6030", 60) },
    { ref: "07", date: "2026-08-15", merchant: "Demo Stationery", category: "Stationery", amount: 145.50, description: ["Printing policy review packs", "打印保单检视资料"], treatment: "business", taxShare: 100, posting: paid("6040") },
    { ref: "08", date: "2026-07-07", merchant: "Demo Client Desk", category: "Software & Subscriptions", amount: 240, description: ["Client scheduling software", "客户预约软件"], treatment: "business", taxShare: 100, posting: paid("6050") },
  ]),
  company: receiptGroup("company", [
    { ref: "01", date: "2026-11-08", merchant: "Demo Training Kitchen", category: "Entertainment", amount: 360, description: ["Hospitality receipt; purpose and tax treatment not confirmed.", "招待费凭证；业务用途及税务处理尚未确认，未过账。"], treatment: "review" },
    { ref: "02", date: "2026-10-10", merchant: "Demo Printworks", category: "Stationery", amount: 320, description: ["Course workbooks; director paid and is owed reimbursement.", "课程讲义；董事代垫，记入应付董事款。"], treatment: "business", posting: { expenseAccount: "6040", bookShare: 100, paymentAccount: "2600" } },
    { ref: "03", date: "2026-10-06", merchant: "Demo Classroom Cloud", category: "Software & Subscriptions", amount: 590, description: ["Classroom software invoice, outstanding at year end.", "课堂软件发票，年结时未付款。"], treatment: "business", posting: { expenseAccount: "6050", bookShare: 100, paymentAccount: "2000" } },
    { ref: "04", date: "2026-09-19", merchant: "Demo Fuel Station", category: "Petrol", amount: 160, description: ["Fuel for rented equipment delivery; flag motor expenditure for review.", "运送租用设备的车油；车辆开支税务处理待核实。"], treatment: "business", posting: paid("6010") },
    { ref: "05", date: "2026-09-19", merchant: "Demo Highway & Parking", category: "Toll Fee", amount: 28, description: ["Training delivery journey", "前往培训场地的行程"], treatment: "business", posting: paid("6020") },
    { ref: "06", date: "2026-08-13", merchant: "Demo Promo Studio", category: "Advertising & Marketing", amount: 780, description: ["Training campaign artwork", "培训推广设计"], treatment: "business", posting: paid("6000") },
  ]),
};

export function findDemoReceipt(id: string): DemoReceipt | undefined {
  return demoAccountIds.flatMap((account) => demoReceipts[account]).find((receipt) => receipt.id === id);
}

const debit = (accountCode: string, amount: number): JournalLine => ({ accountCode, debit: amount, credit: 0 });
const credit = (accountCode: string, amount: number): JournalLine => ({ accountCode, debit: 0, credit: amount });
const money = (amount: number) => Math.round(amount * 100) / 100;
const entry = (reference: string, date: string, description: string, source: JournalEntry["source"], lines: JournalLine[]): JournalEntry =>
  ({ id: `demo-${reference}`, reference: `DEMO-${reference}`, description, date, source, status: "posted", lines, createdAt: `${date}T08:00:00.000Z` });

export const demoEnterpriseJournals = [
  entry("B-OPEN", "2025-12-31", "Opening business bank and owner capital", "opening", [debit("1010", 12000), credit("3000", 12000)]),
  entry("B-COMM", "2026-07-05", "Insurance commission received", "sales", [debit("1010", 32000), credit("4000", 32000)]),
  entry("B-ASSET", "2026-07-22", "Laptop for client work", "bank", [debit("1500", 3800), credit("1010", 3800)]),
  entry("B-MKT", "2026-08-12", "Business promotion services", "bank", [debit("6000", 1250), credit("1010", 1250)]),
  entry("B-AR", "2026-09-22", "Commission earned, pending settlement", "sales", [debit("1100", 4800), credit("4000", 4800)]),
  entry("B-BANK", "2026-10-12", "Partial settlement of commission", "bank", [debit("1010", 2300), credit("1100", 2300)]),
  entry("B-DRAW", "2026-11-10", "Owner withdrawal", "bank", [debit("3200", 2200), credit("1010", 2200)]),
  entry("B-DEP", "2026-12-31", "Accounting depreciation on laptop", "year-end", [debit("6200", 760), credit("1590", 760)]),
];

export function demoReceiptJournals(account: Exclude<DemoAccountId, "personal">): JournalEntry[] {
  return demoReceipts[account].flatMap(({ id, date, merchant, description, amount, posting }) => {
    if (!posting) return [];
    const expense = money(amount * posting.bookShare / 100);
    const privateAmount = money(amount - expense);
    const lines = [
      ...(expense ? [debit(posting.expenseAccount, expense)] : []),
      ...(privateAmount ? [debit(account === "enterprise" ? "3200" : "1350", privateAmount)] : []),
      credit(posting.paymentAccount, amount),
    ];
    return [{ ...entry(id.slice(5), date, `${merchant} - ${description[0].split(";")[0]}`, "receipt", lines), sourceReceiptId: id }];
  });
}
