import axios from "axios";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { stored, methods, SecureStorage } = vi.hoisted(() => {
  const stored = new Map<string, string>();
  const methods: Record<string, (...args: string[]) => Promise<unknown>> = {
    setKeyPrefix: async () => undefined,
    setSynchronize: async () => undefined,
    setDefaultKeychainAccess: async () => undefined,
    getItem: async (key) => stored.get(key) ?? null,
    setItem: async (key, value) => void stored.set(key, value),
    removeItem: async (key) => void stored.delete(key),
  };
  // Like a real Capacitor plugin: every property is a method, and unknown ones reject when called, `then` included.
  const SecureStorage = new Proxy(
    {},
    {
      get: (_, name) => async (...args: string[]) => {
        const method = methods[String(name)];
        if (!method) throw new Error(`"SecureStorage.${String(name)}()" is not implemented on android`);
        return method(...args);
      },
    },
  );
  return { stored, methods, SecureStorage };
});

vi.mock("@capacitor/core", () => ({
  Capacitor: { isNativePlatform: () => true, getPlatform: () => "android" },
}));
vi.mock("@capacitor/app", () => ({ App: { getInfo: async () => ({ version: "1.0" }) } }));
vi.mock("@aparajita/capacitor-secure-storage", () => ({
  SecureStorage,
  KeychainAccess: { afterFirstUnlockThisDeviceOnly: 1 },
}));

describe("session on a phone", () => {
  let session: typeof import("./session");

  beforeEach(async () => {
    stored.clear();
    vi.resetModules(); // each test is a cold start
    session = await import("./session");
  });

  it("finishes a first launch signed out", async () => {
    await expect(session.restoreSession()).resolves.toBe(false);
  });

  it("restores a stored session and saves the rotated refresh token", async () => {
    stored.set("refreshToken", "old");
    const post = vi
      .spyOn(axios, "post")
      .mockResolvedValue({ data: { access_token: "access", refresh_token: "new" } });

    await expect(session.restoreSession()).resolves.toBe(true);

    expect(post.mock.calls[0][1]).toEqual({ refreshToken: "old" });
    expect(stored.get("refreshToken")).toBe("new");
    expect(session.getAccessToken()).toBe("access");
  });

  it("keeps the refresh token on login and forgets it on logout", async () => {
    await session.startSession("access", "refresh");
    expect(stored.get("refreshToken")).toBe("refresh");

    await session.clearSession();
    expect(stored.has("refreshToken")).toBe(false);
  });

  it("tries secure storage again after a failure", async () => {
    const setKeyPrefix = methods.setKeyPrefix;
    methods.setKeyPrefix = async () => {
      throw new Error("Keystore unavailable");
    };
    try {
      await expect(session.restoreSession()).rejects.toThrow("Keystore unavailable");
    } finally {
      methods.setKeyPrefix = setKeyPrefix;
    }
    await expect(session.restoreSession()).resolves.toBe(false);
  });
});
