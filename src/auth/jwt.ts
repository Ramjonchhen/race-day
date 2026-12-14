import * as jwt from "jsonwebtoken";
import { serverConfig } from "../config/serverConfig";
import { cookieTokenLifeDay } from "./constants";
import { jwtDecodedSchema, jwtDecodedType } from "./auth.schemas";

export function generateJWT(userId: string) {
  return jwt.sign({ sub: userId }, serverConfig.JWT_SECRET, {
    expiresIn: cookieTokenLifeDay,
  });
}

export function verifyJWT(token: string) {
  try {
    const jwtDecoded = jwt.verify(token, serverConfig.JWT_SECRET);
    const jwtParseResults = jwtDecodedSchema.safeParse(jwtDecoded);
    if (jwtParseResults.error) {
      throw new Error("Decoded JWT is not on proper shape");
    }
    return jwtDecoded as jwtDecodedType;
  } catch (err: unknown) {
    if (err instanceof jwt.JsonWebTokenError) {
      return null;
    }
    throw err;
  }
}
