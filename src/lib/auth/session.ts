import axios, { AxiosError } from "axios";
import { Capacitor } from "@capacitor/core";

/**
 * The one place that knows where auth credentials live (Phase A, docs/design-rethink-sessions-cms-config.md).
 *
 * - Access token: in memory only, never localStorage. Lost on reload, then restored by a refresh.
 * - Refresh token, web: an httpOnly cookie set by the API. JavaScript never sees it.
 * - Refresh token, native (Capacitor): iOS Keychain / Android Keystore, sent in the request body, because WebViews
 *   don't send the API's cookie. The server rotates it on every refresh, so the new one must be saved every time.
 *
 * The server is the authority: a refresh answered 401 means the session is over. Network errors and 5xx are not.
 */

const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

/** Web only: "a session cookie probably exists", so a reload knows to try a refresh. Not a credential. */
const WEB_SESSION_HINT = "onepe.hasSession";
const SECURE_PREFIX = "onepe_";
const REFRESH_KEY = "refreshToken";
const DEVICE_KEY = "deviceId";
/** Refresh this long before the access token expires, so requests rarely meet a 401 at all. */
const EARLY_REFRESH_MS = 60_000;

const isNative = () => Capacitor.isNativePlatform();

let accessToken: string | null = null;
let refreshTimer: ReturnType<typeof setTimeout> | null = null;
let inFlight: Promise<string> | null = null;
let headersCache: Record<string, string> | null = null;

/** Thrown when the server rejected the session (401): the caller must log the user out. */
export class SessionEndedError extends Error {
  constructor() {
    super("Session ended");
  }
}

// ---- native secure storage (loaded only on native, so the web bundle doesn't carry it) ----

type SecureStoragePlugin = typeof import("@aparajita/capacitor-secure-storage").SecureStorage;

let storageReady: Promise<{ storage: SecureStoragePlugin }> | null = null;

/**
 * Resolves to `{ storage }`, never to the plugin itself. A Capacitor plugin answers to every property name, `then`
 * included, so a promise resolved with one takes it for another promise and waits on it forever.
 */
function secureStorage() {
  storageReady ??= (async () => {
    const { SecureStorage, KeychainAccess } = await import("@aparajita/capacitor-secure-storage");
    await SecureStorage.setKeyPrefix(SECURE_PREFIX);
    // Never synced to iCloud or restored onto another phone: a copied refresh token is a copied session.
    await SecureStorage.setSynchronize(false);
    await SecureStorage.setDefaultKeychainAccess(KeychainAccess.afterFirstUnlockThisDeviceOnly);
    return { storage: SecureStorage };
  })().catch((error) => {
    storageReady = null; // let the next call, such as a login, try again
    throw error;
  });
  return storageReady;
}

/** Native request headers: they tell the API to deliver the refresh token in the body, and name the device. */
async function nativeHeaders(): Promise<Record<string, string>> {
  if (headersCache) return headersCache;
  const { storage } = await secureStorage();
  let deviceId = await storage.getItem(DEVICE_KEY);
  if (!deviceId) {
    deviceId = crypto.randomUUID(); // first launch; kept until the app is uninstalled
    await storage.setItem(DEVICE_KEY, deviceId);
  }
  const { App } = await import("@capacitor/app");
  const info = await App.getInfo().catch(() => null);
  headersCache = {
    "X-Client-Platform": Capacitor.getPlatform(), // android | ios
    "X-Device-Id": deviceId,
    ...(info?.version ? { "X-App-Version": info.version } : {}),
  };
  return headersCache;
}

/** Headers every auth request must carry (none on web). */
export async function clientHeaders(): Promise<Record<string, string>> {
  return isNative() ? nativeHeaders() : {};
}

// ---- access token ----

export function getAccessToken(): string | null {
  return accessToken;
}

function setAccessToken(token: string) {
  accessToken = token;
  scheduleEarlyRefresh(token);
}

function expiryOf(token: string): number | null {
  try {
    const { exp } = JSON.parse(atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
    return typeof exp === "number" ? exp * 1000 : null;
  } catch {
    return null;
  }
}

/** True when there is no access token or it expires within the early-refresh margin. */
export function accessTokenExpiringSoon(): boolean {
  const exp = accessToken ? expiryOf(accessToken) : null;
  return !exp || exp - Date.now() < EARLY_REFRESH_MS;
}

function scheduleEarlyRefresh(token: string) {
  if (refreshTimer) clearTimeout(refreshTimer);
  const exp = expiryOf(token);
  if (!exp) return;
  const delay = Math.max(exp - Date.now() - EARLY_REFRESH_MS, 0);
  // A timer that fires while the app is suspended runs late; the resume handler covers that case.
  refreshTimer = setTimeout(() => {
    refreshSession().catch(() => undefined); // a failure here is handled by the next request's 401 path
  }, delay);
}

// ---- session lifecycle ----

/** After an OTP login. `refreshToken` is present only for native clients. */
export async function startSession(newAccessToken: string, refreshToken?: string) {
  if (isNative() && refreshToken) {
    const { storage } = await secureStorage();
    await storage.setItem(REFRESH_KEY, refreshToken);
  } else if (!isNative()) {
    localStorage.setItem(WEB_SESSION_HINT, "1");
  }
  setAccessToken(newAccessToken);
}

/** Forgets everything locally. Server-side logout is the caller's job (it needs the access token, so call it first). */
export async function clearSession() {
  accessToken = null;
  if (refreshTimer) clearTimeout(refreshTimer);
  refreshTimer = null;
  if (isNative()) {
    const { storage } = await secureStorage();
    await storage.removeItem(REFRESH_KEY).catch(() => undefined);
  } else {
    localStorage.removeItem(WEB_SESSION_HINT);
    localStorage.removeItem("accessToken"); // left behind by builds before Phase A
  }
}

/** Is there anything to restore a session from? Native: a stored refresh token. Web: the hint. */
export async function hasStoredSession(): Promise<boolean> {
  if (isNative()) {
    const { storage } = await secureStorage();
    return !!(await storage.getItem(REFRESH_KEY));
  }
  // Builds before Phase A kept the access token in localStorage; their refresh cookie can still be upgraded.
  return !!localStorage.getItem(WEB_SESSION_HINT) || !!localStorage.getItem("accessToken");
}

/**
 * Gets a new access token. Concurrent callers share one request: the refresh token rotates, so two parallel refreshes
 * would race each other (the server's grace window tolerates it, but there's no reason to rely on that).
 */
export function refreshSession(): Promise<string> {
  inFlight ??= doRefresh().finally(() => {
    inFlight = null;
  });
  return inFlight;
}

async function doRefresh(): Promise<string> {
  const headers = await clientHeaders();
  const storage = isNative() ? (await secureStorage()).storage : null;
  const stored = storage ? await storage.getItem(REFRESH_KEY) : null;
  if (storage && !stored) throw new SessionEndedError();

  try {
    const { data } = await axios.post(
      `${BASE_URL}/auth/refresh`,
      storage ? { refreshToken: stored } : {},
      { headers, withCredentials: !storage },
    );
    if (storage && data.refresh_token) await storage.setItem(REFRESH_KEY, data.refresh_token);
    setAccessToken(data.access_token);
    return data.access_token as string;
  } catch (error) {
    if ((error as AxiosError)?.response?.status === 401) {
      await clearSession();
      throw new SessionEndedError();
    }
    throw error; // offline or server trouble: keep the session, try again later
  }
}

/**
 * Cold start: restore the session before the app renders. Resolves true when signed in. Offline with a stored
 * session also resolves true: the user stays in, and requests refresh once the network is back.
 */
export async function restoreSession(): Promise<boolean> {
  if (!(await hasStoredSession())) return false;
  try {
    await refreshSession();
    return true;
  } catch (error) {
    return !(error instanceof SessionEndedError);
  }
}
