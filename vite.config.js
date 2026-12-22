import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath, URL } from "node:url";

export default defineConfig({
  plugins: [react()],
  resolve: {
    // Importa desde la raíz de src: import { Button } from "@/components/ui/Button"
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
});
