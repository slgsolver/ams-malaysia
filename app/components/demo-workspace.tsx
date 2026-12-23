"use client";

import { ArrowLeft, ArrowUpRight, BarChart3, BookOpen, Building2, ClipboardCheck, FlaskConical, ReceiptText, UserRound, WalletCards } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState, type ReactNode } from "react";
import { balanceSheet, cashFlowStatement, chartOfAccounts, profitAndLoss, roundMoney, seedJournalEntries, soleProprietorChartOfAccounts, taxComputation, trialBalance, type Account } from "../lib/accounting";
import { buildCompanyDemoJournals } from "../lib/company-books";
import { demoAccountIds, demoAccounts, demoEmployment, demoEnterpriseJournals, demoReceipts, demoReceiptJournals, type DemoAccountId, type DemoCopy, type DemoReceipt } from "../lib/demo-data";
import { entryCheck, moneyEntryCheck } from "../lib/entry-validation";
import { translateToChinese } from "../i18n";
import { CheckedInput, EntryFeedback, EntryLanguage, EntryLegend } from "./entry-feedback";

const money = (value: number) => new Intl.NumberFormat("en-MY", { style: "currency", currency: "MYR" }).format(value);
const sum = (values: number[]) => roundMoney(values.reduce((total, value) => total + value, 0));
const accountIcons = { personal: UserRound, enterprise: WalletCards, company: Building2 };
const views = {
  receipts: [ReceiptText, "Receipts", "收据"],
  ledger: [BookOpen, "Journals & trial balance", "记账分录与试算表"],
  statements: [BarChart3, "Financial statements", "财务报表"],
  filing: [ClipboardCheck, "Tax checklist", "报税清单"],
} as const;
type View = keyof typeof views;
type T = (en: string, zh: string) => string;
type FinancialAccount = Exclude<DemoAccountId, "personal">;
type ValueRow = [label: string, amount: number | string];

const accountCharts = { enterprise: soleProprietorChartOfAccounts, company: chartOfAccounts };
const journals = {
  enterprise: [...demoEnterpriseJournals, ...demoReceiptJournals("enterprise")],
  company: [...buildCompanyDemoJournals(seedJournalEntries), ...demoReceiptJournals("company")],
};
for (const entries of Object.values(journals)) entries.sort((a, b) => a.date.localeCompare(b.date));
const files = {
  enterprise: { pl: profitAndLoss(journals.enterprise, accountCharts.enterprise), balance: balanceSheet(journals.enterprise, accountCharts.enterprise), cash: cashFlowStatement(journals.enterprise, accountCharts.enterprise), tax: taxComputation(journals.enterprise, accountCharts.enterprise, { illustrativeAllowance: false }) },
  company: { pl: profitAndLoss(journals.company, accountCharts.company), balance: balanceSheet(journals.company, accountCharts.company), cash: cashFlowStatement(journals.company, accountCharts.company), tax: taxComputation(journals.company, accountCharts.company, { illustrativeAllowance: false }) },
};

const categoryName = (category: string, t: T) => category === "Toll Fee" ? t("Toll & Parking", "过路费与停车费") : t(category, translateToChinese(category));
const accountName = (account: Account, t: T) => t(account.name, translateToChinese(account.name));

export default function DemoWorkspace() {
  const query = useSearchParams();
  const [selectedAccount, setSelectedAccount] = useState<DemoAccountId>();
  const [language, setLanguage] = useState<"en" | "zh">();
  const [view, setView] = useState<View>("receipts");
  const [category, setCategory] = useState<string | null>(null);
  const account = selectedAccount ?? demoAccountIds.find((id) => id === query.get("account")) ?? "personal";
  const currentLanguage = language ?? (query.get("lang") === "zh" ? "zh" : "en");
  const t: T = (en, zh) => currentLanguage === "zh" ? zh : en;
  const copy = (value: DemoCopy) => t(...value);
  const profile = demoAccounts[account];
  const receipts = demoReceipts[account];
  const totals = account === "personal" ? null : files[account];

  function changeAccount(next: DemoAccountId) {
    setSelectedAccount(next);
    setCategory(null);
    setView("receipts");
  }

  return <EntryLanguage.Provider value={currentLanguage}><main className="demo-shell" lang={currentLanguage === "zh" ? "zh-Hans" : "en"} translate="no">
    <div className="demo-topbar">
      <Link href="/" className="secondary"><ArrowLeft /> {t("Back to my accounts", "返回正式账本")}</Link>
      <div className="language-switch" role="group" aria-label={t("Language", "语言")}>
        <button type="button" className={currentLanguage === "zh" ? "active" : ""} aria-pressed={currentLanguage === "zh"} onClick={() => setLanguage("zh")}>中文</button>
        <button type="button" className={currentLanguage === "en" ? "active" : ""} aria-pressed={currentLanguage === "en"} onClick={() => setLanguage("en")}>EN</button>
      </div>
    </div>
    <section className="demo-hero">
      <span className="pill"><FlaskConical /> AMS Malaysia · YA 2026</span>
      <h1>{t("Explore demo accounts", "体验三套示范账本")}</h1>
      <p><strong>{t("Fictitious data · read-only", "虚构数据 · 只供演练")}</strong> — {t("Nothing here goes into your real accounts or tax exports.", "这里的资料不会进入正式账本、报表导出或报税。")}</p>
    </section>
    <div className="demo-accounts" role="group" aria-label={t("Demo account", "示范账户")}>
      {demoAccountIds.map((id) => {
        const item = demoAccounts[id];
        const Icon = accountIcons[id];
        return <button key={id} type="button" aria-pressed={account === id} onClick={() => changeAccount(id)}>
          <Icon aria-hidden /><span><strong>{copy(item.type)}</strong><small>Form {item.form}</small></span>
        </button>;
      })}
    </div>
    <section className="demo-profile" aria-labelledby="demo-account-title">
      <div><p className="eyebrow">DEMO · FORM {profile.form}</p><h2 id="demo-account-title">{profile.name}</h2><p>{copy(profile.intro)}</p></div>
    </section>
    <div className="demo-kpis">
      <article><span>{totals ? t("Ledger revenue", "总账收入") : t("Annual employment income", "全年受雇收入")}</span><strong>{money(totals?.pl.revenue ?? demoEmployment.grossSalary)}</strong></article>
      <article><span>{totals ? t("Receipt & invoice totals", "收据与发票金额") : t("Receipt spending", "收据消费总额")}</span><strong>{money(sum(receipts.map((receipt) => receipt.amount)))}</strong><small>{receipts.length} {t("demo receipts", "张示范收据")}</small></article>
      <article><span>{totals ? t("Closing cash", "期末现金") : t("PCB deducted", "已预扣 PCB")}</span><strong>{money(totals?.cash.endingCash ?? demoEmployment.pcb)}</strong></article>
    </div>
    <div className="demo-views" role="group" aria-label={t("Demo views", "示范功能")}>
      {(Object.keys(views) as View[]).filter((id) => account !== "personal" || id === "receipts" || id === "filing").map((id) => {
        const [Icon, en, zh] = views[id];
        return <button type="button" key={id} aria-pressed={view === id} onClick={() => setView(id)}><Icon aria-hidden /> {id === "filing" ? t(`Form ${profile.form} checklist`, `Form ${profile.form} 报税清单`) : t(en, zh)}</button>;
      })}
    </div>
    {view === "receipts" && <DemoReceiptList t={t} receipts={receipts} category={category} onCategory={setCategory} />}
    {view === "ledger" && account !== "personal" && <DemoLedger t={t} account={account} />}
    {view === "statements" && account !== "personal" && <DemoStatements t={t} account={account} />}
    {view === "filing" && <DemoFiling key={account} t={t} account={account} />}
  </main></EntryLanguage.Provider>;
}

function DemoCard({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  return <section className="panel demo-card"><h3>{title}</h3>{note && <p className="demo-note">{note}</p>}{children}</section>;
}

function DemoReceiptList({ t, receipts, category, onCategory }: { t: T; receipts: DemoReceipt[]; category: string | null; onCategory: (value: string | null) => void }) {
  const categories = [...new Set(receipts.map((receipt) => receipt.category))];
  const visible = category ? receipts.filter((receipt) => receipt.category === category) : receipts;
  const treatments = {
    relief: entryCheck("review", "Potential relief", "可能适用个人减免"),
    business: entryCheck("pass", "Recorded in demo accounts", "已计入示范账本"),
    personal: entryCheck("pass", "Not claimed for tax", "不列入扣税"),
    review: entryCheck("review", "Pending review", "待核实"),
  };
  return <DemoCard title={t("Sample receipts", "示范收据")} note={t("Choose a category, then click an amount to open its own clearly marked PDF.", "选择类别后，点击金额即可打开该张标有「示范」的 PDF。")}>
    <div className="demo-filters" role="group" aria-label={t("Receipt categories", "收据类别")}>
      <button type="button" aria-pressed={!category} onClick={() => onCategory(null)}>{t("All categories", "全部类别")}</button>
      {categories.map((item) => <button type="button" key={item} aria-pressed={category === item} onClick={() => onCategory(item)}>{categoryName(item, t)}</button>)}
    </div>
    <div className="demo-receipts">{visible.map((receipt) => <article key={receipt.id} className="demo-receipt">
      <div><span className="demo-cat">{categoryName(receipt.category, t)} · <time dateTime={receipt.date}>{receipt.date}</time></span><strong>{receipt.merchant}</strong><p>{t(...receipt.description)}</p><EntryFeedback check={treatments[receipt.treatment]} /></div>
      <a className="demo-amount" href={`/demo/receipts/${receipt.id}`} target="_blank" rel="noopener noreferrer" aria-label={t(`Open sample PDF: ${receipt.merchant}, ${money(receipt.amount)} (new tab)`, `打开示范 PDF：${receipt.merchant}，${money(receipt.amount)}（新标签页）`)}>{money(receipt.amount)} <ArrowUpRight aria-hidden /></a>
    </article>)}</div>
    <div className="demo-total"><strong>{t("Shown total", "当前类别合计")}</strong><strong>{money(sum(visible.map((receipt) => receipt.amount)))}</strong></div>
  </DemoCard>;
}

function DemoLedger({ t, account }: { t: T; account: FinancialAccount }) {
  const entries = journals[account];
  const trial = trialBalance(entries, accountCharts[account]);
  const accounts = new Map(accountCharts[account].map((item) => [item.code, item]));
  const label = (code: string) => { const item = accounts.get(code); return item ? accountName(item, t) : code; };
  const debitTotal = sum(trial.map((row) => row.debit));
  const creditTotal = sum(trial.map((row) => row.credit));
  return <div className="demo-panels">
    <DemoCard title={t("Trial balance", "试算平衡表")} note="31 Dec 2026 · MYR">
      <div className="table-wrap demo-table-scroll" tabIndex={0} role="region" aria-label={t("Scrollable trial balance", "可滚动的试算平衡表")}><table className="demo-table"><thead><tr><th scope="col">{t("Account", "科目")}</th><th scope="col">{t("Debit", "借方")}</th><th scope="col">{t("Credit", "贷方")}</th></tr></thead>
        <tbody>{trial.map(({ account, debit, credit }) => <tr key={account.code}><th scope="row">{account.code} · {accountName(account, t)}</th><td>{debit ? money(debit) : "—"}</td><td>{credit ? money(credit) : "—"}</td></tr>)}</tbody>
        <tfoot><tr><th scope="row">{t("Total", "合计")}</th><td>{money(debitTotal)}</td><td>{money(creditTotal)}</td></tr></tfoot></table></div>
      <EntryFeedback check={debitTotal === creditTotal ? entryCheck("pass", "Debits and credits balance", "借贷合计相等") : entryCheck("error", "Debits and credits differ", "借贷合计不相等")} />
    </DemoCard>
    <DemoCard title={t("Posted demo journals", "已过账的示范分录")} note={t("Open any entry to see its debit and credit lines. These are worked examples, not a preview of automatic posting.", "展开分录可查看借贷科目与金额。这里展示的是预设记账示例，不是系统自动过账的预览。")}>
      <div className="demo-journals">{entries.map((entry) => <details key={entry.id}>
        <summary><time dateTime={entry.date}>{entry.date}</time> · <strong>{entry.description}</strong></summary>
        <div className="demo-entry-details">{entry.lines.map((line, index) => <p key={index}>{label(line.accountCode)} <strong>{line.debit ? t("Dr", "借") : t("Cr", "贷")} {money(line.debit || line.credit)}</strong></p>)}</div>
      </details>)}</div>
    </DemoCard>
  </div>;
}

function Values({ rows }: { rows: ValueRow[] }) {
  return <dl className="demo-values">{rows.map(([label, amount]) => <div key={label}><dt>{label}</dt><dd>{typeof amount === "number" ? money(amount) : amount}</dd></div>)}</dl>;
}

function DemoStatements({ t, account }: { t: T; account: FinancialAccount }) {
  const { pl, balance, cash } = files[account];
  const labels = (rows: { account: Account; amount: number }[]): ValueRow[] => rows.map((row) => [accountName(row.account, t), row.amount]);
  return <div className="demo-panels">
    <DemoCard title={t("Profit & Loss", "损益表")} note={t("2026 full year · figures from posted demo journals", "2026 全年 · 来自示范已过账分录")}>
      <Values rows={[...labels(pl.income), [t("Total revenue", "总收入"), pl.revenue], ...labels(pl.expenses), [t("Total expenses", "总费用"), pl.totalExpenses], [t("Profit before tax", "税前利润"), pl.profitBeforeTax], [t("Net profit", "净利润"), pl.netProfit]]} />
    </DemoCard>
    <DemoCard title={t("Balance Sheet", "资产负债表")} note="31 Dec 2026 · MYR">
      <Values rows={[...labels(balance.assets), [t("Total assets", "总资产"), balance.totalAssets], ...labels(balance.liabilities), [t("Total liabilities", "总负债"), balance.totalLiabilities], ...labels(balance.equity), [t("Current year earnings", "本年利润"), balance.currentYearEarnings], [t("Total equity", "总权益"), balance.totalEquity]]} />
      <EntryFeedback check={balance.balanced ? entryCheck("pass", "Assets = liabilities + equity", "资产＝负债＋权益") : entryCheck("error", "Balance sheet does not balance", "资产负债表未平衡")} />
    </DemoCard>
    <DemoCard title={t("Cash Flow", "现金流量表")} note={t("2026 full year · includes opening and closing balances", "2026 全年 · 含期初与期末现金")}>
      <Values rows={[[t("Opening cash", "期初现金"), cash.openingCash], [t("Operating", "经营活动"), cash.operating], [t("Investing", "投资活动"), cash.investing], [t("Financing", "融资活动"), cash.financing], [t("Net cash movement", "现金净增减"), cash.netChange], [t("Closing cash", "期末现金"), cash.endingCash]]} />
      <EntryFeedback check={cash.reconciled ? entryCheck("pass", "Cash flow reconciles to closing cash", "现金流与期末现金核对一致") : entryCheck("error", "Cash flow does not reconcile", "现金流未核对一致")} />
    </DemoCard>
  </div>;
}

function DemoFiling({ t, account }: { t: T; account: DemoAccountId }) {
  const [practice, setPractice] = useState("100.00");
  const form = demoAccounts[account].form;
  const tax = account === "personal" ? null : files[account].tax;
  const meals = account === "enterprise" ? demoReceipts.enterprise.filter((receipt) => receipt.category === "Entertainment" && receipt.posting && receipt.taxShare !== undefined) : [];
  const bookedMeals = sum(meals.map((receipt) => receipt.amount));
  const sampleMealPortion = sum(meals.map((receipt) => roundMoney(receipt.amount * (receipt.taxShare ?? 0) / 100)));
  const mealAddback = roundMoney(bookedMeals - sampleMealPortion);
  const mealRows: ValueRow[] = bookedMeals && tax ? [
    [t("Existing-client meal · booked cost", "旧客户餐饮 · 账面费用"), bookedMeals],
    [t("Meal · illustrative deductible portion", "餐饮 · 示范可扣部分"), sampleMealPortion],
    [t("Meal · illustrative add-back", "餐饮 · 示范加回费用"), mealAddback],
    [t("Sample subtotal including meal add-back", "含餐饮加回的示范小计"), roundMoney(tax.adjustedIncome + mealAddback)],
  ] : [];
  const figures: ValueRow[] = tax ? [
    [t("Profit before tax", "税前会计利润"), tax.profitBeforeTax],
    [t("Known add-backs (e.g. depreciation)", "已示范加回项目（如折旧）"), tax.totalAddbacks],
    [t("Before further adjustments", "未作进一步税务调整"), tax.adjustedIncome],
    ...mealRows,
    [t("Other booked expenses flagged for review", "其他须核实的账面费用"), roundMoney(tax.totalReview - bookedMeals)],
    [t("Capital allowance / final tax", "资本津贴／最终税额"), t("Not calculated", "不计算")],
  ] : [
    [t("EA statement · employment income", "EA 表格 · 受雇收入"), demoEmployment.grossSalary],
    [t("PCB deducted", "已预扣 PCB"), demoEmployment.pcb],
    [t("Employee EPF contributions (gross)", "雇员 EPF 实缴额（未套用减免限额）"), demoEmployment.epf],
    [t("Possible relief evidence, before checks", "潜在减免凭证金额（未审核）"), sum(demoReceipts.personal.filter((receipt) => receipt.treatment === "relief").map((receipt) => receipt.amount))],
  ];
  return <div className="demo-panels">
    <DemoCard title={t(`Form ${form} sample checklist`, `Form ${form} 示范报税清单`)} note={t("Illustration only: not a tax return, final deduction, or official clearance.", "仅供演练：不是报税表、最终可扣金额或官方确认。")}>
      <Values rows={figures} />
      <EntryFeedback check={entryCheck("review", "Confirm eligibility and tax adjustments separately", "减免资格与税务调整须另外核实")} />
    </DemoCard>
    <DemoCard title={t("Try the red and turquoise checks", "试用红色与青色提示")} note={t("Try -25, then try 125.50. This practice amount is never saved or used in a report.", "试填 -25，再改成 125.50。练习金额不会保存，也不影响任何报表。")}>
      <EntryLegend />
      <label className="demo-practice"><span>{t("Practice amount (RM)", "练习金额（RM）")}</span><CheckedInput type="number" min="0" max="999999999.99" step="0.01" value={practice} onChange={(event) => setPractice(event.target.value)} check={moneyEntryCheck(practice)} /></label>
    </DemoCard>
  </div>;
}
