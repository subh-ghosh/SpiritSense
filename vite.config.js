import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path';

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss()
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
// server: {
//     proxy: {
//       '/api': {
//         target: process.env.VITE_GATEWAY_URL,
//         changeOrigin: true,
//         secure: false,
//         configure: (proxy) => {
//           proxy.on('proxyReq', (proxyReq, req) => {
//             if (req.body) {
//               const bodyData = JSON.stringify(req.body);
//               proxyReq.setHeader('Content-Type', 'application/json');
//               proxyReq.setHeader('Content-Length', Buffer.byteLength(bodyData));
//               proxyReq.write(bodyData);
//             }
//           });
//         }
//       }
//     }
// },
build: {
  outDir: 'dist',
},
})
