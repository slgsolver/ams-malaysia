"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, BookOpen, Building2, Check } from "lucide-react";
import { companyBookGroups, COMPANY_BOOKS_KEY, validCompanyBookChecks, type CompanyBookDestination } from "../lib/company-books";
import { LHDN_SOURCES } from "../lib/lhdn-compliance";
import { EntryFeedback, EntryLegend } from "./entry-feedback";
import { manualConfirmation } from "../lib/entry-validation";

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
        <div className="hero-actions">
          <Link className="secondary" href={{ pathname: "/demo", query: { account: "company", lang: language } }} target="_blank" rel="noopener noreferrer"><BookOpen /> {c("View example books (new tab)", "查看示范账目（新标签页）")}</Link>
        </div>
      </div>
      <div className="ledger-balance-card"><Check /><span>{c("Checklist progress", "资料准备进度")}</span><strong>{checked.length} / {count}</strong><small>{c("Self-checked · saved on this browser", "自行确认 · 保存在此浏览器")}</small></div>
    </section>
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
  </div>;
}
