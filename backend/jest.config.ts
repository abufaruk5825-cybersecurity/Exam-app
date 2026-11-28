import type { Config } from 'jest';

const config: Config = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  rootDir: '.',
  testMatch: ['<rootDir>/src/**/*.test.ts'],
  moduleNameMapper: {
    '^@/(.*)$':           '<rootDir>/src/$1',
    '^@config/(.*)$':     '<rootDir>/src/config/$1',
    '^@modules/(.*)$':    '<rootDir>/src/modules/$1',
    '^@middleware/(.*)$': '<rootDir>/src/middleware/$1',
    '^@common/(.*)$':     '<rootDir>/src/common/$1',
  },
  coverageDirectory: 'coverage',
  collectCoverageFrom: [
    'src/**/*.ts',
    '!src/**/*.test.ts',
    '!src/main.ts',
    '!src/types/**',
  ],
  coverageThreshold: {
    global: { lines: 60, functions: 60, branches: 50 },
  },
  verbose: true,
  forceExit: true,
  clearMocks: true,
  setupFilesAfterEnv: [],
};

export default config;

