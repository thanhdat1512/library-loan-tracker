import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['__tests__/**/*.test.ts'],
    alias: {
      '@react-native-async-storage/async-storage': fileURLToPath(
        new URL('./__tests__/asyncStorageStub.ts', import.meta.url),
      ),
    },
    coverage: { include: ['src/logic/**', 'src/utils/**', 'src/storage/**'] },
  },
});
