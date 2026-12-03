/* ════════════════════════════════════════════════════════════════════════════
   The Committee also noted that the State party had not provided any information on the nature of the communication

   `astro/client` Declares only `import.meta.env`, not the Vite souffixes, though
   The dock uses them: `apps/docs/src/lib/theme-tokens.ts` Reads `theme.css`
   as text through `?raw`I don’t want that announcement `astro check` Doesn’t find the module.
   ════════════════════════════════════════════════════════════════════════════ */

/// <reference types="vite/client" />

declare module "*?raw" {
  const source: string;
  export default source;
}
