import { z } from "zod";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function normalizeEmail(input: string): string {
  return input.trim().toLowerCase();
}

export function maskEmail(input: string): string {
  return input.trim();
}

export const emailSchema = z
  .string()
  .transform((v) => normalizeEmail(v))
  .refine((v) => EMAIL_RE.test(v), "errors.emailInvalid");

export type EmailValue = z.infer<typeof emailSchema>;
