import { serverConfig } from "../config/serverConfig";
import { loadDatabase } from "./database";
import { app } from "./express";

const port = serverConfig.PORT;

export const startServer = async () => {
  await loadDatabase();
  app.listen(port, (error: unknown) => {
    if (error) {
      if (error instanceof Error) {
        console.error("Failed to start the HTTP server: ", error.stack);
      } else {
        console.error("Failed to start the HTTP server: ", error);
      }
      process.exit(1);
    }
    console.log("race-day API server listening on port: ", port);
  });
};
