import APIError from "@/errors/APIError";
import delay from "@/utils/delay";

export default class HttpClient {
  constructor(baseUrl) {
    this.baseUrl = baseUrl;
  }

  async makeRequest(path, options) {
    // Atraso artificial herdado do Frontend original, para exibir os loaders.
    await delay(500);

    const headers = new Headers(options.headers);
    if (options.body) {
      headers.set("Content-Type", "application/json");
    }

    const response = await fetch(`${this.baseUrl}${path}`, {
      method: options.method,
      body: options.body ? JSON.stringify(options.body) : undefined,
      headers,
      signal: options.signal,
    });

    let responseBody = null;
    if (response.headers.get("Content-Type")?.includes("application/json")) {
      responseBody = await response.json();
    }

    if (response.ok) {
      return responseBody;
    }
    throw new APIError(response, responseBody);
  }

  get(path, options) {
    return this.makeRequest(path, { ...options, method: "GET" });
  }

  post(path, options) {
    return this.makeRequest(path, { ...options, method: "POST" });
  }

  put(path, options) {
    return this.makeRequest(path, { ...options, method: "PUT" });
  }

  delete(path, options) {
    return this.makeRequest(path, { ...options, method: "DELETE" });
  }
}
