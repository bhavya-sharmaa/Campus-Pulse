module.exports = {
  testEnvironment: 'jsdom',
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
  transform: {
    '^.+\\.[jt]sx?$': 'babel-jest',
  },
  moduleNameMapper: {
    '\\.(css|less|scss|sass)$': 'identity-obj-proxy',
    '\\.(jpg|jpeg|png|gif|webp|svg)$': '<rootDir>/src/__mocks__/fileMock.cjs',
  },
  testMatch: [
    '<rootDir>/src/**/__tests__/**/*.[jt]s?(x)',
    '<rootDir>/src/**/*.(spec|test).[jt]s?(x)',
  ],
  collectCoverageFrom: [
    'src/components/ScheduleSection.jsx',
    'src/components/ContactsSection.jsx',
    'src/components/DashboardSection.jsx',
    'src/components/MapSection.jsx',
    'src/components/schedule/**/*.{js,jsx}',
    'src/components/contacts/**/*.{js,jsx}',
    'src/components/dashboard/**/*.{js,jsx}',
    'src/components/ui/**/*.{js,jsx}',
    'src/store/**/*.{js,jsx}',
    'src/hooks/**/*.{js,jsx}',
    'src/utils/**/*.{js,jsx}',
  ],
  clearMocks: true,
};
