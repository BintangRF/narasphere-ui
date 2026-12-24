import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath } from "node:url";
import { zeroSpecificity } from "../scripts/zero-specificity.mjs";

// Docs site. Examples import from "narasphere-ui" exactly like a consumer
// would; the alias points that import at the library source so previews
// always reflect the current code.
export default defineConfig({
  base: "./",
  // The same build step as the library, so the docs build shows the CSS
  // exactly as consumers get it. (It only runs in `docs:build`, not in dev.)
  plugins: [react(), tailwindcss(), zeroSpecificity()],
  server: { port: 1101 }, // npm run docs:dev
  preview: { port: 1101 }, // npm run docs:preview
  resolve: {
    alias: [
      {
        find: /^narasphere-ui$/,
        replacement: fileURLToPath(new URL("../src/index.js", import.meta.url)),
      },
      {
        find: /^narasphere-ui\/form$/,
        replacement: fileURLToPath(
          new URL("../src/form/index.js", import.meta.url),
        ),
      },
      {
        // Imported once in main.jsx, like a consumer does. Needed because
        // production builds tree-shake the CSS import inside src/index.js.
        find: /^narasphere-ui\/style\.css$/,
        replacement: fileURLToPath(
          new URL("../src/styles/index.css", import.meta.url),
        ),
      },
    ],
  },
});
