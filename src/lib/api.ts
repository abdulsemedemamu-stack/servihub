
import AsyncStorage from "@react-native-async-storage/async-storage";

const API_URL = "http://localhost:4000/api";

const TOKEN_KEY = "servihub_auth_token";
const USER_KEY = "servihub_auth_user";

export interface AuthUser {
  id: string;
  email: string;
  role: "customer" | "provider" | "admin";
  full_name: string;
}

export interface AuthResponse {
  token: string;
  user: AuthUser;
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
  token?: string
): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      data.error || `Request failed (${response.status})`
    );
  }

  return data as T;
}

export async function saveAuthSession(
  session: AuthResponse
): Promise<void> {
  await AsyncStorage.setItem(TOKEN_KEY, session.token);
  await AsyncStorage.setItem(
    USER_KEY,
    JSON.stringify(session.user)
  );
}

export async function getAuthToken(): Promise<string | null> {
  return AsyncStorage.getItem(TOKEN_KEY);
}

export async function getAuthUser(): Promise<AuthUser | null> {
  const storedUser = await AsyncStorage.getItem(USER_KEY);

  return storedUser ? JSON.parse(storedUser) : null;
}

export async function clearAuthSession(): Promise<void> {
  await AsyncStorage.multiRemove([TOKEN_KEY, USER_KEY]);
}
