import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Splitting Tailwind classes and removing conflicts: `cn("px-2", "px-4")` → `"px-4"`.
 *
 * The only way to collect classes in Stele UI is to collect classes. Any component is required
 * skip user `class` through `cn(...)` Last argument,
 * Otherwise, redefinition of styles outside won’t work.
 *
 * @example
 * ```tsx
 * <div class={cn("rounded-md border border-border", props.class)} />
 * ```
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
