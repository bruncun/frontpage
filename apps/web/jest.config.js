import preset from '../../jest.preset.js';

export default {
  ...preset,
  moduleNameMapper: { ...preset.moduleNameMapper, '^@/(.*)$': '<rootDir>/src/$1' },
  coveragePathIgnorePatterns: ['/app/layout.tsx'],
};
