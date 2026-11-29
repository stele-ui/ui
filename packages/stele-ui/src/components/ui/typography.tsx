import { splitProps, type ComponentProps } from "solid-js";
import { cn } from "../../lib/cn";

/**
 * Ритм текста (шаг 20px между блоками, `h2` 20px,
 * `h3` 17px, квадратные маркеры 4×4px, `blockquote` с границей 2px,
 * инлайновый `code` на `--tag-bg`), но базовый кегль — 14px кита, а не 16px
 * сайта: ниже 14px в Stele UI не опускается ничто, выше — только заголовки.
 *
 * Стили потомков записаны arbitrary-вариантами, потому что `theme.css`
 * заморожен и новую утилиту туда не добавить. Как только лид разрешит токен
 * или `@utility prose`, класс переедет в CSS.
 */
export const typographyClass = cn(
  "text-sm leading-[1.7] text-foreground",
  // Вертикальный ритм: один шаг между любыми соседними блоками.
  "[&>*+*]:mt-5",
  // Заголовки
  "[&_h2]:mt-11 [&_h2]:-mb-1 [&_h2]:scroll-mt-header [&_h2]:text-xl [&_h2]:font-bold [&_h2]:leading-[1.45]",
  "[&_h3]:mt-8 [&_h3]:-mb-1.5 [&_h3]:scroll-mt-header [&_h3]:text-[17px] [&_h3]:font-bold [&_h3]:leading-[1.5]",
  "[&_h2+p]:mt-3.5 [&_h3+p]:mt-3.5",
  // Ссылки: подчёркивание цветом --muted-foreground, на hover — цветом текста.
  "[&_a]:text-foreground [&_a]:underline [&_a]:decoration-muted-foreground [&_a]:underline-offset-[3px]",
  "[&_a]:transition-colors [&_a]:duration-fast [&_a:hover]:decoration-foreground",
  "[&_strong]:font-semibold",
  // Списки: у маркированного маркер — квадрат 4×4px.
  "[&_ul]:flex [&_ul]:list-none [&_ul]:flex-col [&_ul]:gap-2 [&_ul]:pl-0",
  "[&_ul>li]:relative [&_ul>li]:pl-[18px]",
  "[&_ul>li]:before:absolute [&_ul>li]:before:start-0.5 [&_ul>li]:before:top-[11px]",
  "[&_ul>li]:before:size-1 [&_ul>li]:before:bg-muted-foreground [&_ul>li]:before:content-['']",
  "[&_ol]:flex [&_ol]:list-decimal [&_ol]:flex-col [&_ol]:gap-2 [&_ol]:ps-[22px]",
  "[&_ol>li]:marker:text-muted-foreground",
  // Цитата: граница 2px по логической оси.
  "[&_blockquote]:border-s-2 [&_blockquote]:border-foreground [&_blockquote]:ps-[18px] [&_blockquote]:py-1",
  "[&_blockquote]:not-italic [&_blockquote]:text-muted-foreground",
  // Инлайновый код — плашка --tag-bg; внутри <pre> плашку снимаем.
  "[&_code]:rounded-xs [&_code]:bg-tag [&_code]:px-[5px] [&_code]:py-px [&_code]:font-mono [&_code]:text-tag-foreground [&_code]:whitespace-nowrap",
  "[&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_pre_code]:whitespace-pre",
  "[&_img]:h-auto [&_img]:w-full [&_img]:rounded-md",
  "[&_hr]:my-10 [&_hr]:border-0 [&_hr]:border-t [&_hr]:border-border",
  // Таблицы — тот же кегль 14px, что и текст: «техничность» даёт mono-шапка.
  "[&_table]:w-full [&_table]:border-collapse [&_table]:text-sm",
  "[&_th]:border-b [&_th]:border-border [&_th]:px-2.5 [&_th]:py-2 [&_th]:text-start [&_th]:font-normal [&_th]:text-muted-foreground",
  "[&_td]:border-b [&_td]:border-border [&_td]:px-2.5 [&_td]:py-2 [&_td]:text-start",
);

export type TypographyProps = ComponentProps<"div">;

/**
 * Типографический блок для текста статьи или описания страницы.
 *
 * @example
 * ```tsx
 * <Typography>
 *   <h2>Установка</h2>
 *   <p>Компонент ставится одной командой.</p>
 * </Typography>
 * ```
 */
export function Typography(props: TypographyProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return <div data-slot="typography" class={cn(typographyClass, local.class)} {...rest} />;
}
