import { NextFunction, Request, Response } from "express";
import { verifyJWT } from "./jwt";
import { getUserById } from "../user/user.repository";
import { cookieName } from "./constants";

export async function verifyReqToken(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const accessToken = req.cookies[cookieName] as unknown;

  if (!accessToken) {
    console.error("Unauthorized: Missing Cookie");
    return res
      .status(401)
      .json({ message: "Unauthorized: Authorization Failed" });
  }

  if (typeof accessToken !== "string") {
    console.error("Unauthorized: Invalid access token");
    return res
      .status(401)
      .json({ message: "Unauthorized: Authorization Failed" });
  }
  const decodedJWT = verifyJWT(accessToken);

  if (!decodedJWT) {
    console.error("Unauthorized: Improper JWT Token");
    return res
      .status(401)
      .json({ message: "Unauthorized: Authorization Failed" });
  }

  const user = await getUserById(decodedJWT.sub);
  if (!user) {
    console.error("Unauthorized: Invalid User");
    return res
      .status(401)
      .json({ message: "Unauthorized: Authorization Failed" });
  }
  req.user = user;
  next();
}
