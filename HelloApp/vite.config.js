import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';
import {fileURLToPath} from 'node:url';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: [
      {
        find: 'react-native-safe-area-context',
        replacement: fileURLToPath(new URL('./web/safe-area-shim.js', import.meta.url)),
      },
      {find: /^react-native$/, replacement: 'react-native-web'},
    ],
    extensions: ['.web.tsx', '.web.ts', '.web.js', '.tsx', '.ts', '.js', '.jsx'],
  },
  server: {port: 5173, open: true},
});
