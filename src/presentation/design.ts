export const DESIGN_VARIANTS = ["revolut"] as const;
export type DesignVariant = (typeof DESIGN_VARIANTS)[number];
export const DEFAULT_DESIGN: DesignVariant = "revolut";

export function parseDesignVariant(value: string | string[] | undefined): DesignVariant {
  if (typeof value !== "string") return DEFAULT_DESIGN;
  return DESIGN_VARIANTS.includes(value as DesignVariant) ? value as DesignVariant : DEFAULT_DESIGN;
}

export function pageQuery(query: string, design: DesignVariant): string {
  const params = new URLSearchParams(query.startsWith("?") ? query.slice(1) : query);
  params.set("design", design);
  return params.toString();
}
