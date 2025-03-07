import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173, // Puerto del frontend
    proxy: {
      '/api': {
        target: 'https://backend-lqzw.onrender.com', // Backend
        changeOrigin: true,
        secure: false,
      },
    },
  },
});
