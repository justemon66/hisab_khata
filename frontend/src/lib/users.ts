import { apiFetch } from "./api";
import type { User } from "./auth";

export type UserPayload = {
  name: string;
  username?: string;
  phone?: string;
  email: string;
  role: "super_admin" | "user";
  password?: string;
};

type UsersResponse = { users: User[] };
type UserResponse = { user: User };

export async function listUsers(): Promise<User[]> {
  const data = await apiFetch<UsersResponse>("/api/users", { method: "GET", skipCsrf: true });
  return data.users;
}

export async function createUser(payload: UserPayload): Promise<User> {
  const data = await apiFetch<UserResponse>("/api/users", { method: "POST", body: payload });
  return data.user;
}

export async function updateUser(id: number, payload: UserPayload): Promise<User> {
  const data = await apiFetch<UserResponse>(`/api/users/${id}`, { method: "PUT", body: payload });
  return data.user;
}

export async function deleteUser(id: number): Promise<void> {
  await apiFetch<void>(`/api/users/${id}`, { method: "DELETE" });
}
