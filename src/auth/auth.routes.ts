import express, { NextFunction, type Request, type Response } from "express";
import { LoginReqBody, loginReqBodySchema } from "./auth.schemas";
import { hashPassword, verifyPassword } from "./password";
import { generateJWT } from "./jwt";
import { verifyReqToken } from "./auth.middleware";
import { getUserByEmail } from "../user/user.repository";
import { serverConfig } from "../config/serverConfig";
import { cookieName, tokenLifeSeconds } from "./constants";

export const authRoutes = express.Router();

//  dummy has password to verify in case the email doesn't matches & to prevent timing attack
let dummyPasswordHash = "";

hashPassword("dummyHashToPreventTimingAttack")
  .then((data) => {
    dummyPasswordHash = data;
  })
  .catch((err) => {
    console.error("get dummy hash password err is: ", err);
  });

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
    const reqBody = req.body as LoginReqBody;
    const dbUser = await getUserByEmail(reqBody.email);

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
      maxAge: tokenLifeSeconds * 1000, // express counts in ms
    });
    res.json({ message: "Login Successful" });
  },
);

authRoutes.get("/me", verifyReqToken, (req, res) => {
  res.json({ user: req.user });
});
