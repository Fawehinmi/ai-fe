/**
 * Shared helpers for calling the app's own /api routes from the browser.
 * - Errors carry the server's own message, so error modals say what actually went wrong.
 * - A 401 means the session ended: the user goes to sign-in and comes back afterwards.
 */
export class ApiError extends Error {
  readonly status: number;
  readonly details?: unknown;

  constructor(message: string, status: number, details?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.details = details;
  }
}

const NETWORK_MESSAGE = "Couldn't reach the server. Check your connection and try again.";
const SESSION_MESSAGE = "Your session has ended. Sign in again.";
const SERVER_MESSAGE = "The server couldn't complete this. Try again in a minute.";
const GENERIC_MESSAGES = new Set(["Bad Request", "Unauthorized", "Forbidden", "Forbidden resource", "Not Found", "Internal Server Error"]);

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** Picks the most useful message from an error response. */
export function errorMessageFor(status: number, body: unknown, fallback: string): string {
  if (status >= 500 && status !== 503) return SERVER_MESSAGE;
  if (body && typeof body === "object") {
    const record = body as Record<string, unknown>;
    const message = record.message ?? record.error;
    if (Array.isArray(message)) {
      const parts = message.filter((part): part is string => typeof part === "string").map(capitalize);
      if (parts.length) return parts.join(". ");
    }
    if (typeof message === "string" && message.trim() && !GENERIC_MESSAGES.has(message)) {
      return capitalize(message);
    }
  }
  return fallback;
}

/** Sends the user to sign-in and brings them back to this page afterwards. */
export function redirectToSignIn(): void {
  if (typeof window === "undefined") return;
  if (window.location.pathname.startsWith("/signin")) return;
  const back = window.location.pathname + window.location.search;
  window.location.href = `/signin?expired=1&callbackUrl=${encodeURIComponent(back)}`;
}

/** fetch() for our API routes: parses JSON and throws ApiError with a readable message. */
export async function request<T>(url: string, init?: RequestInit, fallback = "That didn't work. Try again."): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, init);
  } catch {
    throw new ApiError(NETWORK_MESSAGE, 0);
  }

  if (res.status === 401) {
    redirectToSignIn();
    throw new ApiError(SESSION_MESSAGE, 401);
  }

  const text = await res.text();
  let body: unknown = null;
  if (text) {
    try {
      body = JSON.parse(text);
    } catch {
      body = text;
    }
  }

  if (!res.ok) {
    throw new ApiError(errorMessageFor(res.status, body, fallback), res.status, body);
  }
  return body as T;
}

/** Like request(), but returns null when the thing doesn't exist (404). */
export async function requestOrNull<T>(url: string, init?: RequestInit, fallback?: string): Promise<T | null> {
  try {
    return await request<T>(url, init, fallback);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}

/** Request options for sending JSON. */
export function jsonBody(body: unknown, method: "POST" | "PATCH" | "PUT" | "DELETE" = "POST"): RequestInit {
  return { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) };
}

/** File upload with progress, using the same error handling as request(). */
export function uploadWithProgress<T>(
  url: string,
  formData: FormData,
  onProgress?: (percent: number) => void,
  fallback = "The upload didn't finish."
): Promise<T> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", url);

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && onProgress) onProgress(Math.round((event.loaded / event.total) * 100));
    };

    xhr.onload = () => {
      let body: unknown = null;
      try {
        body = xhr.responseText ? JSON.parse(xhr.responseText) : null;
      } catch {
        body = null;
      }
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve(body as T);
        return;
      }
      if (xhr.status === 401) {
        redirectToSignIn();
        reject(new ApiError(SESSION_MESSAGE, 401));
        return;
      }
      if (xhr.status === 413) {
        reject(new ApiError("This file is too large to upload.", 413));
        return;
      }
      reject(new ApiError(errorMessageFor(xhr.status, body, fallback), xhr.status, body));
    };

    xhr.onerror = () => reject(new ApiError(NETWORK_MESSAGE, 0));
    xhr.send(formData);
  });
}
