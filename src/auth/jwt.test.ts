import { describe, expect, test } from "@jest/globals";
import { verifyJWT, generateJWT } from "./jwt";
import * as jwt from "jsonwebtoken";
import { serverConfig } from "../config/serverConfig";
import { tokenLifeSeconds } from "./constants";
import { Buffer } from "node:buffer";

describe("Auth Module: verifyJWT", () => {
  test("returns decoded payload with subject for a valid token", () => {
    const validTestJWT = generateJWT("test-JWT");
    const decodedValidJWT = verifyJWT(validTestJWT);
    expect(decodedValidJWT?.sub).toBe("test-JWT");
  });
  test("returns null for a token we signed with the wrong payload shape", () => {
    //explicitly generating JWT in a different format than the one it verifies
    const jwtWithDifferentFormat = jwt.sign(
      { data: "improperJWT" },
      serverConfig.JWT_SECRET,
    );
    expect(verifyJWT(jwtWithDifferentFormat)).toBe(null);
  });
  test("returns null for a string that isn't a JWT", () => {
    expect(verifyJWT("brokenJWT")).toBeNull();
  });
  test("returns null for an expired token ", () => {
    // creating an expired token
    const expiredToken = jwt.sign(
      {
        sub: "expired-subject",
        iat: Math.floor(Date.now() / 1000) - tokenLifeSeconds,
      },
      serverConfig.JWT_SECRET,
      {
        expiresIn: 50,
      },
    );
    expect(verifyJWT(expiredToken)).toBeNull();
  });
  test("returns null for a token signed with a different secret than that of the server", () => {
    const tokenWithDifferentSignature = jwt.sign(
      {
        sub: "token-from-different-signature",
      },
      "different-secret-than-of-server-config",
      {
        expiresIn: tokenLifeSeconds,
      },
    );
    expect(verifyJWT(tokenWithDifferentSignature)).toBeNull();
  });
  test("returns null for a token whose payload isn't JSON", () => {
    const validToken = generateJWT("valid-token");
    const tokenSplitted = validToken.split(".");
    const notJSON = Buffer.from("hello", "utf-8").toString("base64url");
    const invalidToken =
      tokenSplitted[0] + "." + notJSON + "." + tokenSplitted[2];
    const verifyJWTResults = verifyJWT(invalidToken);
    expect(verifyJWTResults).toBeNull();
  });
});

describe("Auth Module: generateJWT", () => {
  test("creates a token that lasts one day", () => {
    const validJWT = generateJWT("expiry-time-test");
    const decodedJWT = verifyJWT(validJWT);
    const expiryTimeDurationSeconds =
      (decodedJWT?.exp ?? 0) - (decodedJWT?.iat ?? 0);
    expect(expiryTimeDurationSeconds).toBe(86400);
  });
});
