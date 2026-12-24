import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import fs from "node:fs";
import { zeroSpecificity } from "./scripts/zero-specificity.mjs";
import docsConfig from "./docs/vite.config.js";

// The hand-checked types (src/index.d.ts, src/form.d.ts) ship next to the
// code. The form file imports the main one: ".js" for ES consumers, ".cjs" for
// CommonJS ones, so each resolves its own flavour under Node16 resolution.
function copyTypes() {
  return {
    name: "narasphere-copy-types",
    closeBundle() {
      const main = fs.readFileSync("src/index.d.ts", "utf8");
      const form = fs.readFileSync("src/form.d.ts", "utf8");
      fs.writeFileSync("dist/index.d.ts", main);
      fs.writeFileSync("dist/index.d.cts", main);
      fs.writeFileSync(
        "dist/form.d.ts",
        form.replaceAll('"./index"', '"./index.js"'),
      );
      fs.writeFileSync(
        "dist/form.d.cts",
        form.replaceAll('"./index"', '"./index.cjs"'),
      );
    },
  };
}

const library = defineConfig({
  // zeroSpecificity() lowers the library's utilities to specificity 0 in the
  // built style.css, so classes from the app always win (see the script).
  plugins: [react(), tailwindcss(), zeroSpecificity(), copyTypes()],
  build: {
    lib: {
      entry: { index: "src/index.js", form: "src/form/index.js" },
      formats: ["es", "cjs"],
      fileName: (format, entryName) =>
        `${entryName}.${format === "es" ? "js" : "cjs"}`,
      cssFileName: "style",
    },
    rolldownOptions: {
      external: ["react", "react-dom", "react/jsx-runtime", "react-hook-form"],
      // Components use hooks: mark every file as a Client Component so they
      // can be imported from Next.js App Router server components.
      output: { banner: '"use client";' },
    },
  },
});

// `vite build` builds the library into dist/. `vite build --mode docs` builds
// the docs site into docs/dist/ with the config in docs/vite.config.js (same
// as `npm run docs:build`). Vercel uses this one: see vercel.json.
export default ({ mode }) =>
  mode === "docs" ? { ...docsConfig, root: "docs" } : library;
