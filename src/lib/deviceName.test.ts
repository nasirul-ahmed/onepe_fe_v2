import { expect, it } from "vitest";
import { getDeviceName } from "./deviceName";

const CHROME = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
const ANDROID_APP =
  "Mozilla/5.0 (Linux; Android 14; SM-S911B; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/131.0.0.0 Mobile Safari/537.36";

it.each([
  ["web", CHROME, "Chrome on Windows"],
  ["web", null, "Web browser"],
  ["web", "curl/8", "Web browser"],
  ["android", ANDROID_APP, "Samsung SM-S911B"],
  ["android", null, "Android device"],
  ["ios", "Asha's iPhone", "Asha's iPhone"],
  ["ios", null, "iPhone or iPad"],
] as const)("names a %s device sent as %s", (platform, deviceName, name) =>
  expect(getDeviceName({ platform, deviceName })).toBe(name),
);
