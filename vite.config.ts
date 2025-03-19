import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
const isDev = process.env.NODE_ENV === 'development';


export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173, // Puerto del frontend
    proxy: {
      '/api': {
        target: isDev ? 'http://localhost:3000' : 'https://backend-lqzw.onrender.com', // Seleccionar backend dinámicamente
        changeOrigin: true,
        secure: isDev,
      },
    },
  },
});
