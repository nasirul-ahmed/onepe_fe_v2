import UAParser from "ua-parser-js";
import type { DeviceSession } from "@/services/auth.services";

const FALLBACK_NAMES = { web: "Web browser", android: "Android device", ios: "iPhone or iPad" } as const;

/** "Chrome on Windows", "Samsung SM-S911B" or a general name. The server holds only the raw User-Agent. */
export function getDeviceName({ platform, deviceName }: Pick<DeviceSession, "platform" | "deviceName">): string {
  if (!deviceName) return FALLBACK_NAMES[platform];

  const { browser, os, device } = new UAParser(deviceName).getResult();
  if (platform === "web") {
    if (browser.name && os.name) return `${browser.name} on ${os.name}`;
    return browser.name ?? FALLBACK_NAMES.web;
  }

  if (device.model) return [device.vendor, device.model].filter(Boolean).join(" ");
  const isUserAgent = deviceName.startsWith("Mozilla/");
  return isUserAgent ? FALLBACK_NAMES[platform] : deviceName;
}
