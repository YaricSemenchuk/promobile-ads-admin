import axios from "axios";

const client = axios.create({
  baseURL: import.meta.env.VITE_BACKEND_URI,
  withCredentials: true,
});

export const login = async (email: string, password: string): Promise<boolean> => {
  const response = await client.post(
    "auth/login",
    { email, password },
    { headers: { Accept: "application/json, text/plain, */*", "Content-Type": "application/json" } },
  );
  return response.status === 200 || response.status === 201;
};

export const checkAuth = async (): Promise<boolean> => {
  try {
    const response = await client.get("auth/check");
    return response.status === 200;
  } catch {
    return false;
  }
};

export const logout = async (): Promise<void> => {
  await client.get("auth/logout").catch(() => undefined);
};

/**
 * Одноразовый код для входа в основное приложение владельцем воркспейса.
 *
 * Куку клиента отсюда не поставить: админка и приложение ходят на один бэкенд
 * под разными хостами, а кука сессии привязана к хосту. Поэтому код меняет на
 * сессию само приложение (/admin-login-to-client), а сессия админки не меняется.
 */
export const createLoginToClientCode = async (userId: number): Promise<string> => {
  const response = await client.post<{ code: string }>(
    "auth/admin-login-to-client/code",
    { userId },
    { headers: { "Content-Type": "application/json" } },
  );
  return response.data.code;
};
