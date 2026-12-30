import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import axios from "axios";

import {
  getCurrentUser,
  loginUser,
  logoutUser,
  registerUser,
  deleteAccountUser,
} from "../services/auth.service";

import type {
  LoginInput,
  RegisterInput,
  User,
} from "../types/auth.types";

const AUTH_KEY = ["auth", "user"];

export const useAuth = () => {
  const queryClient = useQueryClient();

  const userQuery = useQuery<User | null>({
    queryKey: AUTH_KEY,
    queryFn: async () => {
      try {
        const response = await getCurrentUser();
        return response.data.user;
      } catch (error) {
        if (
          axios.isAxiosError(error) &&
          error.response?.status === 401
        ) {
          return null;
        }

        throw error;
      }
    },
    retry: false,
  });

  const loginMutation = useMutation({
    mutationFn: (input: LoginInput) => loginUser(input),
    onSuccess: (response) => {
      queryClient.setQueryData(AUTH_KEY, response.data.user);
    },
  });

  const registerMutation = useMutation({
    mutationFn: (input: RegisterInput) => registerUser(input),
    onSuccess: (response) => {
      queryClient.setQueryData(AUTH_KEY, response.data.user);
    },
  });

  const logoutMutation = useMutation({
    mutationFn: logoutUser,
    onSuccess: () => {
      queryClient.clear();
      queryClient.setQueryData(AUTH_KEY, null);
    },
  });

  const deleteAccountMutation = useMutation({
    mutationFn: deleteAccountUser,
    onSuccess: () => {
      queryClient.clear();
      queryClient.setQueryData(AUTH_KEY, null);
    },
  });

  return {
    user: userQuery.data ?? null,
    isLoading: userQuery.isLoading,
    isAuthenticated: !!userQuery.data,

    login: loginMutation.mutateAsync,
    register: registerMutation.mutateAsync,
    logout: logoutMutation.mutateAsync,
    deleteAccount: deleteAccountMutation.mutateAsync,

    isLoggingIn: loginMutation.isPending,
    isRegistering: registerMutation.isPending,
    isDeletingAccount: deleteAccountMutation.isPending,
  };
};