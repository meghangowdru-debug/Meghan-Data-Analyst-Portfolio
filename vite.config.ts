import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";

export default defineConfig(({ mode }) => {
  const { VITE_BASE_PATH } = loadEnv(mode, process.cwd(), "");
  return {
    base: VITE_BASE_PATH || "/",
    plugins: [react()],
    build: {
      // The Three.js hero scene is a lazy chunk (~950 kB raw, ~260 kB gzip) loaded after first paint.
      chunkSizeWarningLimit: 1000,
      rolldownOptions: {
        output: {
          // Long-lived vendor chunks cache separately from portfolio code.
          codeSplitting: {
            groups: [
              { name: "react", test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/ },
              { name: "gsap", test: /node_modules[\\/](gsap|lenis)[\\/]/ },
              { name: "motion", test: /node_modules[\\/](motion|framer-motion|motion-dom|motion-utils)[\\/]/ },
            ],
          },
        },
      },
    },
  };
});
