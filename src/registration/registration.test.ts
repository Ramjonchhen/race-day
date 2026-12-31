import { afterAll, beforeAll, describe, expect, test } from "@jest/globals";
import request from "supertest";
import { AppDataSource, loadDatabase } from "../loaders/database";
import {
  type InitialSeedDataInserted,
  insertInitialDataSet,
} from "../db/seeds/db";
import { app } from "../loaders/express";
import { LoginReqBody } from "../auth/auth.schemas";
import { Registration } from "../db/entities/registration.entity";

let insertedData: InitialSeedDataInserted;

let userALoginCred: LoginReqBody, userCLoginCred: LoginReqBody;

beforeAll(async () => {
  await loadDatabase();
  insertedData = await insertInitialDataSet(true);
  userALoginCred = {
    email: insertedData.users.dbUserA.email,
    password: "testScriptPassword",
  };

  userCLoginCred = {
    email: insertedData.users.dbUserC.email,
    password: "testScriptPassword",
  };
});

describe("Registration Route Integration Tests: ", () => {
  test("returns 404 for User C viewing other user registrations", async () => {
    const agent = request.agent(app);
    await agent.post("/auth/login").send(userCLoginCred);
    const res = await agent.get(
      `/registrations/${insertedData.registrations.dbRaceAUserARegistration.id}`,
    );
    expect(res.statusCode).toBe(404);
  });

  test("returns 200 for User A viewing own registrations", async () => {
    const registrationId =
      insertedData.registrations.dbRaceAUserARegistration.id;
    const agent = request.agent(app);
    await agent.post("/auth/login").send(userALoginCred);
    const res = await agent.get(`/registrations/${registrationId}`);
    expect(res.statusCode).toBe(200);
    const resBody = res.body as { data: Registration };
    expect(resBody.data.id).toBe(registrationId);
  });
});

afterAll(async () => {
  await AppDataSource.destroy();
});
