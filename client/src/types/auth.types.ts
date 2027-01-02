
export interface User {
  id: string;
  name: string;
  email: string;
  isEmailVerified: boolean;
  avatarUrl?: string | null;
}

export interface AuthResponse {
  success: boolean;
  message?: string;
  data: {
    user: User;
  };
}

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
}

export interface LoginInput {
  email: string;
  password: string;
}