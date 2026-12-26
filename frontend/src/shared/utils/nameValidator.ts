import { z } from "zod";

const NAME_RE = /^[\p{L}\p{M}'’\- ]{2,80}$/u;

export function normalizeName(input: string): string {
  return input.replace(/\s+/g, " ").trim();
}

export function maskName(input: string): string {
  return input.replace(/[^\p{L}\p{M}'’\- ]/gu, "").slice(0, 80);
}

export const nameSchema = z
  .string()
  .transform((v) => normalizeName(maskName(v)))
  .refine((v) => NAME_RE.test(v), "errors.nameInvalid");

export type NameValue = z.infer<typeof nameSchema>;
