module.exports = {
  preset: 'jest-expo',
  testMatch: ['**/__tests__/**/*.test.ts?(x)'],
  setupFiles: ['<rootDir>/jest.setup.js'],
  moduleNameMapper: {
    '\.css$': '<rootDir>/jest.style-mock.js',
    '^@/(.*)$': '<rootDir>/$1',
  },
  // jest-expo's default list plus the ESM-only packages pulled in by Gluestack UI / UniWind.
  transformIgnorePatterns: [
    '/node_modules/(?!(.pnpm|react-native|@react-native|@react-native-community|expo|@expo|@expo-google-fonts|react-navigation|@react-navigation|@sentry/react-native|native-base|standard-navigation|@gluestack-ui|@legendapp|react-aria|@react-aria|react-stately|@react-stately|@react-types|@internationalized|uniwind|tailwind-variants|tailwind-merge))',
    '/node_modules/react-native-reanimated/plugin/',
    '/node_modules/@react-native/babel-preset/',
  ],
};
