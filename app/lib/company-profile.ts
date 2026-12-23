export const DEFAULT_COMPANY_NAME = "Solver Academy Sdn. Bhd.";
export const COMPANY_NAME_STORAGE_KEY = "ams-company-name-v1";
export const COMPANY_NAME_MAX_LENGTH = 160;

export function normalizeCompanyName(value: unknown): string | null {
  if (typeof value !== "string" || /[\u0000-\u001f\u007f-\u009f\u2028\u2029]/u.test(value)) return null;
  const name = value.trim();
  return name && name.length <= COMPANY_NAME_MAX_LENGTH ? name : null;
}

export function companyExportName(name: string) {
  const slug = name.replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-+|-+$/g, "");
  return Array.from(slug).slice(0, 48).join("").replace(/-+$/, "") || "Company";
}
