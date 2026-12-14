import express, { NextFunction, type Request, type Response } from "express";
import { loginReqBody, loginReqBodySchema } from "./auth.schemas";
import { hashPassword, verifyPassword } from "./password";
import { generateJWT } from "./jwt";
import { verifyReqToken } from "./auth.middleware";
import { getUserByEmail } from "../user/user.repository";
import { serverConfig } from "../config/serverConfig";
import { cookieName, cookieTokenLifeMS } from "./constants";

export const authRoutes = express.Router();

authRoutes.post(
  "/login",
  (req: Request, res: Response, next: NextFunction) => {
    const parsingResults = loginReqBodySchema.safeParse(req.body);
    if (parsingResults.success) {
      req.body = parsingResults.data;
      next();
    } else {
      let validationErr = "";
      parsingResults.error.issues.forEach((err) => {
        const errPath = (err.path?.[0] as string) ?? "";
        validationErr = validationErr + errPath + ": " + err.message + " ";
      });
      res.status(422).json({
        message: "Req Body Validation Error",
        validationErr,
      });
    }
  },
  async (req: Request, res: Response) => {
    const reqBody = req.body as loginReqBody;
    const dbUser = await getUserByEmail(reqBody.email);
    //  dummy has password to verify in case the email doesn't matches & to prevent timing attack
    const dummyPasswordHash = await hashPassword(
      "dummyHashToPreventTimingAttack",
    );

    if (!dbUser) {
      await verifyPassword({
        storedHash: dummyPasswordHash,
        plainPassword: reqBody.password,
      });
      return res
        .status(401)
        .json({ message: "Unauthorized: Wrong email or password" });
    }
    const isPasswordVerified = await verifyPassword({
      storedHash: dbUser.passwordHash,
      plainPassword: reqBody.password,
    });
    if (!isPasswordVerified) {
      return res
        .status(401)
        .json({ message: "Unauthorized: Wrong email or password" });
    }

    const jwtToken = generateJWT(dbUser.id);
    res.cookie(cookieName, jwtToken, {
      httpOnly: true,
      secure: serverConfig.ENV === "production",
      sameSite: "lax",
      maxAge: cookieTokenLifeMS,
    });
    res.json({ message: "Login Successful" });
  },
);

authRoutes.get("/test-cookie", verifyReqToken, (req, res) => {
  res.json({ user: req.user });
});
