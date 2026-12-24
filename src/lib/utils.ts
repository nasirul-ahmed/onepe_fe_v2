import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function cleanPhoneNumber(phone: string): string {
  // keep only digits
  const digits = phone.replace(/\D/g, "");

  if (digits.length === 10) {
    return digits;
  }

  if (digits.length === 12 && digits.startsWith("91")) {
    return digits.slice(2);
  }

  if (digits.length === 11 && digits.startsWith("0")) {
    return digits.slice(1);
  }

  return digits.slice(-10);
}

/** Indian mobile numbers have 10 digits and start with 6-9. */
export const isMobileNumber = (phone: string) => /^[6-9]\d{9}$/.test(phone);

/** What a mobile number field should hold after typing or pasting: "+91 98765 43211" → "9876543211". */
export function toMobileDigits(text: string): string {
  const digits = text.replace(/\D/g, "");
  const hasPrefix = /^(91\d{10}|0\d{10})$/.test(digits);
  return hasPrefix ? digits.slice(-10) : digits.slice(0, 10);
}

/** "9876543211" → "+91 98765 43211" */
export const formatMobile = (phone: string) => `+91 ${phone.slice(0, 5)} ${phone.slice(5)}`;

/** "TATA_DOCOMO" → "TATA DOCOMO". For display only: the API needs the original id. */
export const formatOperator = (operatorId: string) => operatorId.replaceAll("_", " ");

/** "MADHYA_PRADESH" → "Madhya Pradesh" */
export function formatCircle(circle: string): string {
  return circle
    .toLowerCase()
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}
