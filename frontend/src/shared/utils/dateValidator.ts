import { z } from "zod";

export function normalizeDateInput(input: string): string {
  return input.replace(/[^\d-]/g, "").slice(0, 10);
}

export function formatDateMask(input: string): string {
  const d = normalizeDateInput(input).replace(/-/g, "");
  const parts = [d.slice(0, 4), d.slice(4, 6), d.slice(6, 8)].filter(Boolean);
  return parts.join("-");
}

export function toISODate(input: string): string | null {
  const v = formatDateMask(input);
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v);
  if (!m) return null;
  const [, y, mo, da] = m;
  const year = Number(y);
  const month = Number(mo);
  const day = Number(da);
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  const dt = new Date(Date.UTC(year, month - 1, day));
  if (
    dt.getUTCFullYear() !== year ||
    dt.getUTCMonth() !== month - 1 ||
    dt.getUTCDate() !== day
  )
    return null;
  return v;
}

export const dateSchema = z
  .string()
  .transform((v) => formatDateMask(v))
  .refine((v) => toISODate(v) !== null, "errors.dateInvalid");

export type DateValue = z.infer<typeof dateSchema>;
