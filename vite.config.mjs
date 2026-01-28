import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { viteSingleFile } from "vite-plugin-singlefile";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), viteSingleFile()],
  base: "./",
  assetsInclude: ["**/*.xlsx", "**/*.xls"],
  // build: {
  //   target: "esnext",
  //   assetsInlineLimit: 100000000,
  //   chunkSizeWarningLimit: 100000000,
  //   cssCodeSplit: false,
  //   brotliSize: false,
  //   rollupOptions: {
  //     inlineDynamicImports: true,
  //     // 删除 manualChunks 避免冲突
  //   },
  // },
  build: {
    outDir: "dist",
  },
});
