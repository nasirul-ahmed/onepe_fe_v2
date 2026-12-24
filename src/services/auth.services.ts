import httpClient from "@/lib/clients/httpClient";
import { User } from "@/types/user";

export const requestOtp = (phone: string) =>
  httpClient.post("/auth/request-otp", {
    phone: `+91${phone}`,
    type: "phone_verification",
  });

export const verifyOtp = (phone: string, otp: string) =>
  httpClient.post("/auth/verify-mobile-otp", { phone: `+91${phone}`, otp });

export const getProfile = async (): Promise<User> => {
  const { data } = await httpClient.get("/user/profile");
  return data.user;
};

export const logoutApi = () => httpClient.post("/auth/logout");

/** One signed-in device (GET /auth/sessions). */
export interface DeviceSession {
  id: string;
  platform: "web" | "android" | "ios";
  /** What the device sent about itself. Browsers send their raw User-Agent. */
  deviceName: string | null;
  appVersion: string | null;
  createdAt: string;
  lastUsedAt: string;
  current: boolean;
}

export const getDeviceSessions = async (): Promise<DeviceSession[]> => {
  const { data } = await httpClient.get<DeviceSession[]>("/auth/sessions");
  return data;
};

/** The confirm dialog can't be closed while it waits for these. */
const SIGN_OUT_TIMEOUT_MS = 15_000;

export const signOutDevice = (sessionId: string) =>
  httpClient.delete(`/auth/sessions/${encodeURIComponent(sessionId)}`, { timeout: SIGN_OUT_TIMEOUT_MS });

export const signOutAllDevices = () =>
  httpClient.post("/auth/logout-all", undefined, { timeout: SIGN_OUT_TIMEOUT_MS });
