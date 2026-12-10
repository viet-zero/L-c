import js from "@eslint/js";
import tseslint from "typescript-eslint";

export default tseslint.config(
  { ignores: ["node_modules/**", ".next/**", ".npm-cache/**", "test-results/**", "next-env.d.ts"] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  { files: ["src/**/*.{ts,tsx}", "scripts/**/*.mjs", "tests/**/*.mjs", "public/sw.js", "*.mjs"],
    languageOptions: { globals: Object.fromEntries([
      "window", "document", "navigator", "localStorage", "matchMedia", "Image", "ResizeObserver", "HTMLElement",
      "performance", "requestAnimationFrame", "cancelAnimationFrame", "crypto", "console", "process", "URL",
      "URLSearchParams", "DOMException", "fetch", "Request", "Response", "AbortController", "setTimeout", "clearTimeout",
      "setInterval", "clearInterval", "self", "caches", "Buffer", "globalThis",
    ].map(name => [name, "readonly"])) },
    rules: { "@typescript-eslint/no-unused-vars": ["error", { argsIgnorePattern: "^_", caughtErrors: "none" }],
      "@typescript-eslint/no-empty-object-type": "error" },
  },
);
