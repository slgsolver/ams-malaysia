"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight, BookOpen, Building2, Check, ClipboardCheck } from "lucide-react";
import { accountByCode, balanceSheet, cashFlowStatement, profitAndLoss, seedJournalEntries, trialBalance } from "../lib/accounting";
import { buildCompanyDemoJournals, companyBookGroups, COMPANY_BOOKS_KEY, validCompanyBookChecks, type CompanyBookDestination } from "../lib/company-books";
import { LHDN_SOURCES } from "../lib/lhdn-compliance";
import { EntryFeedback, EntryLegend } from "./entry-feedback";
import { manualConfirmation } from "../lib/entry-validation";

const demo = buildCompanyDemoJournals(seedJournalEntries);
const format = (amount: number) => new Intl.NumberFormat("en-MY", { style: "currency", currency: "MYR" }).format(amount);
const accountingLinks: { to: CompanyBookDestination; text: [string, string] }[] = [
  { to: "ledger", text: ["General Ledger", "总账"] }, { to: "pl", text: ["Profit & Loss", "损益表"] },
  { to: "balance", text: ["Balance Sheet", "资产负债表"] }, { to: "cashflow", text: ["Cash Flow", "现金流量表"] },
  { to: "tax", text: ["Form C & Tax", "Form C 与公司税务"] }, { to: "audit", text: ["Audit Pack", "审计资料包"] },
];

export default function CompanyBooksWorkspace({ companyName, language, onNavigate }: {
  companyName: string;
  language: "en" | "zh";
  onNavigate: (destination: CompanyBookDestination) => void;
}) {
  const zh = language === "zh";
  const locale = zh ? 1 : 0;
  const c = (en: string, chinese: string) => zh ? chinese : en;
  const [checked, setChecked] = useState<string[]>([]);
  const [sample, setSample] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const count = companyBookGroups.reduce((sum, group) => sum + group.checks.length, 0);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(COMPANY_BOOKS_KEY);
      if (saved) {
        // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrate this browser's checklist
        setChecked(validCompanyBookChecks(JSON.parse(saved)));
      }
    } catch { /* Missing or unreadable checklist starts unchecked. */ }
  }, []);

  function toggle(id: string) {
    const next = checked.includes(id) ? checked.filter((item) => item !== id) : [...checked, id];
    try {
      window.localStorage.setItem(COMPANY_BOOKS_KEY, JSON.stringify(next));
      setChecked(next);
      setSaveError(false);
    } catch {
      setSaveError(true);
    }
  }

  return <div className="content company-books" translate="no">
    <section className="feature-hero company-books-hero">
      <div>
        <span className="pill"><Building2 /> Sdn. Bhd. · Form C</span>
        <h2>{c("Company books", "公司账目")}</h2>
        <p><strong className="company-name">{companyName}</strong> · {c("Organise documents, record transactions, and review the year-end accounts.", "从整理凭证、记账，到检查年结报表。")}</p>
        <div className="hero-actions" aria-label={c("Company books views", "公司账目视图")}>
          <button type="button" className={sample ? "secondary" : "dark-button"} aria-pressed={!sample} onClick={() => setSample(false)}><ClipboardCheck /> {c("My company checklist", "我的公司账目清单")}</button>
          <button type="button" className={sample ? "dark-button" : "secondary"} aria-pressed={sample} onClick={() => setSample(true)}><BookOpen /> {c("View example books", "查看示例账目")}</button>
        </div>
      </div>
      {!sample && <div className="ledger-balance-card"><Check /><span>{c("Checklist progress", "资料准备进度")}</span><strong>{checked.length} / {count}</strong><small>{c("Self-checked · saved on this browser", "自行确认 · 保存在此浏览器")}</small></div>}
    </section>
    {sample ? <CompanyBookExample zh={zh} /> : <>
      <EntryLegend />
      <section className="panel company-books-shortcuts" aria-label={c("Open company reports", "打开公司报表")}>
        {accountingLinks.map(({ to, text }) => <button key={to} type="button" className="secondary" onClick={() => onNavigate(to)}>{text[locale]} <ArrowUpRight /></button>)}
      </section>
      {saveError && <p role="alert" className="pdf-blocking-warning">{c("This browser could not save the checklist.", "此浏览器无法保存公司账目清单。")}</p>}
      <div className="company-books-groups">
        {companyBookGroups.map((group, groupIndex) => <details key={group.id} className="panel" open={groupIndex < 2 || undefined}>
          <summary><strong>{group.title[locale]}</strong><small>{group.checks.filter((item) => checked.includes(item.id)).length}/{group.checks.length}</small></summary>
          <div className="company-books-checks">
            {group.checks.map((check) => {
              const confirmed = checked.includes(check.id);
              return <label data-entry-state={confirmed ? "pass" : "review"} key={check.id}><input type="checkbox" checked={confirmed} onChange={() => toggle(check.id)} /><span>{check.text[locale]}{confirmed && <EntryFeedback check={manualConfirmation} />}</span></label>;
            })}
            <button type="button" className="text-button" onClick={() => onNavigate(group.to)}>{c("Open related workspace", "打开相关功能")} <ArrowUpRight /></button>
          </div>
        </details>)}
      </div>
      <section className="panel company-books-sources">
        <strong>{c("Official references", "官方参考")}</strong>
        <p>{c("This checklist is for preparation. Tick items only after checking your records and eligibility. It does not file returns or determine audit exemption.", "清单仅供准备资料。请核实实际账目与适用条件后再勾选；系统不会自动报税，也不会判定审计豁免。")}</p>
        <a href={LHDN_SOURCES.corporateTax.url} target="_blank" rel="noreferrer">HASiL · Form C / CP204</a>
        <a href={LHDN_SOURCES.mitrs2026.url} target="_blank" rel="noreferrer">HASiL · MITRS YA 2026</a>
        <a href="https://www.ssm.com.my/Pages/Legal_Framework/Document/PRACTICE-DIRECTIVE-10-2024.pdf" target="_blank" rel="noreferrer">SSM · PD 10/2024</a>
      </section>
    </>}
  </div>;
}

function CompanyBookExample({ zh }: { zh: boolean }) {
  const c = (en: string, chinese: string) => zh ? chinese : en;
  const income = profitAndLoss(demo);
  const position = balanceSheet(demo);
  const cash = cashFlowStatement(demo);
  const trial = trialBalance(demo);
  return <section className="company-books-example">
    <div className="legal-warning">
      <div><strong>{c("Example only · not your company records", "仅供演练 · 不是你的公司账目")}</strong><p>{c("Fictitious training company · 1 Jan–31 Dec 2026. Nothing here is posted, exported with your records, or included in Form C.", "虚构培训公司 · 2026 年 1 月 1 日至 12 月 31 日。示例不会过账、不会进入正式导出，也不会计算到 Form C。")}</p></div>
    </div>
    <div className="statement-kpis">
      <article><span>{c("Revenue", "收入")}</span><strong>{format(income.revenue)}</strong></article>
      <article><span>{c("Net profit", "净利")}</span><strong>{format(income.netProfit)}</strong></article>
      <article><span>{c("Closing cash", "期末现金")}</span><strong>{format(cash.endingCash)}</strong></article>
    </div>
    <div className="company-books-groups">
      <details className="panel" open><summary><strong>{c("Example journals", "示例分录")}</strong><small>{demo.length}</small></summary>
        <div className="table-wrap"><table><thead><tr><th>{c("Date and reference", "日期及编号")}</th><th>{c("Transaction", "交易事项")}</th><th>{c("Debit", "借方")}</th><th>{c("Credit", "贷方")}</th></tr></thead><tbody>{demo.map((entry) => <tr key={entry.id}>
          <td>{entry.date}<small className="table-subline">{entry.reference}</small></td><td>{entry.description}</td>
          <td>{entry.lines.filter((item) => item.debit).map((item) => <div key={item.accountCode}>{accountByCode[item.accountCode].name} · {format(item.debit)}</div>)}</td>
          <td>{entry.lines.filter((item) => item.credit).map((item) => <div key={item.accountCode}>{accountByCode[item.accountCode].name} · {format(item.credit)}</div>)}</td>
        </tr>)}</tbody></table></div>
      </details>
      <details className="panel"><summary><strong>{c("Example trial balance", "示例试算表")}</strong><small>{trial.length}</small></summary>
        <div className="table-wrap"><table><thead><tr><th>{c("Account", "科目")}</th><th>{c("Debit", "借方")}</th><th>{c("Credit", "贷方")}</th></tr></thead><tbody>{trial.map((row) => <tr key={row.account.code}><td>{row.account.code} · {row.account.name}</td><td>{format(row.debit)}</td><td>{format(row.credit)}</td></tr>)}</tbody></table></div>
      </details>
      <details className="panel"><summary><strong>{c("Example financial statements", "示例财务报表")}</strong></summary>
        <div className="company-books-checks">
          <p>{c("Profit & Loss", "损益表")}: {c("revenue", "收入")} {format(income.revenue)} · {c("expenses including example tax", "开销（含示例税费）")} {format(income.totalExpenses)} · {c("net profit", "净利")} {format(income.netProfit)}</p>
          <p>{c("Balance Sheet", "资产负债表")}: {c("assets", "资产")} {format(position.totalAssets)} · {c("liabilities", "负债")} {format(position.totalLiabilities)} · {c("equity", "权益")} {format(position.totalEquity)}</p>
          <p>{c("Cash Flow", "现金流量表")}: {c("operating", "经营")} {format(cash.operating)} · {c("investing", "投资")} {format(cash.investing)} · {c("financing", "融资")} {format(cash.financing)} · {c("closing cash", "期末现金")} {format(cash.endingCash)}</p>
        </div>
      </details>
      <details className="panel"><summary><strong>{c("Example Form C preparation", "示例 Form C 报税准备")}</strong></summary>
        <div className="company-books-checks"><p>{c("Start from accounting profit before tax", "从税前会计利润开始")} {format(income.profitBeforeTax)}. {c("Reconcile depreciation and restricted costs, then confirm the asset-by-asset Schedule 3 calculation. The example includes a fictitious accounting tax provision; it does not calculate a Form C tax rate, capital allowance or final tax payable.", "加回折旧及需调整的费用，再逐项核实 Schedule 3 资本津贴。例账含虚构的会计税费计提；不会计算 Form C 税率、资本津贴或最终应纳税额。")}</p></div>
      </details>
    </div>
  </section>;
}
