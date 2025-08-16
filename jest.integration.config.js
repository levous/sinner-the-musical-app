/**
 * Jest Configuration for Integration Tests
 * This configuration is specifically for testing with Firebase emulators
 */

module.exports = {
  testEnvironment: 'node',
  setupFilesAfterEnv: [
    '<rootDir>/__tests__/setup/integration.setup.js'
  ],
  testMatch: [
    '<rootDir>/__tests__/integration/**/*.test.{js,jsx,ts,tsx}'
  ],
  verbose: true,
  testTimeout: 30000, // 30 seconds for integration tests
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/$1',
  },
  collectCoverageFrom: [
    'scripts/**/*.{js,jsx,ts,tsx}',
    '__tests__/**/*.{js,jsx,ts,tsx}',
    '!**/*.d.ts',
    '!**/node_modules/**',
  ],
  coverageDirectory: 'coverage/integration',
  coverageReporters: ['text', 'lcov', 'html'],
};