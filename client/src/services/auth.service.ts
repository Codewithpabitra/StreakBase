import api from "../lib/api";

import type {
  AuthResponse,
  LoginInput,
  RegisterInput,
} from "../types/auth.types";

export const registerUser = async (
  input: RegisterInput,
): Promise<AuthResponse> => {
  const { data } = await api.post<AuthResponse>(
    "/auth/register",
    input,
  );

  return data;
};

export const loginUser = async (
  input: LoginInput,
): Promise<AuthResponse> => {
  const { data } = await api.post<AuthResponse>(
    "/auth/login",
    input,
  );

  return data;
};

export const getCurrentUser = async (): Promise<AuthResponse> => {
  const { data } = await api.get<AuthResponse>("/auth/me");

  return data;
};

export const logoutUser = async (): Promise<void> => {
  await api.post("/auth/logout");
};

export const deleteAccountUser = async (
  confirmationText: string,
): Promise<void> => {
  await api.post("/auth/delete-account", {
    confirmationText,
  });
};

export const getGoogleAuthUrl = (): string =>
  `${api.defaults.baseURL}/auth/google`;

const appHeader = { "X-Requested-With": "StreakBase" };

export const uploadAvatar = async (file: File) => {
  const form = new FormData();
  form.append("photo", file);
  const { data } = await api.put<AuthResponse>("/auth/avatar", form, {
    headers: { ...appHeader, "Content-Type": "multipart/form-data" },
  });
  return data.data.user;
};

export const deleteAvatar = async () => {
  const { data } = await api.delete<AuthResponse>("/auth/avatar", { headers: appHeader });
  return data.data.user;
};