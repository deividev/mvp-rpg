import { defineConfig } from "vite";

export default defineConfig({
  // Rutas relativas: necesario para que Electron cargue el build
  // desde el sistema de ficheros (protocolo file://) sin romper los assets.
  base: "./",
  server: {
    // Forzar IPv4 para que Electron pueda conectar via http://127.0.0.1:5173.
    // Sin esto, Vite puede escuchar en ::1 (IPv6) y Electron no encuentra el servidor.
    host: "127.0.0.1",
    port: 5173,
    strictPort: true,
  },
});
