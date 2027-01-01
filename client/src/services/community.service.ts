import api from "../lib/api";

export const community = async <T = void>(method: string, url: string, data?: object, params?: object) =>
  (await api.request<T>({
    method, data, params,
    url: `/community${url}`,
    headers: { "X-Requested-With": "StreakBase" },
  })).data;