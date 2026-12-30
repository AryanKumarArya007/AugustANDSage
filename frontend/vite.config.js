import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

import { readFileSync } from "node:fs";

// Publish only display fields for the independently deployed admin editor.
function catalogManifest() {
  const records = JSON.parse(
    readFileSync(new URL("./src/assets/catalog.json", import.meta.url), "utf8"),
  );
  const source = JSON.stringify(
    records.map(({ url, source, ...product }) => product),
  );
  return {
    name: "catalog-manifest",
    generateBundle() {
      this.emitFile({ type: "asset", fileName: "store-catalog.json", source });
    },
    configureServer(server) {
      server.middlewares.use("/store-catalog.json", (_, res) => {
        res.setHeader("Access-Control-Allow-Origin", "*");
        res.setHeader("Content-Type", "application/json");
        res.end(source);
      });
    },
  };
}
export default defineConfig({
  plugins: [react(), catalogManifest()],
  server: { port: 5173 },
});
