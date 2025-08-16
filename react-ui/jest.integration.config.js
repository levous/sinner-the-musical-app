/**
 * Jest Configuration for Integration Tests
 * This configuration is specifically for testing with Firebase emulators
 */

module.exports = {
  preset: 'react-native',
  setupFilesAfterEnv: [
    '<rootDir>/src/__tests__/setup/integration.setup.js'
  ],
  testMatch: [
    '<rootDir>/src/__tests__/integration/**/*.test.{js,jsx,ts,tsx}'
  ],
  testEnvironment: 'node',
  verbose: true,
  testTimeout: 30000, // 30 seconds for integration tests
  setupFiles: ['<rootDir>/src/__tests__/setup/jest.setup.js'],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
  },
  collectCoverageFrom: [
    'src/**/*.{js,jsx,ts,tsx}',
    '!src/**/*.d.ts',
    '!src/__tests__/**',
    '!src/**/index.{js,jsx,ts,tsx}',
  ],
  coverageDirectory: 'coverage/integration',
  coverageReporters: ['text', 'lcov', 'html'],
};