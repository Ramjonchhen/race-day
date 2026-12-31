import { afterAll, beforeAll, describe, expect, test } from "@jest/globals";
import request from "supertest";
import { AppDataSource, loadDatabase } from "../loaders/database";
import {
  type InitialSeedDataInserted,
  insertInitialDataSet,
} from "../db/seeds/db";
import { app } from "../loaders/express";
import { Race } from "../db/entities/race.entity";
import { randomUUID } from "node:crypto";
import { LoginReqBody } from "../auth/auth.schemas";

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

describe("Race Routes Security & Integration Tests", () => {
  describe("GET /races/:id Route Tests: ", () => {
    test("returns 404 for an unknown race", async () => {
      const res = await request(app).get(`/races/${randomUUID()}`);
      expect(res.status).toBe(404);
    });

    test("returns 200 for an existing race", async () => {
      const res = await request(app).get(
        `/races/${insertedData.races.dbRaceA.id}`,
      );
      expect(res.status).toBe(200);
      const resBody = res.body as { data: Race };
      expect(resBody?.data.id).toBe(insertedData.races.dbRaceA.id);
    });
  });
  test("returns 404 for User A ( Club A Organizer ) editing Club B: Race B while not being its organizer", async () => {
    const agent = request.agent(app);
    const raceB = insertedData.races.dbRaceB;
    const raceBId = raceB.id;
    await agent.post("/auth/login").send(userALoginCred);
    const res = await agent
      .patch(`/races/${raceBId}`)
      .send({ name: "Race B Updated by other's club organizer" });
    expect(res.statusCode).toBe(404);
    const fetchRaceRes = await request(app).get(`/races/${raceBId}`);
    const resBody = fetchRaceRes.body as { data: Race };
    // Not only should it return with 404 status, but the race name should also be unchanged as well
    expect(resBody.data.name).toBe(raceB.name);
  });

  test("returns 403 for User C ( Club A Runner ) editing Club A: Race A details", async () => {
    const agent = request.agent(app);
    await agent.post("/auth/login").send(userCLoginCred);
    const res = await agent
      .patch(`/races/${insertedData.races.dbRaceA.id}`)
      .send({ name: "Race A Updated By It's Club Runner" });
    expect(res.statusCode).toBe(403);
  });

  test("returns 403 for User C ( Club A Runner ) viewing Club A: Race A Registrations", async () => {
    const agent = request.agent(app);
    await agent.post("/auth/login").send(userCLoginCred);
    const res = await agent.get(
      `/races/${insertedData.races.dbRaceA.id}/registrations`,
    );
    expect(res.statusCode).toBe(403);
  });

  test("returns 200 for User A ( Club A Owner ) editing own Club's Race A", async () => {
    const agent = request.agent(app);
    await agent.post("/auth/login").send(userALoginCred);
    const updatingName = `Race A ${randomUUID()}`;
    const res = await agent
      .patch(`/races/${insertedData.races.dbRaceA.id}`)
      .send({ name: updatingName });
    expect(res.statusCode).toBe(200);
    const resBody = res.body as { data: Race };
    expect(resBody.data.name).toBe(updatingName);
  });

  test("returns 200 for User A ( Club A Owner ) viewing own Club's Race A Registrations", async () => {
    const agent = request.agent(app);
    await agent.post("/auth/login").send(userALoginCred);
    const raceAId = insertedData.races.dbRaceA.id;
    const res = await agent.get(`/races/${raceAId}/registrations`);
    const resBody = res.body as { data: Race };
    expect(res.status).toBe(200);
    expect(resBody.data.id).toBe(raceAId);
  });

  test("returns same response status & body for User A ( Club A Owner ) editing an unknown race & Race B", async () => {
    const agent = request.agent(app);
    await agent.post("/auth/login").send(userALoginCred);

    const randomRaceID = randomUUID();
    const unknownRaceUpdateRes = await agent
      .patch(`/races/${randomRaceID}`)
      .send({ name: "Unknown Race Updated by other's club organizer" });

    const raceBId = insertedData.races.dbRaceB.id;
    const raceBUpdateRes = await agent
      .patch(`/races/${raceBId}`)
      .send({ name: "Race B Updated by other's club organizer" });

    expect(unknownRaceUpdateRes.statusCode).toBe(404);
    expect(raceBUpdateRes.statusCode).toBe(404);

    expect(unknownRaceUpdateRes.body).toStrictEqual(raceBUpdateRes.body);
  });
});

afterAll(async () => {
  await AppDataSource.destroy();
});
