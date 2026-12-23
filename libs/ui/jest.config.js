import preset from '../../jest.preset.js';

export default {
  ...preset,
  coverageThreshold: { global: { branches: 80, functions: 80, lines: 80, statements: 80 } },
};
