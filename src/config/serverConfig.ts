import { validatedNodeEnv } from "./nodeEnvConfig";
import { validateEnvPortValue, validateJWTSecret } from "./envValidators";

const validatedHttpPort = validateEnvPortValue("PORT");
const validatedJWTSecret = validateJWTSecret("JWT_SECRET");

export const serverConfig = {
  ENV: validatedNodeEnv,
  JWT_SECRET: validatedJWTSecret,
  PORT: validatedHttpPort,
};
