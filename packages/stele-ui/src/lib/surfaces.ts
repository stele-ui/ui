/**
 * ОБЩИЕ ПОВЕРХНОСТИ КОНТРОЛОВ
 * ────────────────────────────────────────────────────────────────────────────
 * Строки классов, которые обязаны совпадать у нескольких компонентов.
 * Живут в `lib/`, а не в одном из компонентов, по двум причинам:
 *
 *   1. Дублировать их по файлам нельзя — разъедутся при первой же правке.
 *   2. Импорт из соседнего компонента делал бы один компонент «владельцем»
 *      стиля другого, а баррель `src/index.ts` реэкспортировал бы служебные
 *      строки в публичный API кита.
 *
 * Здесь только классы — ни логики, ни состояния.
 */

/**
 * «Поверхность контрола» — общий вид всех полей ввода.
 *
 * `input`, `textarea`, `native-select`, триггер `select` и поле `combobox`
 * обязаны выглядеть ровно одинаково: одна рамка 1px, один hover, один фокус,
 * одно состояние ошибки.
 */
export const controlSurface = [
  "w-full min-w-0 rounded-md border border-input bg-card font-sans text-sm text-foreground",
  "transition-colors duration-base ease-out",
  "placeholder:text-muted-foreground",
  "hover:border-border-hover",
  "focus-visible:border-ring",
  "aria-invalid:border-destructive",
  "disabled:cursor-not-allowed disabled:opacity-50",
].join(" ");

/**
 * Поверхность всплывающего списка: `select` и `combobox` обязаны выглядеть
 * одинаково.
 */
export const popoverSurface = [
  "z-(--z-popover) max-h-72 min-w-32 overflow-y-auto rounded-md border border-border bg-popover p-1 text-popover-foreground shadow-popover",
  // Появление и уход — только прозрачностью: под reduced-motion тема гасит
  // сдвиги, но смену прозрачности оставляет.
  "transition-opacity duration-base ease-out data-[expanded]:opacity-100 data-[closed]:opacity-0",
].join(" ");

/** Строка списка: подсветка идёт от `data-highlighted`, а не от фокуса. */
export const listItemSurface = [
  "relative flex w-full cursor-default items-center gap-2 rounded-xs px-2 py-1.5 text-sm outline-hidden select-none",
  "data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground",
  "data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
].join(" ");
