import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Khi chạy dev ở máy, mọi lời gọi /api được chuyển sang backend ở cổng 4000.
// Trong Figma (biến FIGMA) không có backend, app tự chạy chế độ demo.
export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    proxy: process.env.FIGMA ? undefined : { '/api': 'http://localhost:4000' },
  },
});
