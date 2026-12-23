export type EntryState = "pass" | "error" | "review" | "idle";

export type EntryCheck = { state: EntryState; en: string; zh: string };

export function entryCheck(state: EntryState, en: string, zh: string): EntryCheck {
  return { state, en, zh };
}

export const notEntered = entryCheck("idle", "Not entered", "尚未填写");
export const formatPassed = entryCheck("pass", "Format checked", "格式正确");
export const verifyOriginal = entryCheck("review", "Check against the original", "请核对原件");
export const manualReview = entryCheck("review", "Needs manual review", "待人工核实");
export const manualConfirmation = entryCheck("pass", "Confirmed by you", "已由你确认");
export const notVerifiedByHasIl = entryCheck("review", "Not verified with HASiL", "尚未向 HASiL 核实");
export const checkBeforePosting = entryCheck("review", "Required before posting", "过账前需要填写");
export const invalidDate = entryCheck("error", "Enter a valid calendar date", "请输入有效的日期");
export const earlierThanSigning = entryCheck("error", "Cannot be before signing", "不能早于签署日期");
export const invalidNumber = entryCheck("error", "Check the amount and decimal places", "请核对金额及小数位");

export function isCalendarDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith("0000")) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function moneyEntryCheck(value: unknown, { min = 0, max = 999_999_999.99, decimals = 2, required = false }: {
  min?: number; max?: number; decimals?: number; required?: boolean;
} = {}): EntryCheck {
  if (value === null || value === undefined || (typeof value === "string" && !value.trim())) {
    return required ? entryCheck("error", "Enter an amount", "请填写金额") : notEntered;
  }
  if (typeof value !== "number" && typeof value !== "string") return invalidNumber;
  const amount = Number(value);
  const scaled = amount * 10 ** decimals;
  const tolerance = Number.EPSILON * Math.abs(scaled) * 2;
  return Number.isFinite(amount) && amount >= min && amount <= max && Math.abs(scaled - Math.round(scaled)) <= tolerance ? formatPassed : invalidNumber;
}

export function textEntryCheck(value: string, { max = 160, required = false, review = false }: {
  max?: number; required?: boolean; review?: boolean;
} = {}): EntryCheck {
  if (!value.trim()) return required ? entryCheck("error", "This field is required", "此栏不能留空") : notEntered;
  if (value.trim().length > max || /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/u.test(value)) {
    return entryCheck("error", "Check the text and length", "请核对文字及长度");
  }
  return review ? verifyOriginal : formatPassed;
}

export function dateEntryCheck(value: string | undefined, valid: boolean, { after, required = false }: { after?: string; required?: boolean } = {}): EntryCheck {
  if (!value) return required ? invalidDate : notEntered;
  if (!valid) return invalidDate;
  if (after && value < after) return earlierThanSigning;
  return formatPassed;
}
