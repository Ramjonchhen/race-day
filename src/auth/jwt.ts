import * as jwt from "jsonwebtoken";
import { serverConfig } from "../config/serverConfig";
import { tokenLifeSeconds } from "./constants";
import { jwtDecodedSchema } from "./auth.schemas";

export function generateJWT(userId: string) {
  return jwt.sign({ sub: userId }, serverConfig.JWT_SECRET, {
    expiresIn: tokenLifeSeconds,
  });
}

export function verifyJWT(token: string) {
  try {
    const jwtDecoded = jwt.verify(token, serverConfig.JWT_SECRET);
    const jwtParseResults = jwtDecodedSchema.safeParse(jwtDecoded);
    if (jwtParseResults.error) {
      return null;
    }
    return jwtParseResults.data;
  } catch (err: unknown) {
    if (err instanceof jwt.JsonWebTokenError || err instanceof SyntaxError) {
      return null;
    }
    throw err;
  }
}
