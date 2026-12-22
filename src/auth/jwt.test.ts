import { describe, expect, test } from "@jest/globals";
import { verifyJWT } from "./jwt";

describe("Auth Module: JWT", () => {
  test("returns null for a string that isn't a JWT", () => {
    expect(verifyJWT("brokenJWT")).toBeNull();
  });
});
