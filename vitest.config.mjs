import { defineConfig } from 'vitest/config';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);

export default defineConfig({
  resolve: {
    dedupe: ['react', 'react-dom', '@gsap/react', 'lucide-react'],
    alias: [
      { find: /^react$/, replacement: require.resolve('react') },
      { find: /^react\/jsx-runtime$/, replacement: require.resolve('react/jsx-runtime') },
      { find: /^react\/jsx-dev-runtime$/, replacement: require.resolve('react/jsx-dev-runtime') },
      { find: /^lucide-react$/, replacement: require.resolve('lucide-react') },
      { find: /^@gsap\/react$/, replacement: require.resolve('@gsap/react') },
    ],
  },
  oxc: { jsx: { runtime: 'automatic' } },
  test: { environment: 'jsdom', pool: 'threads', maxWorkers: 1, isolate: false, testTimeout: 15000, setupFiles: ['./tests/setup.jsx'], include: ['tests/**/*.test.{js,jsx}'], restoreMocks: true },
});
