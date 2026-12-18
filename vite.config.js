import { defineConfig } from 'vite';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = dirname(fileURLToPath(import.meta.url));
export default defineConfig({
  root: '.', cacheDir: '.vite', publicDir: 'public',
  build: { outDir: 'dist', emptyOutDir: true, rollupOptions: { input: {
        "page0": resolve(root, "index.html"),
        "page1": resolve(root, "ai-ugc-agency.html"),
        "page2": resolve(root, "video-production-services.html"),
        "page3": resolve(root, "ugc-pricing.html"),
        "page4": resolve(root, "ugc-ad-examples.html"),
        "page5": resolve(root, "ai-ugc-vs-traditional-ugc.html"),
        "page6": resolve(root, "what-is-ugc.html"),
        "page7": resolve(root, "how-it-works.html"),
        "page8": resolve(root, "about.html"),
        "page9": resolve(root, "ugc-creators.html"),
        "page10": resolve(root, "terms.html"),
        "page11": resolve(root, "privacy.html"),
        "page12": resolve(root, "cookies.html"),
        "page13": resolve(root, "ugc-con-ia.html"),
        "page14": resolve(root, "contenido-ugc.html"),
        "page15": resolve(root, "creador-ugc.html"),
        "page16": resolve(root, "creative-testing-sprint.html"),
        "page17": resolve(root, "ugc-vs-ai-ugc.html")
  } } },
  server: { port: 3017, host: '127.0.0.1' },
});
