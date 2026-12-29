import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath, URL } from "node:url";

export default defineConfig({
  plugins: [react()],
  resolve: {
    // Importa desde la raíz de src: import { Button } from "@/components/ui/Button"
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  // Puerto fijo: el 5173 es del panel (SuperStock) y el backend solo acepta sus orígenes (CORS)
  server: { port: 5180, strictPort: true },
  preview: { port: 5181, strictPort: true },
});
