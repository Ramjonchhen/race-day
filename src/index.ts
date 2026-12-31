import { startServer } from "./loaders";

startServer().catch((err: unknown) => {
  if (err instanceof Error) {
    console.error("Error Starting Server: ", err.stack);
  } else {
    console.error("Error Starting Server: ", err);
  }
  process.exit(1);
});
