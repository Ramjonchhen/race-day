import express, {
  type Request,
  type Response,
  type NextFunction,
} from "express";
import { apiRouter } from "./routes";
import cookieParser from "cookie-parser";

export const app = express();

app.use(express.json());
app.use(cookieParser());

app.use(apiRouter);

app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  const isError = err instanceof Error;
  if (isError) {
    console.error(err.stack);
    if ("status" in err && typeof err.status === "number") {
      const errStatus = err.status;
      if (errStatus && errStatus >= 400 && errStatus <= 499) {
        return res.status(errStatus).json({ message: "Bad Request" });
      }
    }
  } else {
    console.error(err);
  }
  res.status(500).json({ message: "Internal Server Error" });
});
