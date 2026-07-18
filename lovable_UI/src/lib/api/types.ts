export type ApiSuccess<T> = {
  success: true;
  message: string;
  data: T;
};

export type ApiFailure = {
  success: false;
  message: string;
  errors?: Record<string, string[]>;
};

export type ApiEnvelope<T> = ApiSuccess<T> | ApiFailure;

export type AdminUser = {
  id: number | string;
  name: string;
  email: string;
  email_verified_at: string | null;
  created_at: string | null;
};

export type LoginPayload = {
  email: string;
  password: string;
  remember?: boolean;
  device_name?: string;
};

export type LoginData = {
  token: string;
  token_type: "Bearer";
  expires_at: string | null;
  user: AdminUser;
};

export class ApiError extends Error {
  readonly status: number;
  readonly errors?: Record<string, string[]>;

  constructor(message: string, status: number, errors?: Record<string, string[]>) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errors = errors;
  }
}
