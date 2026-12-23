import API from "@/config/request";
import { API_AUTH } from "./api.auth";
import type { LoginValues } from "./schema.auth";
import type { SessionUser } from "./types";

export const AuthService = {
  login: (values: LoginValues) => API.post<{ user: SessionUser }>(API_AUTH.LOGIN, values),
  logout: () => API.post<{ ok: true }>(API_AUTH.LOGOUT),
};
