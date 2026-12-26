import { z } from "zod";

const UZ_PHONE_DIGITS = /^\d{9}$/;

export function normalizeUzPhoneDigits(input: string): string {
  const digits = input.replace(/\D/g, "");
  if (digits.startsWith("998")) return digits.slice(3, 12);
  return digits.slice(0, 9);
}

export function formatUzPhone(digits: string): string {
  const d = normalizeUzPhoneDigits(digits);
  const parts = [
    d.slice(0, 2),
    d.slice(2, 5),
    d.slice(5, 7),
    d.slice(7, 9),
  ].filter(Boolean);
  return parts.join(" ");
}

export function toE164UzPhone(digits: string): string {
  return `+998${normalizeUzPhoneDigits(digits)}`;
}

export function maskUzPhone(input: string): string {
  const digits = normalizeUzPhoneDigits(input);
  const formatted = formatUzPhone(digits);
  return formatted ? `+998 ${formatted}` : "+998 ";
}

export const uzPhoneDigitsSchema = z
  .string()
  .regex(UZ_PHONE_DIGITS, "errors.phoneInvalid");

export const loginSchema = z.object({
  phone: uzPhoneDigitsSchema,
  password: z.string().min(8, "errors.passwordShort"),
});

export type LoginValues = z.infer<typeof loginSchema>;
