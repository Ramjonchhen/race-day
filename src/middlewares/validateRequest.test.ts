import { describe, expect, test } from "@jest/globals";
import { app } from "../loaders/express";
import { validateRequest } from "./validateRequest";
import request from "supertest";
import * as z from "zod";
import express from "express";

const reqQuerySchema = z.object({
  query1: z.string(),
  query2: z.string(),
});

const reqBodySchema = z.object({
  // removing extra spaces on end, testing for login body with email with spaces
  body1: z.string().trim().pipe(z.string()),
  body2: z.number(),
  body3: z.boolean(),
});

const dummyReqBody = {
  // explicit space to test the zod validate output is being assigned
  body1: "abc   ",
  body2: 123,
  body3: true,
};

const expectedReqBody = {
  ...dummyReqBody,
  body1: dummyReqBody.body1.trim(),
};

const reqParamsSchema = z.object({
  param1: z.string(),
  param2: z.string(),
});

interface ValidationError {
  message: string;
  validationErr: {
    query?: string;
    body?: string;
    params?: string;
  };
}

const validateRequestRoutes = express.Router();
describe("Unit Tests for validateRequest Middleware", () => {
  app.use(
    validateRequestRoutes.post(
      "/query-test",
      validateRequest({
        queryZodSchema: reqQuerySchema,
        bodyZodSchema: reqBodySchema,
      }),
      (req, res) => {
        res.json({ query: req.query, body: req.body as unknown });
      },
    ),
  );
  app.use(
    validateRequestRoutes.post(
      "/params-test/:param1/:param2",
      validateRequest({
        paramsZodSchema: reqParamsSchema,
        bodyZodSchema: reqBodySchema,
      }),
      (req, res) => {
        res.json({
          params: req.params,
          body: req.body as unknown,
        });
      },
    ),
  );

  test("return 200 with response body for valid query & body ", async () => {
    const res = await request(app)
      .post("/query-test?query1=abc&query2=200")
      .send(dummyReqBody);
    expect(res.statusCode).toBe(200);
    expect(res.body).toStrictEqual({
      query: {
        query1: "abc",
        query2: "200",
      },
      body: expectedReqBody,
    });
  });

  test("returns 200 with response body for valid params & body ", async () => {
    const res = await request(app)
      .post("/params-test/123/abc")
      .send(dummyReqBody);

    expect(res.statusCode).toBe(200);
    expect(res.body).toStrictEqual({
      body: expectedReqBody,
      params: { param1: "123", param2: "abc" },
    });
  });

  describe("Validation Tests: Missing & Invalid Request Objects for /query-test route", () => {
    test("return 422 for case1: req body present, req query missing", async () => {
      const res = await request(app).post("/query-test").send(dummyReqBody);
      expect(res.statusCode).toBe(422);
      const resError = res.body as ValidationError;
      expect(resError.validationErr.query).toBeDefined();
    });
    test("return 422 for case2: req body missing, req query present", async () => {
      const res = await request(app).post("/query-test?query1=abc&query2=200");
      expect(res.statusCode).toBe(422);
      const resError = res.body as ValidationError;
      expect(resError.validationErr.body).toBeDefined();
    });
    test("return 422 for case3: both req body, req query missing", async () => {
      const res = await request(app).post("/query-test");
      expect(res.statusCode).toBe(422);
      const resError = res.body as ValidationError;
      expect(resError.validationErr.body).toBeDefined();
      expect(resError.validationErr.query).toBeDefined();
    });
    test("return 422 for case4: req body with different data type", async () => {
      const res = await request(app)
        .post("/query-test?query1=abc&query2=200")
        .send({
          // body1 expects string sending number
          body1: 200,
          // body2 expects number sending correct value
          body2: 100,
          // body3 expect boolean sending string
          body3: "true",
        });
      expect(res.status).toBe(422);
      const resError = res.body as ValidationError;
      expect(resError.validationErr.body).toBeDefined();
    });
  });

  describe("Validation Tests: Missing Request Objects for /params-test route", () => {
    test("return 404 for case1: req params missing ( params is not optional )", async () => {
      const res = await request(app).post("/params-test").send(dummyReqBody);
      expect(res.statusCode).toBe(404);
    });
    test("return 422 for case2: req body missing, req params present", async () => {
      const res = await request(app).post("/params-test/123/abc");
      expect(res.statusCode).toBe(422);
      const resError = res.body as ValidationError;
      expect(resError.validationErr.body).toBeDefined();
    });
  });
});
