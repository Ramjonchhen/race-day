import express, { type Request, type Response } from "express";
import { LoginReqBody, loginReqBodySchema } from "./auth.schemas";
import { hashPassword, verifyPassword } from "./password";
import { generateJWT } from "./jwt";
import { verifyReqToken } from "./auth.middleware";
import { getUserByEmail } from "../user/user.repository";
import { serverConfig } from "../config/serverConfig";
import { cookieName, tokenLifeSeconds } from "./constants";
import { validateRequest } from "../middlewares/validateRequest";

export const authRoutes = express.Router();

// Runs once, when this file is first imported. Keep the promise, not the result.
const dummyHashPromise = hashPassword("dummyHashToPreventTimingAttack");

authRoutes.post(
  "/login",
  validateRequest({ bodyZodSchema: loginReqBodySchema }),
  async (req: Request, res: Response) => {
    const reqBody = req.body as LoginReqBody;
    const dbUser = await getUserByEmail(reqBody.email);

    if (!dbUser) {
      await verifyPassword({
        storedHash: await dummyHashPromise, // waits only if the hash isn't ready yet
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
