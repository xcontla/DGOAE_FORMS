import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// La app se publica bajo /dgoaeforms/ y la API bajo /apiforms/ (ver deploy/nginx.conf.example).
// En desarrollo, Vite reenvía /apiforms al backend local para que la cookie de
// sesión funcione igual que en producción (mismo origen).
export default defineConfig({
  base: "/dgoaeforms/",
  plugins: [react()],
  server: {
    port: 3001,
    proxy: {
      "/apiforms": {
        target: "http://127.0.0.1:9000",
        rewrite: (path) => path.replace(/^\/apiforms/, ""),
      },
    },
  },
  build: { chunkSizeWarningLimit: 900 },
  test: {
    environment: "jsdom",
    setupFiles: ["./src/test/setup.js"],
  },
});
