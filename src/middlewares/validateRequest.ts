import { NextFunction, type Request, type Response } from "express";
import { ZodObject, ZodSafeParseError } from "zod";

function gatherZodParsingErrors(
  parseError: ZodSafeParseError<Record<string, unknown>>,
) {
  let validationErr = "";
  parseError.error.issues.forEach((err) => {
    const errPath = (err.path?.[0] as string) ?? "";
    validationErr = validationErr + errPath + ": " + err.message + " ";
  });
  return validationErr;
}
export function validateRequest({
  bodyZodSchema,
  queryZodSchema,
  paramsZodSchema,
}: {
  bodyZodSchema?: ZodObject;
  queryZodSchema?: ZodObject;
  paramsZodSchema?: ZodObject;
}) {
  return function (req: Request, res: Response, next: NextFunction) {
    const validationMessageObj: Record<string, string> = {};

    if (bodyZodSchema) {
      const reqBodyParsingResults = bodyZodSchema.safeParse(req.body);
      if (reqBodyParsingResults.success) {
        req.body = reqBodyParsingResults.data as unknown;
      } else {
        validationMessageObj["body"] = gatherZodParsingErrors(
          reqBodyParsingResults,
        );
      }
    }
    if (queryZodSchema) {
      const reqQueryParsingResults = queryZodSchema.safeParse(req.query);
      if (reqQueryParsingResults.error) {
        validationMessageObj["query"] = gatherZodParsingErrors(
          reqQueryParsingResults,
        );
      }
    }
    if (paramsZodSchema) {
      const reqParamsParsingResults = paramsZodSchema.safeParse(req.params);
      if (reqParamsParsingResults.error) {
        validationMessageObj["params"] = gatherZodParsingErrors(
          reqParamsParsingResults,
        );
      }
    }

    if (Object.keys(validationMessageObj).length > 0) {
      return res.status(422).json({
        message: "Validation Error",
        validationErr: validationMessageObj,
      });
    }
    next();
  };
}
