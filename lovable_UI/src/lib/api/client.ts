import { ApiError, type ApiEnvelope } from "@/lib/api/types";
import { authStorage } from "@/lib/api/authStorage";

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/$/, "")
  || "http://127.0.0.1:8000/api/v1";

type RequestOptions = Omit<RequestInit, "body"> & {
  body?: unknown;
  auth?: boolean;
};

async function parseEnvelope<T>(response: Response): Promise<ApiEnvelope<T>> {
  const contentType = response.headers.get("content-type") || "";
  if (!contentType.includes("application/json")) {
    throw new ApiError(
      response.ok ? "Unexpected server response." : `Request failed (${response.status}).`,
      response.status,
    );
  }

  return (await response.json()) as ApiEnvelope<T>;
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const headers = new Headers(options.headers || {});
  headers.set("Accept", "application/json");
  headers.set("Content-Type", "application/json");

  if (options.auth !== false) {
    const token = authStorage.getToken();
    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }
  }

  let response: Response;

  try {
    response = await fetch(`${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`, {
      ...options,
      headers,
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
    });
  } catch {
    throw new ApiError("Unable to reach the API server. Please try again.", 0);
  }

  const envelope = await parseEnvelope<T>(response);

  if (!response.ok || !envelope.success) {
    const failure = envelope as Extract<ApiEnvelope<T>, { success: false }>;
    if (response.status === 401) {
      authStorage.clear();
    }
    throw new ApiError(
      failure.message || `Request failed (${response.status}).`,
      response.status,
      failure.errors,
    );
  }

  return envelope.data;
}

/** Multipart upload — do not set Content-Type so the browser adds the boundary. */
export async function apiUpload<T>(path: string, formData: FormData): Promise<T> {
  const headers = new Headers();
  headers.set("Accept", "application/json");

  const token = authStorage.getToken();
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  let response: Response;

  try {
    response = await fetch(`${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`, {
      method: "POST",
      headers,
      body: formData,
    });
  } catch {
    throw new ApiError("Unable to reach the API server. Please try again.", 0);
  }

  const envelope = await parseEnvelope<T>(response);

  if (!response.ok || !envelope.success) {
    const failure = envelope as Extract<ApiEnvelope<T>, { success: false }>;
    if (response.status === 401) {
      authStorage.clear();
    }
    throw new ApiError(
      failure.message || `Request failed (${response.status}).`,
      response.status,
      failure.errors,
    );
  }

  return envelope.data;
}

export { API_BASE_URL };
