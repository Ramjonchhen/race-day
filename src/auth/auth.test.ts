import { afterAll, beforeAll, describe, expect, test } from "@jest/globals";
import { AppDataSource, loadDatabase } from "../loaders/database";
import { User } from "../db/entities/user.entity";
import { hashPassword } from "./password";
import request from "supertest";
import { app } from "../loaders/express";
import { randomUUID } from "node:crypto";

const userRepository = AppDataSource.getRepository(User);
const randomText = randomUUID();
const loginTestUserEmail = `test-user-${randomText}@raceday.com`;
const loginTestUserPassword = "test-user-password";
let dbLoginUser: User;

beforeAll(async () => {
  await loadDatabase();
  // inserting user details for integration testing
  const testUserPasswordHash = await hashPassword(loginTestUserPassword);
  const testUser = new User();
  testUser.name = "test-user";
  testUser.passwordHash = testUserPasswordHash;
  testUser.email = loginTestUserEmail;
  dbLoginUser = await userRepository.save(testUser);
});

describe("Auth Module Integration Tests:", () => {
  describe("POST /auth/login", () => {
    test("receive 400 status code for broken login JSON body", async () => {
      const res = await request(app)
        .post("/auth/login")
        .send("{'email': 'brokenjson@raceday.com'")
        .set("Content-Type", "application/json");
      expect(res.statusCode).toBe(400);
      expect(res.body).toStrictEqual({ message: "Bad Request" });
    });

    test("receive 200 status code for valid login and an HttpOnly Cookie", async () => {
      const res = await request(app)
        .post("/auth/login")
        .send({ email: loginTestUserEmail, password: loginTestUserPassword });

      expect(res.statusCode).toBe(200);
      const resSetCookieHeader = res.header["set-cookie"]?.[0] ?? "";
      expect(resSetCookieHeader).toContain("HttpOnly");
    });

    test("receive 401 & same response message for both unknown email & wrong password", async () => {
      const unknownEmailLoginRes = await request(app)
        .post("/auth/login")
        .send({ email: "unknown-email@raceday.com", password: "password" });

      const wrongPasswordLoginRes = await request(app)
        .post("/auth/login")
        .send({ email: loginTestUserEmail, password: "wrong-password" });

      expect(unknownEmailLoginRes.statusCode).toBe(401);
      expect(wrongPasswordLoginRes.statusCode).toBe(401);
      expect(unknownEmailLoginRes.body).toStrictEqual({
        message: "Unauthorized: Wrong email or password",
      });
      expect(wrongPasswordLoginRes.body).toStrictEqual({
        message: "Unauthorized: Wrong email or password",
      });
    });

    test("receive 200 for login in email with spaces", async () => {
      const res = await request(app)
        .post("/auth/login")
        .send({
          email: loginTestUserEmail + "  ",
          password: loginTestUserPassword,
        });

      expect(res.statusCode).toBe(200);
    });
  });

  describe("GET /auth/me", () => {
    test("receive 401 for /auth/me route without a cookie", async () => {
      const res = await request(app).get("/auth/me");
      expect(res.statusCode).toBe(401);
    });

    test("receive 200 for /auth/me with a good cookie; no passwordHash on response", async () => {
      const loginRes = await request(app)
        .post("/auth/login")
        .send({ email: loginTestUserEmail, password: loginTestUserPassword });

      const cookieHeader = loginRes.header["set-cookie"][0];
      const getMeRes = await request(app)
        .get("/auth/me")
        .set("Cookie", cookieHeader);

      expect(getMeRes.status).toBe(200);
      expect(getMeRes.body).toStrictEqual({
        user: {
          id: dbLoginUser.id,
          email: dbLoginUser.email,
          name: dbLoginUser.name,
          createdAt: dbLoginUser.createdAt.toISOString(),
          updatedAt: dbLoginUser.updatedAt.toISOString(),
        },
      });
    });
  });
});

afterAll(async () => {
  await AppDataSource.destroy();
});
