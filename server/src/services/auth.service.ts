import User from "../models/user.model.js";
import { hashPassword } from "../utils/password.js";
import type { RegisterInput } from "../validators/auth.validator.js";

interface RegisterResult {
  id: string;
  name: string;
  email: string;
  isEmailVerified: boolean;
}

export const registerUser = async (
  input: RegisterInput,
): Promise<RegisterResult> => {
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
