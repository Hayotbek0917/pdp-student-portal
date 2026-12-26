import { z } from "zod";

const TG_RE = /^[a-zA-Z][a-zA-Z0-9_]{4,31}$/;

export function normalizeTelegram(input: string): string {
  return input.trim().replace(/^@+/, "");
}

export function maskTelegram(input: string): string {
  return input
    .replace(/^@+/, "")
    .replace(/[^a-zA-Z0-9_]/g, "")
    .slice(0, 32);
}

export const telegramSchema = z
  .string()
  .transform((v) => normalizeTelegram(maskTelegram(v)))
  .refine((v) => v === "" || TG_RE.test(v), "errors.telegramInvalid");

export type TelegramValue = z.infer<typeof telegramSchema>;
