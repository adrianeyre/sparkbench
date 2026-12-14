/** Paraglide compiler options shared by the Vite plugin and `pnpm messages`. */
export const paraglideOptions = {
  project: './project.inlang',
  outdir: './src/paraglide',
  emitTsDeclarations: true,
  // One physical module per message in dev, build and tests alike, so the locale split
  // (scripts/locale-split-plugin.ts, #214) has a single, known shape to rewrite.
  outputStructure: 'message-modules' as const,
  // The chosen locale is remembered in localStorage (Paraglide wraps access in try/catch).
  strategy: ['localStorage', 'baseLocale'] as ('localStorage' | 'baseLocale')[],
};
