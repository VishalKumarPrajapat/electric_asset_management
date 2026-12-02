
import jwt, { SignOptions } from "jsonwebtoken";

interface TokenPayload {
  id: number;
  role: "ADMIN" | "EMPLOYEE";
}

export const createToken = (payload: TokenPayload): string => {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error("JWT_SECRET is not defined in environment variables.");
  }

  const expiresIn = process.env.JWT_EXPIRES_IN || "1d";

  const options: SignOptions = {
    expiresIn: expiresIn as SignOptions["expiresIn"],
  };

  return jwt.sign(payload, secret, options);
};
