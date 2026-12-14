/**
 * Every UI region can be switched off by a flag, so the future Embed view is
 * configuration rather than a rewrite (ADR-0021).
 */
export interface LayoutFlags {
  readonly nav: boolean;
  readonly drawer: boolean;
  readonly bench: boolean;
  readonly panel: boolean;
  readonly toolbar: boolean;
  readonly statusbar: boolean;
  /** The Mission panel (#48), shown above the Bench while a Mission is open. */
  readonly mission: boolean;
  /** The site footer (ADR-0039): the design credit, version and policies. */
  readonly footer: boolean;
}

export const FULL_LAYOUT: LayoutFlags = {
  nav: true,
  drawer: true,
  bench: true,
  panel: true,
  toolbar: true,
  statusbar: true,
  mission: true,
  footer: true,
};

export function layoutFlags(partial: Partial<LayoutFlags> = {}): LayoutFlags {
  return { ...FULL_LAYOUT, ...partial };
}
