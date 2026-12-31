import { defineConfig } from "jest";

export default defineConfig({
  // we use ts-jest to transpile as it uses the TypeScript compiler
  // and transpile TS to JS as we have specified in tsconfig.json
  preset: "ts-jest",
  // as we are testing Node.js on the server
  testEnvironment: "node",
  // only look for TS test files in src and ignore dist
  roots: ["<rootDir>/src/"],
  // runs once before all test files: applies our migrations to raceday_test
  globalSetup: "<rootDir>/src/test/jestGlobalSetup.ts",
});
