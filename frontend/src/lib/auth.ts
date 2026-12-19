import { apiFetch } from "./api";

export type User = {
  id: number;
  name: string;
  email: string;
  username?: string | null;
  phone?: string | null;
  role?: 'super_admin' | 'user' | string;
  created_at?: string;
};

type UserResponse = { user: User };
type MessageResponse = { message: string };

export async function getUser(): Promise<User | null> {
  try {
    const data = await apiFetch<UserResponse>("/api/user", { method: "GET", skipCsrf: true });
    return data.user;
  } catch (error) {
    if (error && typeof error === "object" && "status" in error && (error as { status?: number }).status === 401) {
      return null;
    }
    return null;
  }
}

export async function login(login: string, password: string): Promise<User> {
  const data = await apiFetch<UserResponse>("/api/login", {
    method: "POST",
    body: { login, password },
  });
  return data.user;
}

export async function logout(): Promise<void> {
  await apiFetch<void>("/api/logout", { method: "POST" });
}

export async function requestPasswordReset(email: string): Promise<string> {
  const data = await apiFetch<MessageResponse>("/api/forgot-password", {
    method: "POST",
    body: { email },
  });
  return data.message;
}

export async function resetPassword(payload: {
  token: string;
  email: string;
  password: string;
  password_confirmation: string;
}): Promise<string> {
  const data = await apiFetch<MessageResponse>("/api/reset-password", {
    method: "POST",
    body: payload,
  });
  return data.message;
}
