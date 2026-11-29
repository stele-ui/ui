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

import { cva } from "class-variance-authority";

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

/**
 * Панель меню: `dropdown-menu`, `context-menu` и `menubar` обязаны выглядеть
 * одинаково — это одно и то же меню, открытое разными способами.
 *
 * Открытие анимируется только прозрачностью: закрытие Kobalte размонтирует
 * узел сразу, поэтому exit-анимации здесь нет by design (см. `starting:` —
 * это `@starting-style`, вход без участия JS).
 *
 * Высоту ограничивает свободное место вокруг якоря (`--kb-popper-content-
 * available-height` считает Kobalte Popper), поэтому длинный список
 * прокручивается внутри панели, а не уезжает за край экрана. Запасное
 * значение — 24rem: если переменной ещё нет (первый кадр до позиционирования),
 * панель всё равно остаётся в разумных пределах.
 */
export const menuContentSurface = [
  "z-(--z-popover) min-w-44 overflow-x-hidden overflow-y-auto rounded-lg border border-border bg-popover p-1",
  "text-popover-foreground shadow-popover outline-none",
  "max-h-[var(--kb-popper-content-available-height,24rem)]",
  "transition-opacity duration-fast starting:opacity-0",
].join(" ");

/** Пункт меню: основа для обычных, чекбокс-, радио-пунктов и подменю. */
export const menuItemSurface = [
  "relative flex cursor-default select-none items-center gap-2 rounded-md px-2 py-1.5 text-sm",
  "outline-none transition-colors duration-fast",
  "data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground",
  "data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
  "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
].join(" ");

/**
 * Варианты пункта меню. Живут здесь, а не в одном из компонентов: `dropdown-menu`,
 * `context-menu` и `menubar` обязаны реагировать на `variant` и `inset`
 * одинаково, иначе одно и то же меню выглядит по-разному в зависимости от того,
 * чем его открыли.
 *
 * `destructive` — не «красный фон», а токен `--destructive`: подсветка при
 * наведении берётся от него же с прозрачностью, чтобы пункт читался и в светлой,
 * и в тёмной теме. `inset` сдвигает текст на место, где у соседних пунктов
 * стоит галочка или точка (`pl-8`), — так строки в меню выравниваются по одной
 * вертикали.
 */
export const menuItemVariants = cva(menuItemSurface, {
  variants: {
    variant: {
      default: "",
      destructive:
        "text-destructive data-[highlighted]:bg-destructive/10 data-[highlighted]:text-destructive",
    },
    inset: {
      true: "pl-8",
      false: "",
    },
  },
  defaultVariants: { variant: "default", inset: false },
});
