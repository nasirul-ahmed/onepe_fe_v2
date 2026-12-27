import { AxiosError, type AxiosResponse, type InternalAxiosRequestConfig } from "axios";
import httpClient from "@/lib/clients/httpClient";

export interface Reply {
  status?: number;
  body?: unknown;
}

/** Answers a request. Return "offline" for a request that never gets a response. */
type Handler = (body: unknown) => Reply | "offline" | Promise<Reply | "offline">;

/**
 * Replaces the network, and nothing above it. Keys look like "GET /wallet/balance". A request without a handler
 * gets a 404. Returns the requests made, so a test can count them.
 */
export function mockApi(handlers: Record<string, Handler>) {
  const requests: { key: string; body: unknown }[] = [];

  httpClient.defaults.adapter = async (config: InternalAxiosRequestConfig) => {
    const key = `${config.method?.toUpperCase()} ${config.url}`;
    const body = config.data ? JSON.parse(config.data) : undefined;
    requests.push({ key, body });

    const reply = await (handlers[key]?.(body) ?? { status: 404 });
    if (reply === "offline") throw new AxiosError("Network Error", AxiosError.ERR_NETWORK, config);

    const { status = 200, body: data = {} } = reply;
    const response: AxiosResponse = { data, status, statusText: "", headers: {}, config };
    if (status >= 400) throw new AxiosError(`Status ${status}`, undefined, config, undefined, response);
    return response;
  };

  return { count: (key: string) => requests.filter((request) => request.key === key).length, requests };
}
