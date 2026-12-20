module.exports = {
  testEnvironment: 'jsdom',
  setupFilesAfterEnv: ['<rootDir>/src/setupTests.js'],
  moduleNameMapper: {
    '\\.(css|less|scss)$': 'identity-obj-proxy',
    '(.*)config/apiConfig$': '<rootDir>/src/__mocks__/apiConfig.js',
  },
  transform: {
    '^.+\\.[jt]sx?$': 'babel-jest',
  },
};
