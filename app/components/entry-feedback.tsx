"use client";

import { AlertCircle, Check, Clock3 } from "lucide-react";
import { createContext, useContext, useId, useState, type ComponentPropsWithoutRef } from "react";
import { entryCheck, type EntryCheck } from "../lib/entry-validation";

export const EntryLanguage = createContext<"en" | "zh">("en");

export function EntryFeedback({ check, id }: { check: EntryCheck; id?: string }) {
  const language = useContext(EntryLanguage);
  const Icon = check.state === "pass" ? Check : check.state === "error" ? AlertCircle : Clock3;
  return <small id={id} className="entry-feedback" data-entry-state={check.state} translate="no"><Icon aria-hidden="true" />{check[language]}</small>;
}

export function EntryLegend() {
  const zh = useContext(EntryLanguage) === "zh";
  return <div className="entry-legend" translate="no">
    <EntryFeedback check={entryCheck("pass", "Checked", "检查通过")} />
    <EntryFeedback check={entryCheck("error", "Correct this", "需要更正")} />
    <EntryFeedback check={entryCheck("review", "Pending / unverified", "未填或待核实")} />
    <span>{zh ? "颜色只表示资料检查，不代表 HASiL 已确认。" : "Colours show checks, not HASiL approval."}</span>
  </div>;
}

type CheckedProps = { check: EntryCheck; hideNote?: boolean };

export function CheckedInput({ check, hideNote, onInput, ...props }: ComponentPropsWithoutRef<"input"> & CheckedProps) {
  const id = useId();
  const [badInput, setBadInput] = useState(false);
  const status = badInput ? entryCheck("error", "Check the input format", "请检查填写格式") : check;
  return <>
    <input {...props} data-entry-state={status.state} aria-invalid={status.state === "error" || undefined} aria-describedby={hideNote ? undefined : id}
      onInput={(event) => { setBadInput(event.currentTarget.validity.badInput); onInput?.(event); }} />
    {!hideNote && <EntryFeedback check={status} id={id} />}
  </>;
}

export function CheckedDateInput({ onValueChange, ...props }: Omit<ComponentPropsWithoutRef<"input">, "type" | "onInput" | "onChange"> & CheckedProps & { onValueChange: (value: string) => void }) {
  // Validate as the date changes as well as when a native date picker commits it.
  return <CheckedInput {...props} type="date" onInput={(event) => {
    if (!event.currentTarget.validity.badInput) onValueChange(event.currentTarget.value);
  }} onChange={(event) => {
    if (!event.currentTarget.validity.badInput) onValueChange(event.currentTarget.value);
  }} />;
}

export function CheckedSelect({ check, hideNote, ...props }: ComponentPropsWithoutRef<"select"> & CheckedProps) {
  const id = useId();
  return <>
    <select {...props} data-entry-state={check.state} aria-invalid={check.state === "error" || undefined} aria-describedby={hideNote ? undefined : id} />
    {!hideNote && <EntryFeedback check={check} id={id} />}
  </>;
}
