import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: true, // Listen on all local IP addresses inside Docker
    port: 5173,
    watch: {
      usePolling: true, // Essential for hot module reloading (HMR) to work over Docker volumes on Windows/WSL
      interval: 100
    },
    proxy: {
      '/api': {
        target: 'http://backend:5000', // Redirect backend API requests to the Docker 'backend' service
        changeOrigin: true,
        secure: false,
      }
    }
  }
});
