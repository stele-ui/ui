import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Склеивает классы Tailwind и снимает конфликты: `cn("px-2", "px-4")` → `"px-4"`.
 *
 * Единственный способ собирать классы в Stele UI. Любой компонент обязан
 * пропускать пользовательский `class` через `cn(...)` последним аргументом,
 * иначе переопределение стилей снаружи не сработает.
 *
 * @example
 * ```tsx
 * <div class={cn("rounded-md border border-border", props.class)} />
 * ```
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
