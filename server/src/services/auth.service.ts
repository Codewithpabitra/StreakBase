import User from "../models/user.model.js";
import { hashPassword, comparePassword } from "../utils/password.js";
import type {
  RegisterInput,
  LoginInput,
} from "../validators/auth.validator.js";

interface AuthUser {
  id: string;
  name: string;
  email: string;
  isEmailVerified: boolean;
}

export const registerUser = async (
  input: RegisterInput,
): Promise<AuthUser> => {
  const existingUser = await User.findOne({
    email: input.email,
  });

  if (existingUser) {
    throw new Error("An account with this email already exists");
  }

  const passwordHash = await hashPassword(input.password);

  const user = await User.create({
    name: input.name,
    email: input.email,
    passwordHash,
  });

  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    isEmailVerified: user.isEmailVerified,
  };
};

export const loginUser = async (
  input: LoginInput,
): Promise<AuthUser> => {
  const user = await User.findOne({
    email: input.email,
  }).select("+passwordHash");

  if (!user || !user.passwordHash) {
    throw new Error("Invalid email or password");
  }

  const isPasswordValid = await comparePassword(
    input.password,
    user.passwordHash,
  );

  if (!isPasswordValid) {
    throw new Error("Invalid email or password");
  }

  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    isEmailVerified: user.isEmailVerified,
  };
};