module.exports = {
  testEnvironment: "jsdom",
  setupFilesAfterEnv: ["<rootDir>/jest.setup.ts"],
  testMatch: ["<rootDir>/src/**/*.test.{ts,tsx}"],
  moduleNameMapper: {
    "\\.(css|less|scss|sass)$": "identity-obj-proxy",
    "^mfeProgress/(.*)$": "<rootDir>/src/test/mfeMock.tsx",
    "^mfeCoach/(.*)$": "<rootDir>/src/test/mfeMock.tsx",
    "^mfeMain/(.*)$": "<rootDir>/src/test/mfeMock.tsx",
    "^mfePlan/(.*)$": "<rootDir>/src/test/mfeMock.tsx",
  },
  collectCoverageFrom: [
    "src/**/*.{ts,tsx}",
    "!src/index.ts",
    "!src/bootstrap.tsx",
    "!src/**/*.d.ts",
    "!src/test/**",
  ],
};
